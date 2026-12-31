import type { HrMember } from "@/types/dashboard";

/** The only columns that may leave the server. */
export const hrMemberSelect = {
  id: true,
  name: true,
  email: true,
  isActive: true,
  createdAt: true,
} as const;

export function toHrMember(user: {
  id: string;
  name: string | null;
  email: string | null;
  isActive: boolean;
  createdAt: Date;
}): HrMember {
  return {
    id: user.id,
    name: user.name ?? "",
    email: user.email ?? "",
    role: "HR",
    active: user.isActive,
    createdAt: user.createdAt.toISOString(),
  };
}
