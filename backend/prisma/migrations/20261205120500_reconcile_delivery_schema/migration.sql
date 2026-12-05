-- CreateEnum
CREATE TYPE "DeliveryStatus" AS ENUM (
'PENDING',
'ASSIGNED',
'PICKED_UP',
'IN_TRANSIT',
'DELIVERED',
'CANCELLED'
);

-- AlterTable
ALTER TABLE "User"
ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN "isAvailable" BOOLEAN NOT NULL DEFAULT true,
ALTER COLUMN "role" DROP DEFAULT,
ALTER COLUMN "role" TYPE "UserRole"
USING ("role"::text::"UserRole"),
ALTER COLUMN "role" SET DEFAULT 'DISPATCHER'::"UserRole";

-- CreateTable
CREATE TABLE "Delivery" (
"id" TEXT NOT NULL,
"trackingNumber" TEXT NOT NULL,
"recipientName" TEXT NOT NULL,
"recipientPhone" TEXT NOT NULL,
"pickupAddress" TEXT NOT NULL,
"deliveryAddress" TEXT NOT NULL,
"packageDescription" TEXT,
"status" "DeliveryStatus" NOT NULL DEFAULT 'PENDING',
"createdById" TEXT NOT NULL,
"createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
"updatedAt" TIMESTAMP(3) NOT NULL,

CONSTRAINT "Delivery_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Delivery_trackingNumber_key"
ON "Delivery"("trackingNumber");

-- AddForeignKey
ALTER TABLE "Delivery"
ADD CONSTRAINT "Delivery_createdById_fkey"
FOREIGN KEY ("createdById")
REFERENCES "User"("id")
ON DELETE RESTRICT
ON UPDATE CASCADE;

