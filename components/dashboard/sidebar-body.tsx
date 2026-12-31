"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSession } from "@/hooks/use-session";
import { getInitials } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { NAV_ITEMS, isActivePath } from "./nav-items";
import { dashboardSignOut } from "@/DashAuth/action";

interface SidebarBodyProps {
  collapsed?: boolean;
  layoutPrefix: string;
  onNavigate?: () => void;
  footerSlot?: React.ReactNode;
}

export function SidebarBody({
  collapsed = false,
  layoutPrefix,
  onNavigate,
  footerSlot,
}: SidebarBodyProps) {
  const pathname = usePathname();
  const user = useSession();
  const items = NAV_ITEMS.filter(
    (item) => !item.adminOnly || user.role === "ADMIN",
  );

  function handleLogout() {
    // TODO: call your sign-out endpoint here and redirect to your login page.

    // toast.info("Connect sign-out in components/dashboard/sidebar-body.tsx");
    dashboardSignOut();
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-6 p-4">
      <div className={cn("flex px-1", collapsed && "justify-center px-0")}>
        <Logo showWordmark={!collapsed} />
      </div>

      <nav aria-label="Main" className="flex-1 overflow-y-auto">
        <ul className="flex flex-col gap-1.5">
          {items.map((item) => {
            const active = isActivePath(pathname, item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  title={collapsed ? item.label : undefined}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group relative flex h-11 items-center gap-3 rounded-full px-3.5 text-sm font-medium outline-none transition-colors duration-150 focus-visible:ring-3 focus-visible:ring-[#5B4BFF]/40",
                    collapsed && "justify-center px-0",
                    active
                      ? "text-[#5B4BFF]"
                      : "text-[#6B6880] hover:bg-[#F3ECE2] hover:text-[#17142B]",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`${layoutPrefix}-active-pill`}
                      className="absolute inset-0 rounded-full bg-[#ECE9FF]"
                      transition={{
                        type: "spring",
                        stiffness: 500,
                        damping: 40,
                      }}
                    />
                  )}
                  <Icon
                    className="relative size-5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                  <span
                    className={cn("relative truncate", collapsed && "sr-only")}
                  >
                    {item.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="flex flex-col gap-3">
        {footerSlot}
        <div
          className={cn(
            "flex items-center gap-3 rounded-2xl bg-[#F3ECE2] p-3",
            collapsed && "justify-center p-2",
          )}
        >
          <Avatar className="size-10 shrink-0">
            <AvatarFallback className="bg-[#5B4BFF] text-sm font-semibold text-white">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="flex min-w-0 flex-col items-start gap-1">
              <span className="w-full truncate text-sm font-semibold text-[#17142B]">
                {user.name}
              </span>
              <Badge className="h-5 rounded-full bg-[#ECE9FF] px-2 text-[10px] font-bold tracking-wide text-[#5B4BFF]">
                {user.role}
              </Badge>
            </div>
          )}
        </div>
        <Button
          variant="outline"
          onClick={handleLogout}
          aria-label="Logout"
          className={cn("w-full", collapsed && "px-0")}
        >
          <LogOut aria-hidden="true" />
          <span className={cn(collapsed && "sr-only")}>Logout</span>
        </Button>
      </div>
    </div>
  );
}
