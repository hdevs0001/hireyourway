// Converts resumes uploaded before they became private, in place (no re-upload).
//   node scripts/make-resumes-private.mjs          lists what would change
//   node scripts/make-resumes-private.mjs --apply  converts them
// Reads DATABASE_URL and the CLOUDNIARY_* variables from .env. Safe to re-run.
import "dotenv/config";
import { v2 as cloudinary } from "cloudinary";
import pg from "pg";

cloudinary.config({
  cloud_name: process.env.CLOUDNIARY_CLOUD_NAME,
  api_key: process.env.CLOUDNIARY_API_KEY,
  api_secret: process.env.CLOUDNIARY_API_SECRET,
});

const apply = process.argv.includes("--apply");
const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
await db.connect();

const { rows } = await db.query(
  `SELECT "id", "resumeUrl" FROM "Application" WHERE "resumeUrl" LIKE '%/raw/upload/%'`,
);
console.log(`${rows.length} resume(s) are still public.`);

let failed = 0;
for (const { id, resumeUrl } of rows) {
  const match = new URL(resumeUrl).pathname.match(/\/raw\/upload\/(?:v\d+\/)?(.+)$/);
  if (!match) {
    failed++;
    console.error(`${id}: cannot read the file id from its URL`);
    continue;
  }
  const publicId = decodeURIComponent(match[1]);
  if (!apply) {
    console.log(`${id}: would convert ${publicId}`);
    continue;
  }
  try {
    let asset;
    try {
      asset = await cloudinary.uploader.rename(publicId, publicId, {
        resource_type: "raw",
        type: "upload",
        to_type: "private",
        invalidate: true, // drop cached public copies
      });
    } catch (error) {
      // An earlier run may have converted the file but not saved the row.
      asset = await cloudinary.api
        .resource(publicId, { resource_type: "raw", type: "private" })
        .catch(() => {
          throw error;
        });
    }
    await db.query(
      `UPDATE "Application" SET "resumeUrl" = $1, "resumePublicUrl" = $2, "resumePublicId" = $3 WHERE "id" = $4`,
      [asset.secure_url, asset.url, publicId, id],
    );
    console.log(`${id}: converted`);
  } catch (error) {
    failed++;
    console.error(`${id}: ${error?.error?.message ?? error?.message}`);
  }
}

await db.end();
if (!apply && rows.length) console.log("Nothing changed. Add --apply to convert.");
process.exitCode = failed ? 1 : 0;
