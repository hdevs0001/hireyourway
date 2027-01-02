import "server-only";
import GitHub from "next-auth/providers/github";

interface GitHubEmail {
  email: string;
  primary: boolean;
  verified: boolean;
}

/**
 * The stock provider accepts any public or primary address without checking
 * that it is verified. This one only ever passes on the verified primary one.
 */
export const VerifiedGitHub = GitHub({
  userinfo: {
    url: "https://api.github.com/user",
    async request({ tokens }: { tokens: { access_token?: string } }) {
      const headers = {
        Authorization: `Bearer ${tokens.access_token}`,
        "User-Agent": "hireyourway",
      };
      const [userRes, emailRes] = await Promise.all([
        fetch("https://api.github.com/user", { headers }),
        fetch("https://api.github.com/user/emails", { headers }),
      ]);
      if (!userRes.ok) throw new Error("GitHub profile request failed");
      const profile = await userRes.json();
      const emails: GitHubEmail[] = emailRes.ok ? await emailRes.json() : [];
      const verified = emails.find((e) => e.primary && e.verified);
      return { ...profile, email: verified?.email.toLowerCase() ?? null };
    },
  },
});
