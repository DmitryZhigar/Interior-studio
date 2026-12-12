-- Additive: explicit portfolio order. Existing rows keep featured = false
-- and sortOrder = 0; the API then prefers fuller galleries, then newer ids.
ALTER TABLE "Project" ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "Project" ADD COLUMN "featured" BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX "Project_featured_sortOrder_idx" ON "Project"("featured", "sortOrder");
