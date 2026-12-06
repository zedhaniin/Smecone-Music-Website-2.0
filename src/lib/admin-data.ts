import { asc, count, desc, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import {
  borrowings,
  divisions,
  galleries,
  galleryPhotos,
  instruments,
  memberStructures,
  permissions,
  rolePermissions,
  roles,
  showcases,
  studioBookings,
  users,
} from "@/db/schema";

export async function getAdminDashboardStats() {
  const [
    [totalUsersRow],
    [pendingUsersRow],
    [totalInstrumentsRow],
    [availableInstrumentsRow],
    [pendingBorrowingsRow],
    [approvedBorrowingsRow],
    [pendingBookingsRow],
    [approvedBookingsRow],
    [totalGalleriesRow],
    [totalShowcasesRow],
    [totalMembersRow],
    recentBorrowings,
    recentBookings,
  ] = await Promise.all([
    db.select({ total: count() }).from(users),
    db
      .select({ total: count() })
      .from(users)
      .where(eq(users.isApproved, false)),
    db.select({ total: count() }).from(instruments),
    db
      .select({ total: count() })
      .from(instruments)
      .where(eq(instruments.isAvailable, true)),
    db
      .select({ total: count() })
      .from(borrowings)
      .where(eq(borrowings.status, "pending")),
    db
      .select({ total: count() })
      .from(borrowings)
      .where(eq(borrowings.status, "approved")),
    db
      .select({ total: count() })
      .from(studioBookings)
      .where(eq(studioBookings.status, "pending")),
    db
      .select({ total: count() })
      .from(studioBookings)
      .where(eq(studioBookings.status, "approved")),
    db.select({ total: count() }).from(galleries),
    db.select({ total: count() }).from(showcases),
    db.select({ total: count() }).from(memberStructures),
    db
      .select({
        id: borrowings.id,
        status: borrowings.status,
        startDate: borrowings.startDate,
        endDate: borrowings.endDate,
        userName: users.name,
        instrumentName: instruments.name,
      })
      .from(borrowings)
      .innerJoin(users, eq(borrowings.userId, users.id))
      .innerJoin(instruments, eq(borrowings.instrumentId, instruments.id))
      .orderBy(desc(borrowings.createdAt))
      .limit(5),
    db
      .select({
        id: studioBookings.id,
        status: studioBookings.status,
        purpose: studioBookings.purpose,
        startTime: studioBookings.startTime,
        endTime: studioBookings.endTime,
        userName: users.name,
      })
      .from(studioBookings)
      .innerJoin(users, eq(studioBookings.userId, users.id))
      .orderBy(desc(studioBookings.createdAt))
      .limit(5),
  ]);

  return {
    totalUsers: Number(totalUsersRow?.total ?? 0),
    pendingUsers: Number(pendingUsersRow?.total ?? 0),
    totalInstruments: Number(totalInstrumentsRow?.total ?? 0),
    availableInstruments: Number(availableInstrumentsRow?.total ?? 0),
    pendingBorrowings: Number(pendingBorrowingsRow?.total ?? 0),
    approvedBorrowings: Number(approvedBorrowingsRow?.total ?? 0),
    pendingBookings: Number(pendingBookingsRow?.total ?? 0),
    approvedBookings: Number(approvedBookingsRow?.total ?? 0),
    totalGalleries: Number(totalGalleriesRow?.total ?? 0),
    totalShowcases: Number(totalShowcasesRow?.total ?? 0),
    totalMembers: Number(totalMembersRow?.total ?? 0),
    recentBorrowings,
    recentBookings,
  };
}

export async function getAdminBorrowings() {
  return db
    .select({
      id: borrowings.id,
      status: borrowings.status,
      startDate: borrowings.startDate,
      endDate: borrowings.endDate,
      returnedAt: borrowings.returnedAt,
      permissionLetterUrl: borrowings.permissionLetterUrl,
      notes: borrowings.notes,
      createdAt: borrowings.createdAt,
      userName: users.name,
      userEmail: users.email,
      userClass: users.className,
      userPhone: users.phone,
      instrumentName: instruments.name,
      instrumentId: instruments.id,
    })
    .from(borrowings)
    .innerJoin(users, eq(borrowings.userId, users.id))
    .innerJoin(instruments, eq(borrowings.instrumentId, instruments.id))
    .orderBy(desc(borrowings.createdAt));
}

export async function getAdminBookings() {
  return db
    .select({
      id: studioBookings.id,
      status: studioBookings.status,
      startTime: studioBookings.startTime,
      endTime: studioBookings.endTime,
      purpose: studioBookings.purpose,
      permissionLetterUrl: studioBookings.permissionLetterUrl,
      createdAt: studioBookings.createdAt,
      userName: users.name,
      userEmail: users.email,
      userClass: users.className,
      userPhone: users.phone,
    })
    .from(studioBookings)
    .innerJoin(users, eq(studioBookings.userId, users.id))
    .orderBy(desc(studioBookings.createdAt));
}

export async function getAdminUsersWithCounts() {
  const [userRows, borrowingCounts, bookingCounts, roleRows] = await Promise.all([
    db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        phone: users.phone,
        className: users.className,
        instrumentDivision: users.instrumentDivision,
        managementDivision: users.managementDivision,
        role: users.role,
        isApproved: users.isApproved,
        emailVerifiedAt: users.emailVerifiedAt,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt)),
    db
      .select({ userId: borrowings.userId, total: count() })
      .from(borrowings)
      .groupBy(borrowings.userId),
    db
      .select({ userId: studioBookings.userId, total: count() })
      .from(studioBookings)
      .groupBy(studioBookings.userId),
    db.select().from(roles).orderBy(asc(roles.id)),
  ]);

  const bCountMap = new Map(
    borrowingCounts.map((b) => [b.userId, Number(b.total)])
  );
  const sCountMap = new Map(
    bookingCounts.map((s) => [s.userId, Number(s.total)])
  );

  return {
    users: userRows.map((u) => ({
      ...u,
      borrowingsCount: bCountMap.get(u.id) ?? 0,
      bookingsCount: sCountMap.get(u.id) ?? 0,
    })),
    roles: roleRows,
  };
}

