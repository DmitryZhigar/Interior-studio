-- Additive only: per-locale content for projects and categories (Russian stays in the base columns).
ALTER TABLE "Project" ADD COLUMN "translations" JSONB;
ALTER TABLE "Category" ADD COLUMN "translations" JSONB;
