"use client";

import { useState } from "react";
import Link from "next/link";
import { Tabs } from "@base-ui/react/tabs";
import { toast } from "sonner";
import { motion, useReducedMotion } from "motion/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { ArrowRight, Eye, EyeOff, Code2, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { dashboardSignIn, hrSignIn } from "@/DashAuth/action";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";

const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
  password: z.string().min(1, "Please enter your password."),
  remember: z.boolean(),
});
const signupSchema = z.object({
  name: z.string().trim().min(1, "Name is required."),
  email: z.string().trim().email("Enter a valid email."),
  password: z.string().min(8, "Use 8+ characters."),
  company: z.string().trim().min(1, "Company is required."),
  terms: z.boolean().refine((value) => value, "Please accept the terms."),
});
type LoginValues = z.infer<typeof loginSchema>;
type SignupValues = z.infer<typeof signupSchema>;

// TODO: Connect these handlers to the existing authentication provider.
async function onLogin(_values: LoginValues) {
  return "Login is not connected yet.";
}
async function onSignup(_values: SignupValues) {
  return "Account creation is not connected yet.";
}
// Starts the Google OAuth flow via the dashboard Auth.js instance.
// On success the server action redirects the browser (to /dashboard), so the
// returned message is only used when something goes wrong.
async function onGoogleLogin(): Promise<string> {
  try {
    await dashboardSignIn("/onboarding");
    return "";
  } catch {
    return "Could not start Google sign-in. Please try again.";
  }
}
function onGithubLogin() {
  return "GitHub login is not connected yet.";
}

function SocialButtons({ notify }: { notify: (message: string) => void }) {
  const [googleLoading, setGoogleLoading] = useState(false);
  async function handleGoogle() {
    setGoogleLoading(true);
    const message = await onGoogleLogin();
    if (message) {
      notify(message);
      setGoogleLoading(false);
    }
  }
  return (
    <>
      <div className="social-buttons">
        <Button
          type="button"
          variant="outline"
          className="social-button"
          disabled={googleLoading}
          onClick={handleGoogle}
        >
          {googleLoading ? (
            <LoaderCircle className="animate-spin" data-icon="inline-start" />
          ) : (
            <span className="google-icon" aria-hidden="true">
              G
            </span>
          )}
          <span>
            <span className="social-prefix">Continue with </span>Google
          </span>
        </Button>
        <Button
          type="button"
          variant="outline"
          className="social-button"
          onClick={() => notify(onGithubLogin())}
        >
          <Code2 data-icon="inline-start" />
          <span>
            <span className="social-prefix">Continue with </span>GitHub
          </span>
        </Button>
      </div>
      <div className="auth-separator">
        <Separator />
        <span>or continue with email</span>
        <Separator />
      </div>
    </>
  );
}

function PasswordInput({
  id,
  error,
  ...props
}: React.ComponentProps<typeof Input> & { id: string; error?: string }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="password-wrap">
      <Input
        {...props}
        id={id}
        type={visible ? "text" : "password"}
        aria-invalid={!!error}
        className="auth-input password-input"
      />
      <button
        type="button"
        className="password-toggle"
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        onClick={() => setVisible(!visible)}
      >
        {visible ? <EyeOff size={19} /> : <Eye size={19} />}
      </button>
    </div>
  );
}

