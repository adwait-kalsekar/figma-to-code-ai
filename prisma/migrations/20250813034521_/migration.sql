/*
  Warnings:

  - A unique constraint covering the columns `[componentId,fileType]` on the table `CodeFile` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "CodeFile_componentId_fileType_key" ON "public"."CodeFile"("componentId", "fileType");
