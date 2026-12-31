import "server-only";
import bcrypt from "bcryptjs";

const COST = 12;
// Compared against when no account matches, so response time does not reveal
// whether an email exists.
const DUMMY_HASH = bcrypt.hashSync("no-such-account", COST);

export function hashPassword(password: string) {
  return bcrypt.hash(password, COST);
}

export async function verifyPassword(password: string, hash: string | null) {
  const matches = await bcrypt.compare(password, hash ?? DUMMY_HASH);
  return hash !== null && matches;
}