function FormShell({
  mode,
  children,
}: {
  mode: "login" | "signup";
  children: React.ReactNode;
}) {
  const reducedMotion = useReducedMotion();
  return (
    <motion.div
      className="auth-card"
      initial={reducedMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="form-intro">
        <span className="form-kicker">
          <span />{" "}
          {mode === "login" ? "GOOD TO SEE YOU AGAIN" : "LET’S GET STARTED"}
        </span>
        <h1 className="font-heading">
          {mode === "login" ? "Welcome back" : "Create your account"}
          <span className="heading-dot">.</span>
        </h1>
        <p>
          {mode === "login"
            ? "Log in to manage your hiring."
            : "Start hiring in minutes. No credit card required."}
        </p>
      </div>
      {children}
    </motion.div>
  );
}

const hrLoginSchema = loginSchema.pick({ email: true, password: true });
type HrLoginValues = z.infer<typeof hrLoginSchema>;
const HR_LOGIN_ERROR = "Invalid email or password, or HR access is disabled.";

function HrLoginForm() {
  const [redirecting, setRedirecting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<HrLoginValues>({
    resolver: zodResolver(hrLoginSchema),
    defaultValues: { email: "", password: "" },
  });
  const busy = isSubmitting || redirecting;

  async function onSubmit({ email, password }: HrLoginValues) {
    try {
      const { ok } = await hrSignIn(email, password);
      if (!ok) {
        toast.error(HR_LOGIN_ERROR);
        return;
      }
      setRedirecting(true);
      // Full load, so no client state from an earlier session survives.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/hr/dashboard");
    } catch {
      toast.error("Could not log in. Please try again.");
    }
  }

  return (
    <form method="post" onSubmit={handleSubmit(onSubmit)} noValidate>
      <FieldGroup className="auth-fields">
        <Field data-invalid={!!errors.email}>
          <FieldLabel htmlFor="hr-login-email">Work email</FieldLabel>
          <Input
            id="hr-login-email"
            type="email"
            autoComplete="username"
            placeholder="you@company.com"
            className="auth-input"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "hr-login-email-error" : undefined}
            {...register("email")}
          />
          <FieldError id="hr-login-email-error">
            {errors.email?.message}
          </FieldError>
        </Field>
        <Field data-invalid={!!errors.password}>
          <FieldLabel htmlFor="hr-login-password">Password</FieldLabel>
          <PasswordInput
            id="hr-login-password"
            autoComplete="current-password"
            placeholder="Enter your password"
            error={errors.password?.message}
            aria-describedby={
              errors.password ? "hr-login-password-error" : undefined
            }
            {...register("password")}
          />
          <FieldError id="hr-login-password-error">
            {errors.password?.message}
          </FieldError>
        </Field>
        <Button className="submit-button" type="submit" disabled={busy}>
          {busy ? (
            <>
              <LoaderCircle
                className="animate-spin"
                data-icon="inline-start"
              />{" "}
              Logging in...
            </>
          ) : (
            <>
              Log in as HR <ArrowRight data-icon="inline-end" />
            </>
          )}
        </Button>
      </FieldGroup>
    </form>
  );
}

const loginTabClass =
  "h-10 cursor-pointer rounded-full text-sm font-semibold text-[#6B6880] outline-none focus-visible:ring-3 focus-visible:ring-[#5B4BFF]/40 data-active:bg-white data-active:text-[#5B4BFF] data-active:shadow-sm";

export function LoginForm() {
  const [notice, setNotice] = useState("");
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: false },
  });
  return (
    <FormShell mode="login">
      <Tabs.Root defaultValue="owner">
        <Tabs.List
          aria-label="Account type"
          className="mb-5 grid grid-cols-2 gap-1 rounded-full bg-[#F3ECE2] p-1"
        >
          <Tabs.Tab value="owner" className={loginTabClass}>
            Company owner
          </Tabs.Tab>
          <Tabs.Tab value="hr" className={loginTabClass}>
            Login as HR
          </Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="hr">
          <HrLoginForm />
        </Tabs.Panel>
        <Tabs.Panel value="owner">
      <SocialButtons notify={setNotice} />
      <form
        onSubmit={handleSubmit(async (values) =>
          setNotice(await onLogin(values)),
        )}
        noValidate
      >
        <FieldGroup className="auth-fields">
          <Field data-invalid={!!errors.email}>
            <FieldLabel htmlFor="login-email">Email address</FieldLabel>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              className="auth-input"
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "login-email-error" : undefined}
              {...register("email")}
            />
            <FieldError id="login-email-error">
              {errors.email?.message}
            </FieldError>
          </Field>
          <Field data-invalid={!!errors.password}>
            <FieldLabel htmlFor="login-password">Password</FieldLabel>
            <PasswordInput
              id="login-password"
              autoComplete="current-password"
              placeholder="Enter your password"
              error={errors.password?.message}
              aria-describedby={
                errors.password ? "login-password-error" : undefined
              }
              {...register("password")}
            />
            <FieldError id="login-password-error">
              {errors.password?.message}
            </FieldError>
          </Field>
          <div className="form-options">
            <div className="check-line">
              <Controller
                name="remember"
                control={control}
                render={({ field }) => (
                  <Checkbox
                    id="remember"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
              <Label htmlFor="remember">Remember me</Label>
            </div>
            <button
              type="button"
              className="text-link"
              onClick={() => setNotice("Password reset is not connected yet.")}
            >
              Forgot password?
            </button>
          </div>
          <Button
            className="submit-button"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <LoaderCircle
                  className="animate-spin"
                  data-icon="inline-start"
                />{" "}
                Logging in...
              </>
            ) : (
              <>
                Log in <ArrowRight data-icon="inline-end" />
              </>
            )}
          </Button>
        </FieldGroup>
      </form>
      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}
      <p className="switch-copy">
        New here?{" "}
        <Link href="/signup">
          Create an account <ArrowRight size={14} />
        </Link>
      </p>
        </Tabs.Panel>
      </Tabs.Root>
    </FormShell>
  );
}

