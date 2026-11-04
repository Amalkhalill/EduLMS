
"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(`
      DO $$
      DECLARE
        item RECORD;
        keeper_name TEXT;
        constraint_record RECORD;
      BEGIN
        FOR item IN
          SELECT *
          FROM (
            VALUES
              (
                'public."Schools"'::regclass,
                'UNIQUE (email)'::text,
                'Schools_email_key'::text
              ),
              (
                'public."Schools"'::regclass,
                'UNIQUE (code)'::text,
                'Schools_code_key'::text
              ),
              (
                'public."Users"'::regclass,
                'UNIQUE (email)'::text,
                'Users_email_key'::text
              )
          ) AS targets(table_oid, definition, preferred_name)
        LOOP
          SELECT conname
          INTO keeper_name
          FROM pg_constraint
          WHERE conrelid = item.table_oid
            AND contype = 'u'
            AND pg_get_constraintdef(oid) = item.definition
          ORDER BY
            (conname = item.preferred_name) DESC,
            conname
          LIMIT 1;

          IF keeper_name IS NOT NULL THEN
            FOR constraint_record IN
              SELECT conname
              FROM pg_constraint
              WHERE conrelid = item.table_oid
                AND contype = 'u'
                AND pg_get_constraintdef(oid) = item.definition
                AND conname <> keeper_name
            LOOP
              EXECUTE format(
                'ALTER TABLE %s DROP CONSTRAINT %I',
                item.table_oid,
                constraint_record.conname
              );
            END LOOP;
          END IF;

          keeper_name := NULL;
        END LOOP;
      END $$;
    `);
  },

  async down() {
    throw new Error(
      "This cleanup migration is irreversible: duplicate constraints are intentionally not restored."
    );
  },
};
