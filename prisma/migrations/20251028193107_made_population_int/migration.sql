/*
  Warnings:

  - You are about to alter the column `population` on the `country` table. The data in that column could be lost. The data in that column will be cast from `BigInt` to `Int`.

*/
-- AlterTable
ALTER TABLE `country` MODIFY `population` INTEGER NOT NULL;
