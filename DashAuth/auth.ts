import NextAuth from "next-auth";
import NeonAdapter from "@auth/neon-adapter";
import { Pool } from "@neondatabase/serverless";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { authCookies } from "@/lib/auth-cookies";
import { authorizeHr } from "@/lib/auth/hr-login";
import { HR_PROVIDER, OWNER_PROVIDER } from "@/lib/auth/policy";
import { VerifiedGitHub } from "@/lib/auth/github";
import { authorizeOwner } from "@/lib/auth/owner-login";
import { findUsersByEmail } from "@/lib/auth/users";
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
      // Auth.js links to the current session's user. Only the account it has
      // just created may receive a provider: never HR, a password account or
      // one that already has a provider.
      async linkAccount(account) {
        const fresh = await prisma.user.count({
          where: {
            id: account.userId,
            role: "ADMIN",
            passwordHash: null,
            accounts: { none: {} },
          },
        });
        if (!fresh) throw new Error("Refusing to link to an existing account");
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
      VerifiedGitHub,
      Credentials({
        id: OWNER_PROVIDER,
        name: "Owner login",
        credentials: { email: {}, password: {}, remember: {} },
        authorize: (credentials, request) => authorizeOwner(credentials, request),
      }),
      Credentials({
        id: HR_PROVIDER,
        name: "HR login",
        credentials: { email: {}, password: {} },
        authorize: (credentials, request) => authorizeHr(credentials, request),
      }),
    ],

    cookies: authCookies("dash-auth"),

    // OAuth cancellations and failures come back to our own login page.
    pages: { signIn: "/login", error: "/login" },

    callbacks: {
      // OAuth gate. Password providers do their own checks in authorize().
      async signIn({ account, profile }) {
        if (!account || account.type === "credentials") return true;

        const email = profile?.email?.trim().toLowerCase();
        if (
          !email ||
          (account.provider === "google" && profile?.email_verified !== true)
        ) {
          return "/login?error=EmailNotVerified";
        }

        const linked = await prisma.account.findFirst({
          where: {
            provider: account.provider,
            providerAccountId: account.providerAccountId,
          },
          select: { user: { select: { role: true, isActive: true } } },
        });
        const matches = linked ? [linked.user] : await findUsersByEmail(email);

        // HR accounts can never sign in with OAuth, nor can disabled ones.
        if (matches.some((u) => u.role === "HR" || !u.isActive)) {
          return "/login?error=AccessDenied";
        }
        // Same email, different identity: never link on the address alone.
        if (!linked && matches.length) {
          return "/login?error=OAuthAccountNotLinked";
        }
        return true;
      },
      jwt({ token, user, account }) {
        // `user` and `account` are only present at sign-in.
        if (user && account) {
          token.userId = user.id;
          token.authProvider = account.provider;
          // Without "Remember me" a password session lasts one day.
          if (account.provider === OWNER_PROVIDER && !user.remember) {
            token.expiresAt = Date.now() + 24 * 60 * 60 * 1000;
          }
        }
        if (token.expiresAt && Date.now() > token.expiresAt) return null;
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
