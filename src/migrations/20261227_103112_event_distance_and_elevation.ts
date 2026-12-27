import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Gives events a distance and an elevation gain, and moves into them the
 * « 11,9 Km - 261 D+ » line editors used to type in the details.
 *
 * Only a top-level paragraph holding that line and nothing else is moved: a
 * sentence that merely mentions a distance stays where it is. Every version is
 * rewritten along with the live row, because the admin opens the latest version
 * rather than the row, and restoring an older one would bring the line back.
 */

const FIGURES = '^\\s*([0-9]+(?:[.,][0-9]+)?)\\s*km\\s*-\\s*([0-9]+)\\s*D[+]\\s*$'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "events" ADD COLUMN "distance" numeric;
    ALTER TABLE "events" ADD COLUMN "elevation_gain" numeric;
    ALTER TABLE "_events_v" ADD COLUMN "version_distance" numeric;
    ALTER TABLE "_events_v" ADD COLUMN "version_elevation_gain" numeric;`)

  await db.execute(sql`
    WITH figures AS (
      SELECT DISTINCT ON (e."id")
        e."id",
        block.position - 1 AS index,
        regexp_match(block.node #>> '{children,0,text}', ${FIGURES}, 'i') AS parts
      FROM "events" e,
        jsonb_array_elements(e."content" #> '{root,children}') WITH ORDINALITY AS block(node, position)
      WHERE block.node ->> 'type' = 'paragraph'
        AND jsonb_array_length(block.node -> 'children') = 1
        AND block.node #>> '{children,0,text}' ~* ${FIGURES}
      ORDER BY e."id", block.position
    )
    UPDATE "events" e
    SET "distance" = replace(figures.parts[1], ',', '.')::numeric,
      "elevation_gain" = figures.parts[2]::numeric,
      "content" = e."content" #- ARRAY['root', 'children', figures.index::text]
    FROM figures
    WHERE figures."id" = e."id";`)

  await db.execute(sql`
    WITH figures AS (
      SELECT DISTINCT ON (v."id")
        v."id",
        block.position - 1 AS index,
        regexp_match(block.node #>> '{children,0,text}', ${FIGURES}, 'i') AS parts
      FROM "_events_v" v,
        jsonb_array_elements(v."version_content" #> '{root,children}') WITH ORDINALITY AS block(node, position)
      WHERE block.node ->> 'type' = 'paragraph'
        AND jsonb_array_length(block.node -> 'children') = 1
        AND block.node #>> '{children,0,text}' ~* ${FIGURES}
      ORDER BY v."id", block.position
    )
    UPDATE "_events_v" v
    SET "version_distance" = replace(figures.parts[1], ',', '.')::numeric,
      "version_elevation_gain" = figures.parts[2]::numeric,
      "version_content" = v."version_content" #- ARRAY['root', 'children', figures.index::text]
    FROM figures
    WHERE figures."id" = v."id";`)
}

const EMPTY_CONTENT = JSON.stringify({
  root: { type: 'root', format: '', indent: 0, version: 1, direction: null, children: [] },
})

/** Puts the line back under the first one before dropping the columns. */
export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "events"
    SET "content" = jsonb_insert(coalesce("content", ${EMPTY_CONTENT}::jsonb), '{root,children,1}', jsonb_build_object(
      'type', 'paragraph', 'format', '', 'indent', 0, 'version', 1, 'direction', null,
      'textStyle', '', 'textFormat', 1, 'children', jsonb_build_array(jsonb_build_object(
        'type', 'text', 'mode', 'normal', 'style', '', 'detail', 0, 'format', 1, 'version', 1,
        'text', concat_ws(' - ', replace(round("distance", 1)::text, '.', ',') || ' Km', "elevation_gain" || ' D+')))))
    WHERE "distance" IS NOT NULL OR "elevation_gain" IS NOT NULL;`)

  await db.execute(sql`
    UPDATE "_events_v"
    SET "version_content" = jsonb_insert(coalesce("version_content", ${EMPTY_CONTENT}::jsonb), '{root,children,1}', jsonb_build_object(
      'type', 'paragraph', 'format', '', 'indent', 0, 'version', 1, 'direction', null,
      'textStyle', '', 'textFormat', 1, 'children', jsonb_build_array(jsonb_build_object(
        'type', 'text', 'mode', 'normal', 'style', '', 'detail', 0, 'format', 1, 'version', 1,
        'text', concat_ws(' - ', replace(round("version_distance", 1)::text, '.', ',') || ' Km', "version_elevation_gain" || ' D+')))))
    WHERE "version_distance" IS NOT NULL OR "version_elevation_gain" IS NOT NULL;`)

  await db.execute(sql`
    ALTER TABLE "events" DROP COLUMN "distance";
    ALTER TABLE "events" DROP COLUMN "elevation_gain";
    ALTER TABLE "_events_v" DROP COLUMN "version_distance";
    ALTER TABLE "_events_v" DROP COLUMN "version_elevation_gain";`)
}
