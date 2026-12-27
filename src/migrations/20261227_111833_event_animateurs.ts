import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Gives events their animateurs and a « conseil d'administration » checkbox,
 * and moves into them the « Animateur : Pascal » line editors used to type in
 * the details.
 *
 * A line is moved only when its name fits exactly one adhérent ticked as an
 * animateur. Any other line stays in the details as it was typed. Every version
 * is rewritten too, because the admin opens the latest one.
 */

const LINE = '^\\s*animat(eur|rice)s?\\s*:'
const BOARD = "conseil d'administration"

const TABLES = [
  {
    docs: sql.raw('"events"'),
    content: sql.raw('"content"'),
    ledByBoard: sql.raw('"led_by_board"'),
    rels: sql.raw('"events_rels"'),
    path: 'animateurs',
  },
  {
    docs: sql.raw('"_events_v"'),
    content: sql.raw('"version_content"'),
    ledByBoard: sql.raw('"version_led_by_board"'),
    rels: sql.raw('"_events_v_rels"'),
    path: 'version.animateurs',
  },
]

/** « Gérald », « gerald » and « Daniel D. », « daniel d » compare as equal. */
const comparable = (text: string) =>
  sql.raw(`rtrim(translate(lower(btrim(${text})), 'àâäçéèêëîïôöùûü’', 'aaaceeeeiioouuu'''), '. ')`)

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "events" ADD COLUMN "led_by_board" boolean;
    ALTER TABLE "events_rels" ADD COLUMN "adherents_id" integer;
    ALTER TABLE "_events_v" ADD COLUMN "version_led_by_board" boolean;
    ALTER TABLE "_events_v_rels" ADD COLUMN "adherents_id" integer;
    ALTER TABLE "events_rels" ADD CONSTRAINT "events_rels_adherents_fk" FOREIGN KEY ("adherents_id") REFERENCES "public"."adherents"("id") ON DELETE cascade ON UPDATE no action;
    ALTER TABLE "_events_v_rels" ADD CONSTRAINT "_events_v_rels_adherents_fk" FOREIGN KEY ("adherents_id") REFERENCES "public"."adherents"("id") ON DELETE cascade ON UPDATE no action;
    CREATE INDEX "events_rels_adherents_id_idx" ON "events_rels" USING btree ("adherents_id");
    CREATE INDEX "_events_v_rels_adherents_id_idx" ON "_events_v_rels" USING btree ("adherents_id");`)

  for (const { content, docs, ledByBoard, path, rels } of TABLES) {
    await db.execute(sql`
      WITH animateurs AS (
        SELECT "id", ${comparable('"first_name"')} AS first_name, ${comparable('"last_name"')} AS last_name
        FROM "adherents"
        WHERE "is_animateur"
      ),
      labels AS (
        SELECT label, min("id") AS adherent_id
        FROM (
          SELECT "id", first_name AS label FROM animateurs
          UNION ALL
          SELECT "id", first_name || ' ' || left(last_name, 1) FROM animateurs
        ) candidates
        GROUP BY label
        HAVING count(*) = 1
      ),
      lines AS (
        SELECT d."id", block.position, (
          SELECT string_agg(child.node ->> 'text', '' ORDER BY child.position)
          FROM jsonb_array_elements(block.node -> 'children') WITH ORDINALITY AS child(node, position)
          HAVING bool_and(child.node ->> 'type' = 'text')
        ) AS text
        FROM ${docs} d,
          jsonb_array_elements(d.${content} #> '{root,children}') WITH ORDINALITY AS block(node, position)
        WHERE block.node ->> 'type' = 'paragraph'
      ),
      typed AS (
        SELECT "id", min(position) AS position, min(regexp_replace(text, ${LINE}, '', 'i')) AS name
        FROM lines
        WHERE text ~* ${LINE}
        GROUP BY "id"
        HAVING count(*) = 1
      ),
      found AS (
        SELECT typed."id", typed.position, labels.adherent_id
        FROM typed
        LEFT JOIN labels ON labels.label = ${comparable('typed.name')}
        WHERE labels.adherent_id IS NOT NULL OR ${comparable('typed.name')} = ${BOARD}
      ),
      linked AS (
        INSERT INTO ${rels} ("order", "parent_id", "path", "adherents_id")
        SELECT 1, "id", ${path}, adherent_id FROM found WHERE adherent_id IS NOT NULL
      )
      UPDATE ${docs} d
      SET ${ledByBoard} = CASE WHEN found.adherent_id IS NULL THEN true END,
        ${content} = CASE WHEN EXISTS (
          SELECT 1
          FROM jsonb_array_elements(d.${content} #> '{root,children}') WITH ORDINALITY AS block(node, position)
          WHERE block.position <> found.position
            AND (block.node ->> 'type' <> 'paragraph' OR jsonb_array_length(block.node -> 'children') > 0)
        ) THEN d.${content} #- ARRAY['root', 'children', (found.position - 1)::text] END
      FROM found
      WHERE found."id" = d."id";`)
  }
}

const EMPTY_CONTENT = JSON.stringify({
  root: { type: 'root', format: '', indent: 0, version: 1, direction: null, children: [] },
})

/** Puts the line back on top of the details before dropping the columns. */
export async function down({ db }: MigrateDownArgs): Promise<void> {
  for (const { content, docs, ledByBoard, path, rels } of TABLES) {
    await db.execute(sql`
      WITH names AS (
        SELECT a."id", a."first_name" || CASE WHEN count(other."id") > 0 THEN ' ' || left(a."last_name", 1) || '.' ELSE '' END AS name
        FROM "adherents" a
        LEFT JOIN "adherents" other
          ON other."is_animateur" AND other."id" <> a."id" AND other."first_name" = a."first_name"
        GROUP BY a."id"
      ),
      leaders AS (
        SELECT d."id", concat_ws(', ',
          string_agg(names.name, ', ' ORDER BY r."order"),
          CASE WHEN d.${ledByBoard} THEN 'Conseil d''Administration' END
        ) AS text
        FROM ${docs} d
        LEFT JOIN ${rels} r ON r."parent_id" = d."id" AND r."path" = ${path}
        LEFT JOIN names ON names."id" = r."adherents_id"
        GROUP BY d."id"
      )
      UPDATE ${docs} d
      SET ${content} = jsonb_insert(coalesce(d.${content}, ${EMPTY_CONTENT}::jsonb), '{root,children,0}', jsonb_build_object(
        'type', 'paragraph', 'format', '', 'indent', 0, 'version', 1, 'direction', null,
        'textStyle', '', 'textFormat', 0, 'children', jsonb_build_array(
          jsonb_build_object('type', 'text', 'mode', 'normal', 'style', '', 'detail', 0, 'format', 0, 'version', 1, 'text', 'Animateur : '),
          jsonb_build_object('type', 'text', 'mode', 'normal', 'style', '', 'detail', 0, 'format', 1, 'version', 1, 'text', leaders.text))))
      FROM leaders
      WHERE leaders."id" = d."id" AND leaders.text <> '';`)

    await db.execute(sql`DELETE FROM ${rels} WHERE "path" = ${path};`)
  }

  await db.execute(sql`
    ALTER TABLE "events_rels" DROP CONSTRAINT "events_rels_adherents_fk";
    ALTER TABLE "_events_v_rels" DROP CONSTRAINT "_events_v_rels_adherents_fk";
    DROP INDEX "events_rels_adherents_id_idx";
    DROP INDEX "_events_v_rels_adherents_id_idx";
    ALTER TABLE "events" DROP COLUMN "led_by_board";
    ALTER TABLE "events_rels" DROP COLUMN "adherents_id";
    ALTER TABLE "_events_v" DROP COLUMN "version_led_by_board";
    ALTER TABLE "_events_v_rels" DROP COLUMN "adherents_id";`)
}
