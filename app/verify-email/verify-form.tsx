"use client";

import { BrandDots } from "@/components/ui/hireyourway-loader";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { verifySignup } from "@/DashAuth/action";

export function VerifyForm({ token }: { token: string }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const result = await verifySignup(token, password);
      if (result.ok) {
        toast.success("Email confirmed. Please log in to continue.");
        router.push("/login");
        return;
      }
      toast.error(result.message);
    } catch {
      toast.error("Could not verify. Please try again.");
    }
    setBusy(false);
  }

  return (
    <div className="auth-card">
      <div className="form-intro">
        <h1 className="font-heading">
          Confirm your email<span className="heading-dot">.</span>
        </h1>
        <p>Enter the password you chose when you signed up.</p>
      </div>
      <form method="post" onSubmit={onSubmit} className="auth-fields">
        <Label htmlFor="verify-password">Password</Label>
        <Input
          id="verify-password"
          type="password"
          autoComplete="current-password"
          className="auth-input"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <Button className="submit-button" type="submit" disabled={busy}>
          {busy && <BrandDots data-icon="inline-start" />}
          {busy ? "Confirming..." : "Confirm account"}
        </Button>
      </form>
      <p className="switch-copy">
        <Link href="/signup">Sign up again</Link>
      </p>
    </div>
  );
}
