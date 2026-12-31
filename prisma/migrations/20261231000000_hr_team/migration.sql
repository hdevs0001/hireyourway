-- HR team: user roles, password login, and explicit company ownership.
-- Additive only. The whole file runs in one transaction: if ownership cannot be
-- determined, nothing changes.
BEGIN;

CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'HR');

ALTER TABLE "users"
  ADD COLUMN "role" "UserRole" NOT NULL DEFAULT 'ADMIN',
  ADD COLUMN "passwordHash" TEXT,
  ADD COLUMN "isActive" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE "Company" ADD COLUMN "ownerUserId" TEXT;

-- Fail safely: a company is only backfilled when exactly one user belongs to it.
DO $$
DECLARE
  problems TEXT;
BEGIN
  SELECT string_agg(format('%s (%s linked users)', t.id, t.members), ', ')
    INTO problems
    FROM (
      SELECT c."id" AS id, count(u."id") AS members
        FROM "Company" c
        LEFT JOIN "users" u ON u."companyId" = c."id"
       GROUP BY c."id"
      HAVING count(u."id") <> 1
    ) t;

  IF problems IS NOT NULL THEN
    RAISE EXCEPTION 'Cannot determine the owner of these companies: %. See prisma/scripts/check-company-ownership.sql', problems;
  END IF;
END $$;

UPDATE "Company" c
   SET "ownerUserId" = u."id"
  FROM "users" u
 WHERE u."companyId" = c."id";

ALTER TABLE "Company" ALTER COLUMN "ownerUserId" SET NOT NULL;

CREATE UNIQUE INDEX "Company_ownerUserId_key" ON "Company"("ownerUserId");
CREATE INDEX "users_companyId_role_idx" ON "users"("companyId", "role");

ALTER TABLE "Company"
  ADD CONSTRAINT "Company_ownerUserId_fkey"
  FOREIGN KEY ("ownerUserId") REFERENCES "users"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

-- An HR account can never exist without a company.
-- (Prisma does not model CHECK constraints; keep this if migrations are squashed.)
ALTER TABLE "users"
  ADD CONSTRAINT "users_hr_requires_company"
  CHECK ("role" <> 'HR' OR "companyId" IS NOT NULL);

COMMIT;
