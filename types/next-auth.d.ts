import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    /** Owner password login only. */
    remember?: boolean;
  }
  interface Session {
    user: { id?: string } & DefaultSession["user"];
    /** How this dashboard session was created. Set by DashAuth only. */
    authProvider?: string;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    userId?: string;
    authProvider?: string;
    expiresAt?: number;
  }
}
