import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * A member signs in with a link sent to the address on their fiche, so the
 * stored link between a fiche and an account goes. The address is compared as
 * stored, in lower case. `down` does not restore the capitals.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "sign_in_links" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL,
  	"interval" numeric NOT NULL,
  	"token_hash" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "adherents" DROP CONSTRAINT "adherents_user_id_users_id_fk";
  
  DROP INDEX "adherents_user_idx";
  CREATE INDEX "sign_in_links_token_hash_idx" ON "sign_in_links" USING btree ("token_hash");
  CREATE INDEX "sign_in_links_updated_at_idx" ON "sign_in_links" USING btree ("updated_at");
  CREATE INDEX "sign_in_links_created_at_idx" ON "sign_in_links" USING btree ("created_at");
  CREATE UNIQUE INDEX "email_interval_idx" ON "sign_in_links" USING btree ("email","interval");
  ALTER TABLE "adherents" DROP COLUMN "user_id";

  UPDATE "adherents" SET "email" = lower(trim("email"))
  WHERE "email" <> lower(trim("email"));`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "sign_in_links" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "sign_in_links" CASCADE;
  ALTER TABLE "adherents" ADD COLUMN "user_id" integer;
  ALTER TABLE "adherents" ADD CONSTRAINT "adherents_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  CREATE UNIQUE INDEX "adherents_user_idx" ON "adherents" USING btree ("user_id");`)
}
