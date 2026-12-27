import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * Gives events a « Réservé aux adhérent(e)s » checkbox, and ticks it on the
 * ones whose details said so on a line of their own, which is removed. When
 * that line stood between two blank ones, one of them goes with it.
 *
 * Every version is rewritten too, because the admin opens the latest one.
 */

const NOTICE = '^\\s*-- RESERVE AUX ADHERENT[(]E[)]S --\\s*$'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "events" ADD COLUMN "members_only" boolean;
    ALTER TABLE "_events_v" ADD COLUMN "version_members_only" boolean;`)

  await db.execute(sql`
    WITH blocks AS (
      SELECT d."id", block.node, block.position,
        block.node ->> 'type' = 'paragraph'
          AND jsonb_array_length(block.node -> 'children') = 1
          AND block.node #>> '{children,0,text}' ~* ${NOTICE} AS is_notice,
        jsonb_array_length(block.node -> 'children') = 0 AS is_blank
      FROM "events" d,
        jsonb_array_elements(d."content" #> '{root,children}') WITH ORDINALITY AS block(node, position)
      WHERE d."content"::text ~* 'adherent'
    ),
    neighbours AS (
      SELECT *,
        lag(is_notice) OVER line AS after_notice,
        lag(is_blank, 2) OVER line AS blank_before_notice
      FROM blocks
      WINDOW line AS (PARTITION BY "id" ORDER BY position)
    ),
    cleaned AS (
      SELECT "id",
        coalesce(jsonb_agg(node ORDER BY position) FILTER (
          WHERE is_notice IS NOT TRUE
            AND (is_blank AND after_notice AND blank_before_notice) IS NOT TRUE
        ), '[]'::jsonb) AS children
      FROM neighbours
      GROUP BY "id"
      HAVING bool_or(is_notice)
    )
    UPDATE "events" d
    SET "members_only" = true,
      "content" = jsonb_set(d."content", '{root,children}', cleaned.children)
    FROM cleaned
    WHERE cleaned."id" = d."id";`)

  await db.execute(sql`
    WITH blocks AS (
      SELECT d."id", block.node, block.position,
        block.node ->> 'type' = 'paragraph'
          AND jsonb_array_length(block.node -> 'children') = 1
          AND block.node #>> '{children,0,text}' ~* ${NOTICE} AS is_notice,
        jsonb_array_length(block.node -> 'children') = 0 AS is_blank
      FROM "_events_v" d,
        jsonb_array_elements(d."version_content" #> '{root,children}') WITH ORDINALITY AS block(node, position)
      WHERE d."version_content"::text ~* 'adherent'
    ),
    neighbours AS (
      SELECT *,
        lag(is_notice) OVER line AS after_notice,
        lag(is_blank, 2) OVER line AS blank_before_notice
      FROM blocks
      WINDOW line AS (PARTITION BY "id" ORDER BY position)
    ),
    cleaned AS (
      SELECT "id",
        coalesce(jsonb_agg(node ORDER BY position) FILTER (
          WHERE is_notice IS NOT TRUE
            AND (is_blank AND after_notice AND blank_before_notice) IS NOT TRUE
        ), '[]'::jsonb) AS children
      FROM neighbours
      GROUP BY "id"
      HAVING bool_or(is_notice)
    )
    UPDATE "_events_v" d
    SET "version_members_only" = true,
      "version_content" = jsonb_set(d."version_content", '{root,children}', cleaned.children)
    FROM cleaned
    WHERE cleaned."id" = d."id";`)
}

const EMPTY_CONTENT = JSON.stringify({
  root: { type: 'root', format: '', indent: 0, version: 1, direction: null, children: [] },
})

/** Puts the line back under the first one; its original position is not kept. */
export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    UPDATE "events"
    SET "content" = jsonb_insert(coalesce("content", ${EMPTY_CONTENT}::jsonb), '{root,children,1}', jsonb_build_object(
      'type', 'paragraph', 'format', '', 'indent', 0, 'version', 1, 'direction', null,
      'textStyle', '', 'textFormat', 1, 'children', jsonb_build_array(jsonb_build_object(
        'type', 'text', 'mode', 'normal', 'style', '', 'detail', 0, 'format', 1, 'version', 1,
        'text', '-- RESERVE AUX ADHERENT(E)S --'))))
    WHERE "members_only";`)

  await db.execute(sql`
    UPDATE "_events_v"
    SET "version_content" = jsonb_insert(coalesce("version_content", ${EMPTY_CONTENT}::jsonb), '{root,children,1}', jsonb_build_object(
      'type', 'paragraph', 'format', '', 'indent', 0, 'version', 1, 'direction', null,
      'textStyle', '', 'textFormat', 1, 'children', jsonb_build_array(jsonb_build_object(
        'type', 'text', 'mode', 'normal', 'style', '', 'detail', 0, 'format', 1, 'version', 1,
        'text', '-- RESERVE AUX ADHERENT(E)S --'))))
    WHERE "version_members_only";`)

  await db.execute(sql`
    ALTER TABLE "events" DROP COLUMN "members_only";
    ALTER TABLE "_events_v" DROP COLUMN "version_members_only";`)
}