export function SignupForm() {
  const [notice, setNotice] = useState("");
  const {
    register,
    control,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      company: "",
      terms: false,
    },
  });
  const password = watch("password");
  const strength =
    password.length === 0
      ? 0
      : password.length < 8
        ? 1
        : /[A-Z]/.test(password) &&
            /[0-9]/.test(password) &&
            password.length >= 12
          ? 3
          : 2;
  const strengthLabel = ["Add a password", "Weak", "Getting there", "Strong"][
    strength
  ];
  return (
    <FormShell mode="signup">
      <SocialButtons notify={setNotice} />
      <form
        onSubmit={handleSubmit(async (values) =>
          setNotice(await onSignup(values)),
        )}
        noValidate
      >
        <FieldGroup className="auth-fields signup-fields">
          <Field data-invalid={!!errors.name}>
            <FieldLabel htmlFor="signup-name">Full name</FieldLabel>
            <Input
              id="signup-name"
              autoComplete="name"
              placeholder="Your full name"
              className="auth-input"
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "signup-name-error" : undefined}
              {...register("name")}
            />
            <FieldError id="signup-name-error">
              {errors.name?.message}
            </FieldError>
          </Field>
          <Field data-invalid={!!errors.company}>
            <FieldLabel htmlFor="signup-company">Company name</FieldLabel>
            <Input
              id="signup-company"
              autoComplete="organization"
              placeholder="Your company"
              className="auth-input"
              aria-invalid={!!errors.company}
              aria-describedby={
                errors.company ? "signup-company-error" : undefined
              }
              {...register("company")}
            />
            <FieldError id="signup-company-error">
              {errors.company?.message}
            </FieldError>
          </Field>
          <Field data-invalid={!!errors.email}>
            <FieldLabel htmlFor="signup-email">Work email</FieldLabel>
            <Input
              id="signup-email"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              className="auth-input"
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "signup-email-error" : undefined}
              {...register("email")}
            />
            <FieldError id="signup-email-error">
              {errors.email?.message}
            </FieldError>
          </Field>
          <Field data-invalid={!!errors.password}>
            <FieldLabel htmlFor="signup-password">Password</FieldLabel>
            <PasswordInput
              id="signup-password"
              autoComplete="new-password"
              placeholder="Create a password"
              error={errors.password?.message}
              aria-describedby={
                errors.password
                  ? "signup-password-error password-strength"
                  : "password-strength"
              }
              {...register("password")}
            />
            <div className="strength-row" id="password-strength">
              <div className="strength-bars" aria-hidden="true">
                {[1, 2, 3].map((i) => (
                  <span key={i} className={i <= strength ? "active" : ""} />
                ))}
              </div>
              <span>{strengthLabel}</span>
            </div>
            <FieldError id="signup-password-error">
              {errors.password?.message}
            </FieldError>
          </Field>
          <Field data-invalid={!!errors.terms} className="terms-field">
            <div className="check-line">
              <Controller
                name="terms"
                control={control}
                render={({ field }) => (
                  <Checkbox
                    id="terms"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    aria-invalid={!!errors.terms}
                    aria-describedby={errors.terms ? "terms-error" : undefined}
                  />
                )}
              />
              <Label htmlFor="terms">
                I agree to the{" "}
                <a
                  href="#terms"
                  onClick={(event) => {
                    event.preventDefault();
                    setNotice("Terms are not connected yet.");
                  }}
                >
                  Terms
                </a>{" "}
                and{" "}
                <a
                  href="#privacy"
                  onClick={(event) => {
                    event.preventDefault();
                    setNotice("Privacy policy is not connected yet.");
                  }}
                >
                  Privacy Policy
                </a>
              </Label>
            </div>
            <FieldError id="terms-error">{errors.terms?.message}</FieldError>
          </Field>
          <Button
            className="submit-button"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <LoaderCircle
                  className="animate-spin"
                  data-icon="inline-start"
                />{" "}
                Creating account...
              </>
            ) : (
              <>
                Create account <ArrowRight data-icon="inline-end" />
              </>
            )}
          </Button>
        </FieldGroup>
      </form>
      {notice && (
        <p className="notice" role="status">
          {notice}
        </p>
      )}
      <p className="switch-copy">
        Already have an account?{" "}
        <Link href="/login">
          Log in <ArrowRight size={14} />
        </Link>
      </p>
    </FormShell>
  );
}
