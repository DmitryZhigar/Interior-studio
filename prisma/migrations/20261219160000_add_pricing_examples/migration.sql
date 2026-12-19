-- Additive: homepage pricing cards keep working with an empty table.
CREATE TABLE "PricingExample" (
    "id" SERIAL NOT NULL,
    "tier" TEXT NOT NULL,
    "mode" TEXT NOT NULL,
    "fileName" TEXT,
    "mimeType" TEXT,
    "fileData" BYTEA,
    "fileSize" INTEGER,
    "externalUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PricingExample_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "PricingExample_tier_key" ON "PricingExample"("tier");
