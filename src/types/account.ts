export type UserRole = "admin" | "curator" | "uploader" | "viewer";

export type UserAccount = {
  id: string;
  email: string;
  displayName: string;
  preferredLocale: "en" | "th";
};

export type ArchiveRoleAssignment = {
  userId: string;
  archiveId: string;
  role: UserRole;
};
