import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_settings_appearance_palette" AS ENUM('ivory', 'paper', 'linen', 'sage', 'blush', 'mist');
  ALTER TABLE "settings" ADD COLUMN "appearance_palette" "enum_settings_appearance_palette" DEFAULT 'ivory';
  ALTER TABLE "settings" ADD COLUMN "appearance_page_background" varchar;
  ALTER TABLE "settings" ADD COLUMN "appearance_font_color" varchar;
  ALTER TABLE "settings" ADD COLUMN "appearance_muted_color" varchar;
  ALTER TABLE "settings" ADD COLUMN "appearance_accent_color" varchar;
  ALTER TABLE "settings" ADD COLUMN "appearance_header_background" varchar;
  ALTER TABLE "settings" ADD COLUMN "appearance_header_text" varchar;
  ALTER TABLE "settings" ADD COLUMN "appearance_footer_background" varchar;
  ALTER TABLE "settings" ADD COLUMN "appearance_footer_text" varchar;
  ALTER TABLE "settings" ADD COLUMN "appearance_surface_color" varchar;
  ALTER TABLE "settings" ADD COLUMN "appearance_border_color" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "settings" DROP COLUMN "appearance_palette";
  ALTER TABLE "settings" DROP COLUMN "appearance_page_background";
  ALTER TABLE "settings" DROP COLUMN "appearance_font_color";
  ALTER TABLE "settings" DROP COLUMN "appearance_muted_color";
  ALTER TABLE "settings" DROP COLUMN "appearance_accent_color";
  ALTER TABLE "settings" DROP COLUMN "appearance_header_background";
  ALTER TABLE "settings" DROP COLUMN "appearance_header_text";
  ALTER TABLE "settings" DROP COLUMN "appearance_footer_background";
  ALTER TABLE "settings" DROP COLUMN "appearance_footer_text";
  ALTER TABLE "settings" DROP COLUMN "appearance_surface_color";
  ALTER TABLE "settings" DROP COLUMN "appearance_border_color";
  DROP TYPE "public"."enum_settings_appearance_palette";`)
}
