-- CreateTable
CREATE TABLE "Invitation" (
    "id" TEXT NOT NULL,
    "data" JSONB NOT NULL,
    "honoreeName" TEXT NOT NULL,
    "motive" TEXT NOT NULL,
    "eventType" TEXT,
    "eventDateTime" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Invitation_pkey" PRIMARY KEY ("id")
);
