import type { UserRole } from "@/types/account";

const ROLE_LEVEL: Record<UserRole, number> = {
  viewer: 1,
  uploader: 2,
  curator: 3,
  admin: 4,
};

export function canUpload(role: UserRole): boolean {
  return ROLE_LEVEL[role] >= ROLE_LEVEL.uploader;
}

export function canManageArchive(role: UserRole): boolean {
  return ROLE_LEVEL[role] >= ROLE_LEVEL.curator;
}

export function canAdmin(role: UserRole): boolean {
  return ROLE_LEVEL[role] >= ROLE_LEVEL.admin;
}
