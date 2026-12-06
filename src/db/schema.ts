import { relations } from "drizzle-orm";
import {
  bigint,
  boolean,
  date,
  datetime,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  primaryKey,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

// ==========================================
// 1. Users & Authentication
// ==========================================
export const users = mysqlTable("users", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  phone: varchar("phone", { length: 25 }),
  className: varchar("class_name", { length: 50 }),
  instrumentDivision: varchar("instrument_division", { length: 100 }),
  managementDivision: varchar("management_division", { length: 100 }),
  emailVerifiedAt: timestamp("email_verified_at"),
  password: varchar("password", { length: 255 }).notNull(),
  role: varchar("role", { length: 50 }).notNull().default("user"),
  isApproved: boolean("is_approved").notNull().default(false),
  otpCode: varchar("otp_code", { length: 6 }),
  otpExpiresAt: timestamp("otp_expires_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export const passwordResetTokens = mysqlTable("password_reset_tokens", {
  email: varchar("email", { length: 255 }).primaryKey(),
  token: varchar("token", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ==========================================
// 2. RBAC: Roles & Granular Permissions
// ==========================================
export const roles = mysqlTable("roles", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  group: varchar("group", { length: 100 }).notNull().default("Pengurus Divisi"),
  badgeColor: varchar("badge_color", { length: 50 }).notNull().default("brand"),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export const permissions = mysqlTable("permissions", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull().unique(),
  label: varchar("label", { length: 255 }).notNull(),
  group: varchar("group", { length: 100 }).notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export const rolePermissions = mysqlTable(
  "role_permissions",
  {
    roleId: bigint("role_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => roles.id, { onDelete: "cascade" }),
    permissionId: bigint("permission_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => permissions.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.roleId, table.permissionId] })]
);

// ==========================================
// 3. Instruments & Borrowings
// ==========================================
export const instruments = mysqlTable("instruments", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  imageUrl: varchar("image_url", { length: 500 }),
  imagePublicId: varchar("image_public_id", { length: 255 }),
  quantity: int("quantity").notNull().default(1),
  isAvailable: boolean("is_available").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export const borrowings = mysqlTable(
  "borrowings",
  {
    id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    instrumentId: bigint("instrument_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => instruments.id, { onDelete: "cascade" }),
    startDate: date("start_date").notNull(),
    endDate: date("end_date").notNull(),
    returnedAt: timestamp("returned_at"),
    permissionLetterUrl: varchar("permission_letter_url", { length: 500 }).notNull(),
    permissionLetterPublicId: varchar("permission_letter_public_id", { length: 255 }),
    permissionLetterFormat: varchar("permission_letter_format", { length: 20 }),
    status: mysqlEnum("status", ["pending", "approved", "rejected", "returned"])
      .notNull()
      .default("pending"),
    approvedBy: bigint("approved_by", { mode: "number", unsigned: true }).references(
      () => users.id,
      { onDelete: "set null" }
    ),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [
    index("borrowings_status_idx").on(table.status),
    index("borrowings_instrument_status_idx").on(table.instrumentId, table.status),
  ]
);

// ==========================================
// 4. Studio Bookings (STM)
// ==========================================
export const studioBookings = mysqlTable(
  "studio_bookings",
  {
    id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
    userId: bigint("user_id", { mode: "number", unsigned: true })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    startTime: datetime("start_time").notNull(),
    endTime: datetime("end_time").notNull(),
    purpose: text("purpose").notNull(),
    permissionLetterUrl: varchar("permission_letter_url", { length: 500 }),
    permissionLetterPublicId: varchar("permission_letter_public_id", { length: 255 }),
    permissionLetterFormat: varchar("permission_letter_format", { length: 20 }),
    status: mysqlEnum("status", ["pending", "approved", "rejected"])
      .notNull()
      .default("pending"),
    approvedBy: bigint("approved_by", { mode: "number", unsigned: true }).references(
      () => users.id,
      { onDelete: "set null" }
    ),
    rejectionReason: text("rejection_reason"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [
    index("studio_bookings_conflict_idx").on(
      table.status,
      table.startTime,
      table.endTime
    ),
  ]
);

// ==========================================
// 5. Organization Structure: Divisions & Members
// ==========================================
export const divisions = mysqlTable("divisions", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 150 }).notNull().unique(),
  category: varchar("category", { length: 100 }).notNull().default("Pengurus Harian"),
  description: text("description"),
  coverImageUrl: varchar("cover_image_url", { length: 500 }),
  coverImagePublicId: varchar("cover_image_public_id", { length: 255 }),
  order: int("order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export const memberStructures = mysqlTable("member_structures", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  divisionId: bigint("division_id", { mode: "number", unsigned: true }).references(
    () => divisions.id,
    { onDelete: "set null" }
  ),
  name: varchar("name", { length: 255 }).notNull(),
  position: varchar("position", { length: 255 }).notNull(),
  imageUrl: varchar("image_url", { length: 500 }),
  imagePublicId: varchar("image_public_id", { length: 255 }),
  order: int("order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

// ==========================================
// 6. CMS: Galleries & Showcases
// ==========================================
export const galleries = mysqlTable("galleries", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description"),
  eventDate: date("event_date"),
  location: varchar("location", { length: 255 }),
  imageUrl: varchar("image_url", { length: 500 }).notNull(),
  imagePublicId: varchar("image_public_id", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export const galleryPhotos = mysqlTable("gallery_photos", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  galleryId: bigint("gallery_id", { mode: "number", unsigned: true })
    .notNull()
    .references(() => galleries.id, { onDelete: "cascade" }),
  imageUrl: varchar("image_url", { length: 500 }).notNull(),
  imagePublicId: varchar("image_public_id", { length: 255 }),
  caption: varchar("caption", { length: 255 }),
  order: int("order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

export const showcases = mysqlTable("showcases", {
  id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  embedType: mysqlEnum("embed_type", ["youtube", "instagram"]).notNull(),
  embedUrl: varchar("embed_url", { length: 500 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
});

// ==========================================
// Drizzle Relations
// ==========================================
export const usersRelations = relations(users, ({ many, one }) => ({
  borrowings: many(borrowings, { relationName: "borrower" }),
  studioBookings: many(studioBookings, { relationName: "booker" }),
  roleModel: one(roles, {
    fields: [users.role],
    references: [roles.slug],
  }),
}));

export const rolesRelations = relations(roles, ({ many }) => ({
  rolePermissions: many(rolePermissions),
  users: many(users),
}));

export const permissionsRelations = relations(permissions, ({ many }) => ({
  rolePermissions: many(rolePermissions),
}));

export const rolePermissionsRelations = relations(rolePermissions, ({ one }) => ({
  role: one(roles, {
    fields: [rolePermissions.roleId],
    references: [roles.id],
  }),
  permission: one(permissions, {
    fields: [rolePermissions.permissionId],
    references: [permissions.id],
  }),
}));

export const instrumentsRelations = relations(instruments, ({ many }) => ({
  borrowings: many(borrowings),
}));

export const borrowingsRelations = relations(borrowings, ({ one }) => ({
  user: one(users, {
    fields: [borrowings.userId],
    references: [users.id],
    relationName: "borrower",
  }),
  approver: one(users, {
    fields: [borrowings.approvedBy],
    references: [users.id],
    relationName: "borrowingApprover",
  }),
  instrument: one(instruments, {
    fields: [borrowings.instrumentId],
    references: [instruments.id],
  }),
}));

export const studioBookingsRelations = relations(studioBookings, ({ one }) => ({
  user: one(users, {
    fields: [studioBookings.userId],
    references: [users.id],
    relationName: "booker",
  }),
  approver: one(users, {
    fields: [studioBookings.approvedBy],
    references: [users.id],
    relationName: "bookingApprover",
  }),
}));

export const divisionsRelations = relations(divisions, ({ many }) => ({
  members: many(memberStructures),
}));

export const memberStructuresRelations = relations(memberStructures, ({ one }) => ({
  division: one(divisions, {
    fields: [memberStructures.divisionId],
    references: [divisions.id],
  }),
}));

export const galleriesRelations = relations(galleries, ({ many }) => ({
  photos: many(galleryPhotos),
}));

export const galleryPhotosRelations = relations(galleryPhotos, ({ one }) => ({
  gallery: one(galleries, {
    fields: [galleryPhotos.galleryId],
    references: [galleries.id],
  }),
}));
