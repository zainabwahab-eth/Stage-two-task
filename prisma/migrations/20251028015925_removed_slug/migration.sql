/*
  Warnings:

  - You are about to drop the column `slug` on the `country` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[name]` on the table `country` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX `country_slug_key` ON `country`;

-- AlterTable
ALTER TABLE `country` DROP COLUMN `slug`;

-- CreateIndex
CREATE UNIQUE INDEX `country_name_key` ON `country`(`name`);
