import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * The home page's texts and key figures, on the `general` global that already
 * holds its photograph.
 *
 * Every column has a default, so the row production already has is filled with
 * the wording the page shows today. Additive: the version of the site that is
 * live while this runs does not read these columns.
 *
 * `down` drops the columns, and any text edited since with them.
 */

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "general" ADD COLUMN "hero_title" varchar DEFAULT 'Randonnées Touloises' NOT NULL;
  ALTER TABLE "general" ADD COLUMN "hero_tagline" varchar DEFAULT 'Partager le plaisir de la randonnée, depuis 1987.' NOT NULL;
  ALTER TABLE "general" ADD COLUMN "hero_highlight" varchar DEFAULT 'depuis 1987';
  ALTER TABLE "general" ADD COLUMN "hero_intro" varchar DEFAULT 'Six sorties par semaine autour de Toul, pour tous les niveaux, encadrées par des animateurs et animatrices diplômés.' NOT NULL;
  ALTER TABLE "general" ADD COLUMN "hero_agenda_button" varchar DEFAULT 'Prochaines sorties' NOT NULL;
  ALTER TABLE "general" ADD COLUMN "hero_programs_button" varchar DEFAULT 'Programme et séjours' NOT NULL;
  ALTER TABLE "general" ADD COLUMN "figures_members_value" varchar DEFAULT '260' NOT NULL;
  ALTER TABLE "general" ADD COLUMN "figures_members_label" varchar DEFAULT 'Adhérents' NOT NULL;
  ALTER TABLE "general" ADD COLUMN "figures_members_short_label" varchar DEFAULT 'adhérents' NOT NULL;
  ALTER TABLE "general" ADD COLUMN "figures_leaders_value" varchar DEFAULT '20' NOT NULL;
  ALTER TABLE "general" ADD COLUMN "figures_leaders_label" varchar DEFAULT 'Animateurs et animatrices diplômés' NOT NULL;
  ALTER TABLE "general" ADD COLUMN "figures_leaders_short_label" varchar DEFAULT 'animateurs' NOT NULL;
  ALTER TABLE "general" ADD COLUMN "figures_year" varchar DEFAULT '2025' NOT NULL;
  ALTER TABLE "general" ADD COLUMN "figures_outings_value" varchar DEFAULT '342' NOT NULL;
  ALTER TABLE "general" ADD COLUMN "figures_outings_label" varchar DEFAULT 'Randonnées' NOT NULL;
  ALTER TABLE "general" ADD COLUMN "figures_outings_short_label" varchar DEFAULT 'randonnées' NOT NULL;
  ALTER TABLE "general" ADD COLUMN "figures_kilometres_value" varchar DEFAULT '59 000' NOT NULL;
  ALTER TABLE "general" ADD COLUMN "figures_kilometres_label" varchar DEFAULT 'Kilomètres parcourus' NOT NULL;
  ALTER TABLE "general" ADD COLUMN "figures_kilometres_short_label" varchar DEFAULT 'km' NOT NULL;
  ALTER TABLE "general" ADD COLUMN "agenda_title" varchar DEFAULT 'Nos sorties du mois' NOT NULL;
  ALTER TABLE "general" ADD COLUMN "agenda_intro" varchar DEFAULT 'Sauf modification du parcours pendant la randonnée (cela peut arriver !), les km et D+ (somme de toutes les montées du parcours) annoncés sont ceux calculés et indiqués par l’application Visorando, utilisée par la majorité des animateurs.' NOT NULL;
  ALTER TABLE "general" ADD COLUMN "programs_title" varchar DEFAULT 'Programme hebdomadaire' NOT NULL;
  ALTER TABLE "general" ADD COLUMN "programs_intro" varchar DEFAULT 'Les sorties à la journée, les week-ends et les séjours ouverts aux inscriptions.' NOT NULL;
  ALTER TABLE "general" ADD COLUMN "programs_button" varchar DEFAULT 'Voir tout le programme' NOT NULL;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "general" DROP COLUMN "hero_title";
  ALTER TABLE "general" DROP COLUMN "hero_tagline";
  ALTER TABLE "general" DROP COLUMN "hero_highlight";
  ALTER TABLE "general" DROP COLUMN "hero_intro";
  ALTER TABLE "general" DROP COLUMN "hero_agenda_button";
  ALTER TABLE "general" DROP COLUMN "hero_programs_button";
  ALTER TABLE "general" DROP COLUMN "figures_members_value";
  ALTER TABLE "general" DROP COLUMN "figures_members_label";
  ALTER TABLE "general" DROP COLUMN "figures_members_short_label";
  ALTER TABLE "general" DROP COLUMN "figures_leaders_value";
  ALTER TABLE "general" DROP COLUMN "figures_leaders_label";
  ALTER TABLE "general" DROP COLUMN "figures_leaders_short_label";
  ALTER TABLE "general" DROP COLUMN "figures_year";
  ALTER TABLE "general" DROP COLUMN "figures_outings_value";
  ALTER TABLE "general" DROP COLUMN "figures_outings_label";
  ALTER TABLE "general" DROP COLUMN "figures_outings_short_label";
  ALTER TABLE "general" DROP COLUMN "figures_kilometres_value";
  ALTER TABLE "general" DROP COLUMN "figures_kilometres_label";
  ALTER TABLE "general" DROP COLUMN "figures_kilometres_short_label";
  ALTER TABLE "general" DROP COLUMN "agenda_title";
  ALTER TABLE "general" DROP COLUMN "agenda_intro";
  ALTER TABLE "general" DROP COLUMN "programs_title";
  ALTER TABLE "general" DROP COLUMN "programs_intro";
  ALTER TABLE "general" DROP COLUMN "programs_button";`)
}
