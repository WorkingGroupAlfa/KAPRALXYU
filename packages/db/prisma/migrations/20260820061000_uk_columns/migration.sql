-- Ukrainian labels for the two admin-managed models that keep translations in columns
-- (shipping methods and banners). Existing rows fall back to the English text until the
-- admin/seed fills them in.
ALTER TABLE "ShippingMethod" ADD COLUMN "nameUk" TEXT NOT NULL DEFAULT '';
ALTER TABLE "ShippingMethod" ADD COLUMN "descriptionUk" TEXT;
UPDATE "ShippingMethod" SET "nameUk" = "nameEn" WHERE "nameUk" = '';

ALTER TABLE "Banner" ADD COLUMN "titleUk" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Banner" ADD COLUMN "bodyUk" TEXT;
ALTER TABLE "Banner" ADD COLUMN "ctaLabelUk" TEXT;
UPDATE "Banner" SET "titleUk" = "titleEn" WHERE "titleUk" = '';

ALTER TABLE "Media" ADD COLUMN "altUk" TEXT;

ALTER TABLE "VariantOptionValue" ADD COLUMN "valueUk" TEXT NOT NULL DEFAULT '';
ALTER TABLE "ProductAttribute" ADD COLUMN "valueUk" TEXT NOT NULL DEFAULT '';
