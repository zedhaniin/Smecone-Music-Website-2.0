export const ADMIN_ROLES = [
  "admin",
  "ketua",
  "wakil",
  "sekretaris",
  "bendahara",
  "pengurus_perkap",
  "pengurus_pdd",
  "pengurus_alat_musik",
  "pengurus",
] as const;

export const SUPER_ADMIN_ROLES = ["admin", "ketua", "wakil"] as const;

export function isAdminRole(role: string): boolean {
  return (ADMIN_ROLES as readonly string[]).includes(role);
}

export function isSuperAdminRole(role: string): boolean {
  return (SUPER_ADMIN_ROLES as readonly string[]).includes(role);
}

export function getRoleLabel(role: string): string {
  switch (role) {
    case "ketua":
      return "Ketua (Super Admin)";
    case "wakil":
      return "Wakil Ketua (Super Admin)";
    case "sekretaris":
      return "Sekretaris (Pengurus Inti)";
    case "bendahara":
      return "Bendahara (Pengurus Inti)";
    case "pengurus_perkap":
      return "Pengurus (Perkap)";
    case "pengurus_pdd":
      return "Pengurus (PDD)";
    case "pengurus_alat_musik":
      return "Pengurus (Alat Musik)";
    case "pengurus":
      return "Pengurus (Divisi Lain)";
    case "admin":
      return "Admin (Super Admin)";
    default:
      return "Anggota";
  }
}

export function hasPermission(
  userPermissions: string[],
  role: string,
  permission: string
): boolean {
  if (isSuperAdminRole(role)) {
    return true;
  }
  return userPermissions.includes(permission);
}
