-- Additive: home hero slider configuration (empty = default slider)
CREATE TABLE "HeroSlide" (
    "id" SERIAL NOT NULL,
    "projectId" INTEGER,
    "imageUrl" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "HeroSlide_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "HeroSlide_position_idx" ON "HeroSlide"("position");

ALTER TABLE "HeroSlide" ADD CONSTRAINT "HeroSlide_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
