import NextAuth from "next-auth";
import NeonAdapter from "@auth/neon-adapter";
import { Pool } from "@neondatabase/serverless";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { authCookies } from "@/lib/auth-cookies";
import { authorizeHr } from "@/lib/auth/hr-login";
import { HR_PROVIDER } from "@/lib/auth/policy";
import { prisma } from "@/lib/prisma";

export const { handlers, auth, signIn, signOut } = NextAuth(() => {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });
  const adapter = NeonAdapter(pool);

  return {
    basePath: "/api/dash-auth",

    adapter: {
      ...adapter,
      // A signed-in HR user must not be able to attach a Google account to
      // themselves (Auth.js links to the current session's user).
      async linkAccount(account) {
        const hr = await prisma.user.count({
          where: { id: account.userId, role: "HR" },
        });
        if (hr) throw new Error("HR accounts cannot link OAuth providers");
        await adapter.linkAccount!(account);
      },
    },

    // The Credentials provider requires JWT sessions. Authorization does not
    // trust the token beyond the user id: see lib/auth/principal.ts.
    session: { strategy: "jwt" },

    providers: [
      Google({
        authorization: {
          params: {
            prompt: "select_account",
          },
        },
      }),
      Credentials({
        id: HR_PROVIDER,
        name: "HR login",
        credentials: { email: {}, password: {} },
        authorize: (credentials) => authorizeHr(credentials),
      }),
    ],

    cookies: authCookies("dash-auth"),

    callbacks: {
      // HR accounts can never sign in with OAuth.
      async signIn({ account, profile }) {
        if (!account || account.provider === HR_PROVIDER) return true;

        const email = profile?.email?.trim().toLowerCase();
        const hr = await prisma.user.count({
          where: {
            role: "HR",
            OR: [
              ...(email ? [{ email }] : []),
              {
                accounts: {
                  some: {
                    provider: account.provider,
                    providerAccountId: account.providerAccountId,
                  },
                },
              },
            ],
          },
        });
        return hr === 0 ? true : "/login";
      },
      jwt({ token, user, account }) {
        // `user` and `account` are only present at sign-in.
        if (user && account) {
          token.userId = user.id;
          token.authProvider = account.provider;
        }
        return token;
      },
      session({ session, token }) {
        if (token.userId) session.user.id = token.userId;
        session.authProvider = token.authProvider;
        return session;
      },
    },

    events: {
      // Runs after Auth.js decides WHICH user is being signed in
      async signIn({ user, account, profile, isNewUser }) {
        if (account?.provider !== "google") return;
        console.log("[dash-auth] signIn", {
          googleReturnedEmail: profile?.email,
          dbUserEmail: user.email,
          googleSub: account.providerAccountId,
          isNewUser,
        });
      },
      // Fires only when a Google account gets attached to an EXISTING user
      async linkAccount({ user, account, profile }) {
        console.log("[dash-auth] LINKED", {
          googleReturnedEmail: profile?.email,
          linkedToExistingUser: user.email,
          googleSub: account.providerAccountId,
        });
      },
    },
  };
});
