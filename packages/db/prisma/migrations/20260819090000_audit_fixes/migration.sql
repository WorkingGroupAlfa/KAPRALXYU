-- Price history (lowest price in the last 30 days)
CREATE TABLE "PriceHistory" (
    "id" TEXT NOT NULL,
    "variantId" TEXT NOT NULL,
    "priceCents" INTEGER NOT NULL,
    "validFrom" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PriceHistory_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "PriceHistory_variantId_validFrom_idx" ON "PriceHistory"("variantId", "validFrom");
ALTER TABLE "PriceHistory" ADD CONSTRAINT "PriceHistory_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "ProductVariant"("id") ON DELETE CASCADE ON UPDATE CASCADE;
-- Seed the history with current prices so the 30-day rule works from day one.
INSERT INTO "PriceHistory" ("id", "variantId", "priceCents", "validFrom")
SELECT 'ph_' || "id", "id", "priceCents", CURRENT_TIMESTAMP FROM "ProductVariant";

-- GPSR manufacturer identification
ALTER TABLE "Brand"
  ADD COLUMN "manufacturerName" TEXT,
  ADD COLUMN "manufacturerAddress" TEXT,
  ADD COLUMN "manufacturerEmail" TEXT,
  ADD COLUMN "euResponsibleName" TEXT,
  ADD COLUMN "euResponsibleAddress" TEXT,
  ADD COLUMN "euResponsibleEmail" TEXT;

-- Admin session invalidation
ALTER TABLE "AdminUser" ADD COLUMN "sessionVersion" INTEGER NOT NULL DEFAULT 0;

-- Invoice snapshot amounts
ALTER TABLE "Invoice"
  ADD COLUMN "totalCents" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "vatCents" INTEGER NOT NULL DEFAULT 0;