export async function getRbacMatrixData() {
  const [roleRows, permissionRows, rolePermRows] = await Promise.all([
    db
      .select()
      .from(roles)
      .where(ne(roles.slug, "user"))
      .orderBy(asc(roles.id)),
    db.select().from(permissions).orderBy(asc(permissions.id)),
    db.select().from(rolePermissions),
  ]);

  return {
    roles: roleRows,
    permissions: permissionRows,
    rolePermissions: rolePermRows,
  };
}

export async function getAdminGalleries() {
  return db
    .select({
      id: galleries.id,
      title: galleries.title,
      slug: galleries.slug,
      description: galleries.description,
      eventDate: galleries.eventDate,
      location: galleries.location,
      imageUrl: galleries.imageUrl,
      imagePublicId: galleries.imagePublicId,
      createdAt: galleries.createdAt,
      photosCount: count(galleryPhotos.id),
    })
    .from(galleries)
    .leftJoin(galleryPhotos, eq(galleries.id, galleryPhotos.galleryId))
    .groupBy(galleries.id)
    .orderBy(desc(galleries.createdAt));
}

export async function getAdminGalleryById(id: number) {
  const [gallery] = await db
    .select()
    .from(galleries)
    .where(eq(galleries.id, id))
    .limit(1);

  if (!gallery) return null;

  const photos = await db
    .select()
    .from(galleryPhotos)
    .where(eq(galleryPhotos.galleryId, gallery.id))
    .orderBy(asc(galleryPhotos.order), asc(galleryPhotos.id));

  return { gallery, photos };
}

export async function getAdminMembersAndDivisions() {
  const [divisionRows, memberRows] = await Promise.all([
    db
      .select({
        id: divisions.id,
        name: divisions.name,
        slug: divisions.slug,
        category: divisions.category,
        description: divisions.description,
        coverImageUrl: divisions.coverImageUrl,
        order: divisions.order,
        membersCount: count(memberStructures.id),
      })
      .from(divisions)
      .leftJoin(memberStructures, eq(divisions.id, memberStructures.divisionId))
      .groupBy(divisions.id)
      .orderBy(asc(divisions.order), asc(divisions.id)),
    db
      .select({
        id: memberStructures.id,
        divisionId: memberStructures.divisionId,
        name: memberStructures.name,
        position: memberStructures.position,
        imageUrl: memberStructures.imageUrl,
        imagePublicId: memberStructures.imagePublicId,
        order: memberStructures.order,
        divisionName: divisions.name,
      })
      .from(memberStructures)
      .leftJoin(divisions, eq(memberStructures.divisionId, divisions.id))
      .orderBy(asc(memberStructures.order), asc(memberStructures.id)),
  ]);

  return { divisions: divisionRows, members: memberRows };
}
