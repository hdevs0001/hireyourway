import { redirect } from "next/navigation";
import { getAuthDestination } from "@/lib/auth/principal";

/** Every owner sign-in lands here, then goes where the database says. */
export async function GET() {
  redirect(await getAuthDestination());
}
