import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "_pages_v_blocks_membership_tiers_tiers_link_visibility" DROP CONSTRAINT "_pages_v_blocks_membership_tiers_tiers_link_visibility_parent_fk";
  
  ALTER TABLE "_products_v_version_gallery" DROP CONSTRAINT "_products_v_version_gallery_variant_option_id_variant_options_id_fk";
  
  DROP INDEX "_pages_v_blocks_membership_tiers_tiers_link_visibility_order_idx";
  DROP INDEX "_pages_v_blocks_membership_tiers_tiers_link_visibility_parent_idx";
  ALTER TABLE "_pages_v_blocks_membership_tiers_tiers_link_visibility" ADD CONSTRAINT "_pages_v_blocks_membership_tiers_tiers_link_visibil_35f4c09c_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_pages_v_blocks_membership_tiers_tiers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_gallery" ADD CONSTRAINT "_products_v_version_gallery_variant_option_id_varia_c95e0c52_fk" FOREIGN KEY ("variant_option_id") REFERENCES "public"."variant_options"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "_pages_v_blocks_membership_tiers_tiers_link_visibi_cc6ae45a_idx" ON "_pages_v_blocks_membership_tiers_tiers_link_visibility" USING btree ("order");
  CREATE INDEX "_pages_v_blocks_membership_tiers_tiers_link_visibi_f701b5a2_idx" ON "_pages_v_blocks_membership_tiers_tiers_link_visibility" USING btree ("parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "_pages_v_blocks_membership_tiers_tiers_link_visibility" DROP CONSTRAINT "_pages_v_blocks_membership_tiers_tiers_link_visibil_35f4c09c_fk";
  
  ALTER TABLE "_products_v_version_gallery" DROP CONSTRAINT "_products_v_version_gallery_variant_option_id_varia_c95e0c52_fk";
  
  DROP INDEX "_pages_v_blocks_membership_tiers_tiers_link_visibi_cc6ae45a_idx";
  DROP INDEX "_pages_v_blocks_membership_tiers_tiers_link_visibi_f701b5a2_idx";
  ALTER TABLE "_pages_v_blocks_membership_tiers_tiers_link_visibility" ADD CONSTRAINT "_pages_v_blocks_membership_tiers_tiers_link_visibility_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_pages_v_blocks_membership_tiers_tiers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_gallery" ADD CONSTRAINT "_products_v_version_gallery_variant_option_id_variant_options_id_fk" FOREIGN KEY ("variant_option_id") REFERENCES "public"."variant_options"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "_pages_v_blocks_membership_tiers_tiers_link_visibility_order_idx" ON "_pages_v_blocks_membership_tiers_tiers_link_visibility" USING btree ("order");
  CREATE INDEX "_pages_v_blocks_membership_tiers_tiers_link_visibility_parent_idx" ON "_pages_v_blocks_membership_tiers_tiers_link_visibility" USING btree ("parent_id");`)
}
