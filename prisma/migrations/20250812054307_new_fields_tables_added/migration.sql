/*
  Warnings:

  - A unique constraint covering the columns `[designSpecId]` on the table `FigmaComponent` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[codeSpecId]` on the table `FigmaComponent` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateEnum
CREATE TYPE "public"."CodeFileType" AS ENUM ('CSS', 'JSX');

-- AlterTable
ALTER TABLE "public"."FigmaComponent" ADD COLUMN     "codeSpecId" TEXT,
ADD COLUMN     "designSpecId" TEXT;

-- CreateTable
CREATE TABLE "public"."DesignSpec" (
    "id" TEXT NOT NULL,
    "markdown" TEXT,

    CONSTRAINT "DesignSpec_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."CodeSpec" (
    "id" TEXT NOT NULL,
    "markdown" TEXT,

    CONSTRAINT "CodeSpec_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."CodeFile" (
    "id" TEXT NOT NULL,
    "componentId" TEXT NOT NULL,
    "fileType" "public"."CodeFileType" NOT NULL,
    "code" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CodeFile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CodeFile_componentId_idx" ON "public"."CodeFile"("componentId");

-- CreateIndex
CREATE UNIQUE INDEX "FigmaComponent_designSpecId_key" ON "public"."FigmaComponent"("designSpecId");

-- CreateIndex
CREATE UNIQUE INDEX "FigmaComponent_codeSpecId_key" ON "public"."FigmaComponent"("codeSpecId");

-- AddForeignKey
ALTER TABLE "public"."FigmaComponent" ADD CONSTRAINT "FigmaComponent_designSpecId_fkey" FOREIGN KEY ("designSpecId") REFERENCES "public"."DesignSpec"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."FigmaComponent" ADD CONSTRAINT "FigmaComponent_codeSpecId_fkey" FOREIGN KEY ("codeSpecId") REFERENCES "public"."CodeSpec"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CodeFile" ADD CONSTRAINT "CodeFile_componentId_fkey" FOREIGN KEY ("componentId") REFERENCES "public"."FigmaComponent"("id") ON DELETE CASCADE ON UPDATE CASCADE;
