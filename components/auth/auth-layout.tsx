import Link from "next/link";
import CurrentYear from "./current-year";
import { ArrowUpRight, Check, Plus, Sparkles, UsersRound } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function BrandPanel() {
  return (
    <aside className="brand-panel" aria-label="About HireYourWay">
      <div className="brand-panel-inner">
        <div className="brand-kicker">
          <Sparkles size={15} /> A BETTER WAY TO HIRE
        </div>
        <h2 className="brand-heading font-heading">
          Hire the right people, <span>your way.</span>
        </h2>
        <p className="brand-copy">
          A little more human, a lot more organised. Make every hire feel like
          the right one.
        </p>
        <Card className="preview-card">
          <CardHeader className="preview-header">
            <div>
              <CardDescription className="preview-eyebrow">
                YOUR HIRING SPACE
              </CardDescription>
              <CardTitle className="preview-title font-heading">
                Good people, great things.
              </CardTitle>
            </div>
            <div className="preview-icon">
              <ArrowUpRight size={19} />
            </div>
          </CardHeader>
          <CardContent className="preview-content">
            <div className="preview-summary">
              <div>
                <span className="preview-caption">Your pipeline</span>
                <strong>Looking good!</strong>
              </div>
              <span className="preview-count">
                <UsersRound size={15} /> 24 candidates
              </span>
            </div>
            <div className="candidate-row">
              <div className="candidate-avatar avatar-peach">AM</div>
              <div className="candidate-info">
                <strong>Alex Morgan</strong>
                <span>Product Designer</span>
              </div>
              <span className="status-chip status-review">In review</span>
            </div>
            <div className="candidate-row">
              <div className="candidate-avatar avatar-lilac">JL</div>
              <div className="candidate-info">
                <strong>Jamie Lee</strong>
                <span>Frontend Developer</span>
              </div>
              <span className="status-chip status-interview">Interview</span>
            </div>
            <div className="preview-footer">
              <span>
                <Check size={14} /> Everything in one happy place
              </span>
              <span className="preview-plus">
                <Plus size={16} />
              </span>
            </div>
          </CardContent>
        </Card>
        <div className="brand-bottom">
          <span>Thoughtful hiring starts here.</span>
          <span>✳</span>
        </div>
      </div>
    </aside>
  );
}

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="auth-layout">
      <section className="form-side">
        <header className="site-header">
          <Link
            className="brand-logo font-heading"
            href="/"
            aria-label="HireYourWay home"
          >
            <span className="logo-mark">
              <span />
              <span />
              <span />
              <span />
            </span>
            <span>
              HireYourWay<span className="logo-dot">.</span>
            </span>
          </Link>
          <span className="header-tag">HIRING, MADE HUMAN</span>
        </header>
        <div className="form-wrap">{children}</div>
        <footer className="form-footer">
          <span>
            © <CurrentYear /> HireYourWay
          </span>
          <span>Made for people people.</span>
        </footer>
      </section>
      <BrandPanel />
    </main>
  );
}
