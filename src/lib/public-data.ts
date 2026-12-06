import { and, asc, count, desc, eq, gte, lte, ne } from "drizzle-orm";
import { db } from "@/db";
import {
  divisions,
  galleries,
  galleryPhotos,
  instruments,
  memberStructures,
  showcases,
  studioBookings,
  users,
} from "@/db/schema";

export async function getLiveStudioStatus() {
  const now = new Date();
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(now);
  endOfDay.setHours(23, 59, 59, 999);

  const [activeNow] = await db
    .select({
      id: studioBookings.id,
      purpose: studioBookings.purpose,
      startTime: studioBookings.startTime,
      endTime: studioBookings.endTime,
      userName: users.name,
    })
    .from(studioBookings)
    .innerJoin(users, eq(studioBookings.userId, users.id))
    .where(
      and(
        eq(studioBookings.status, "approved"),
        lte(studioBookings.startTime, now),
        gte(studioBookings.endTime, now)
      )
    )
    .limit(1);

  const todayBookings = await db
    .select({
      id: studioBookings.id,
      purpose: studioBookings.purpose,
      startTime: studioBookings.startTime,
      endTime: studioBookings.endTime,
    })
    .from(studioBookings)
    .where(
      and(
        eq(studioBookings.status, "approved"),
        gte(studioBookings.endTime, startOfDay),
        lte(studioBookings.startTime, endOfDay)
      )
    )
    .orderBy(asc(studioBookings.startTime));

  return {
    isOccupiedNow: Boolean(activeNow),
    activeSession: activeNow ?? null,
    todayCount: todayBookings.length,
    nextSession:
      todayBookings.find((b) => new Date(b.startTime) > now) ?? null,
  };
}

export async function getLandingData() {
  const [
    galleryRows,
    showcaseRows,
    memberRows,
    divisionRows,
    instrumentCountRow,
    studioStatus,
  ] = await Promise.all([
    db.select().from(galleries).orderBy(desc(galleries.createdAt)).limit(10),
    db.select().from(showcases).orderBy(desc(showcases.createdAt)).limit(6),
    db
      .select()
      .from(memberStructures)
      .orderBy(asc(memberStructures.order), asc(memberStructures.id)),
    db
      .select()
      .from(divisions)
      .orderBy(asc(divisions.order), asc(divisions.id)),
    db.select({ total: count() }).from(instruments),
    getLiveStudioStatus(),
  ]);

  return {
    galleries: galleryRows,
    showcases: showcaseRows,
    members: memberRows,
    divisions: divisionRows,
    stats: {
      totalDivisions: divisionRows.length,
      totalMembers: memberRows.length,
      totalGalleries: galleryRows.length,
      totalInstruments: instrumentCountRow[0]?.total ?? 0,
    },
    studioStatus,
  };
}

export async function getAllGalleriesWithCounts() {
  const rows = await db
    .select({
      id: galleries.id,
      title: galleries.title,
      slug: galleries.slug,
      description: galleries.description,
      eventDate: galleries.eventDate,
      location: galleries.location,
      imageUrl: galleries.imageUrl,
      createdAt: galleries.createdAt,
      photosCount: count(galleryPhotos.id),
    })
    .from(galleries)
    .leftJoin(galleryPhotos, eq(galleries.id, galleryPhotos.galleryId))
    .groupBy(galleries.id)
    .orderBy(desc(galleries.eventDate), desc(galleries.createdAt));

  return rows;
}

export async function getGalleryBySlug(slug: string) {
  const [gallery] = await db
    .select()
    .from(galleries)
    .where(eq(galleries.slug, slug))
    .limit(1);

  if (!gallery) return null;

  const [photos, otherGalleries] = await Promise.all([
    db
      .select()
      .from(galleryPhotos)
      .where(eq(galleryPhotos.galleryId, gallery.id))
      .orderBy(asc(galleryPhotos.order), asc(galleryPhotos.id)),
    db
      .select({
        id: galleries.id,
        title: galleries.title,
        slug: galleries.slug,
        description: galleries.description,
        eventDate: galleries.eventDate,
        location: galleries.location,
        imageUrl: galleries.imageUrl,
        photosCount: count(galleryPhotos.id),
      })
      .from(galleries)
      .leftJoin(galleryPhotos, eq(galleries.id, galleryPhotos.galleryId))
      .where(ne(galleries.id, gallery.id))
      .groupBy(galleries.id)
      .orderBy(desc(galleries.createdAt))
      .limit(3),
  ]);

  return { gallery, photos, otherGalleries };
}

export async function getAllShowcases() {
  return db.select().from(showcases).orderBy(desc(showcases.createdAt));
}

export async function getAllDivisionsWithMembers() {
  const [divisionRows, memberRows] = await Promise.all([
    db
      .select()
      .from(divisions)
      .orderBy(asc(divisions.order), asc(divisions.id)),
    db
      .select()
      .from(memberStructures)
      .orderBy(asc(memberStructures.order), asc(memberStructures.id)),
  ]);

  const membersByDivision = new Map<number, typeof memberRows>();
  for (const m of memberRows) {
    if (m.divisionId !== null) {
      const list = membersByDivision.get(m.divisionId) ?? [];
      list.push(m);
      membersByDivision.set(m.divisionId, list);
    }
  }

  return divisionRows.map((div) => ({
    ...div,
    members: membersByDivision.get(div.id) ?? [],
  }));
}

export async function getDivisionBySlug(slug: string) {
  const [division] = await db
    .select()
    .from(divisions)
    .where(eq(divisions.slug, slug))
    .limit(1);

  if (!division) return null;

  const members = await db
    .select()
    .from(memberStructures)
    .where(eq(memberStructures.divisionId, division.id))
    .orderBy(asc(memberStructures.order), asc(memberStructures.id));

  return { division, members };
}
