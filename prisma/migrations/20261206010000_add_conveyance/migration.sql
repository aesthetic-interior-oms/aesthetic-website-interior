CREATE TABLE "Conveyance" (
    "id" TEXT NOT NULL,
    "clientName" TEXT NOT NULL,
    "clientLocation" TEXT NOT NULL,
    "bills" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Conveyance_pkey" PRIMARY KEY ("id")
);
