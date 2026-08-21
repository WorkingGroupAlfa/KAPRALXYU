-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "accessToken" TEXT NOT NULL DEFAULT md5(random()::text || clock_timestamp()::text),
ADD COLUMN     "companyName" TEXT,
ADD COLUMN     "dic" TEXT,
ADD COLUMN     "firstName" TEXT,
ADD COLUMN     "icDph" TEXT,
ADD COLUMN     "ico" TEXT,
ADD COLUMN     "isBusiness" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "lastName" TEXT,
ADD COLUMN     "paymentMethodKind" "PaymentMethodKind",
ADD COLUMN     "paymentProvider" TEXT,
ADD COLUMN     "pickupPointName" TEXT,
ADD COLUMN     "termsAcceptedAt" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "Order_accessToken_key" ON "Order"("accessToken");

-- Existing rows received a random token via the default; new rows get theirs from the app.
ALTER TABLE "Order" ALTER COLUMN "accessToken" DROP DEFAULT;
