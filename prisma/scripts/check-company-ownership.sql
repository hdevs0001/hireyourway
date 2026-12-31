-- Read-only. Run BEFORE deploying the hr_team migration. No rows = safe to deploy.
-- To resolve a row, leave exactly one user (the real owner) linked to the company:
--   0 users:  UPDATE "users" SET "companyId" = '<company id>' WHERE "id" = '<owner id>';
--   2+ users: UPDATE "users" SET "companyId" = NULL WHERE "id" = '<non-owner id>';
--             (record these ids first; they are not restored automatically)
SELECT c."id"          AS company_id,
       c."companyName" AS company_name,
       c."email"       AS company_email,
       count(u."id")   AS linked_users,
       string_agg(u."id" || ' <' || coalesce(u."email", '?') || '>', ', ') AS users
  FROM "Company" c
  LEFT JOIN "users" u ON u."companyId" = c."id"
 GROUP BY c."id"
HAVING count(u."id") <> 1;
