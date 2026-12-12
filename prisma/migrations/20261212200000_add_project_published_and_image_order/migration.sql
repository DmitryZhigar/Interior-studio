-- Additive: existing projects stay published. Gallery order is explicit;
-- existing images keep sortOrder 0 and then fall back to id order.
ALTER TABLE "Project" ADD COLUMN "published" BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE "ProjectImage" ADD COLUMN "sortOrder" INTEGER NOT NULL DEFAULT 0;

CREATE INDEX "ProjectImage_projectId_sortOrder_idx" ON "ProjectImage"("projectId", "sortOrder");
