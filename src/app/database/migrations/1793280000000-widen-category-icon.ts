import { MigrationInterface, QueryRunner } from 'typeorm';

// icons are now stored as "pack:IconName" or an image url, which can be longer than 50 characters
export class WidenCategoryIcon1793280000000 implements MigrationInterface {
  name = 'WidenCategoryIcon1793280000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "categories" ALTER COLUMN "icon" TYPE character varying(255)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // values longer than 50 characters cannot be kept, so they are cleared first
    await queryRunner.query(
      `UPDATE "categories" SET "icon" = NULL WHERE char_length("icon") > 50`,
    );
    await queryRunner.query(
      `ALTER TABLE "categories" ALTER COLUMN "icon" TYPE character varying(50)`,
    );
  }
}
