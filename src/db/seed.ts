import { loadLocalEnv } from "./env";
loadLocalEnv();

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { count, eq } from "drizzle-orm";
import { db, pool } from "./index";
import {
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
} from "./schema";

type MediaEntry = { url: string; publicId: string };
type Manifest = Record<string, MediaEntry>;

function loadManifest(): Manifest {
  const manifestPath = path.join(process.cwd(), "src/db/media-manifest.json");
  if (!existsSync(manifestPath)) return {};
  try {
    return JSON.parse(readFileSync(manifestPath, "utf8")) as Manifest;
  } catch {
    return {};
  }
}

function getMedia(manifest: Manifest, legacyPath: string): MediaEntry {
  const entry = manifest[legacyPath];
  if (entry) return entry;
  return {
    url: `/storage/${legacyPath}`,
    publicId: "",
  };
}

async function seedRolesAndPermissions() {
  const rolesData = [
    {
      name: "Ketua",
      slug: "ketua",
      group: "Pengurus Inti",
      badgeColor: "amber",
      description:
        "Ketua Umum Smecone Music. Memiliki hak akses penuh ke seluruh fitur dan pengaturan hak akses role.",
    },
    {
      name: "Wakil Ketua",
      slug: "wakil",
      group: "Pengurus Inti",
      badgeColor: "amber",
      description:
        "Wakil Ketua Smecone Music. Memiliki hak akses penuh ke seluruh fitur dan pengaturan hak akses role.",
    },
    {
      name: "Sekretaris",
      slug: "sekretaris",
      group: "Pengurus Inti",
      badgeColor: "indigo",
      description:
        "Pengurus Inti. Dapat mengelola akun user, struktur kepengurusan, dan persetujuan peminjaman/booking.",
    },
    {
      name: "Bendahara",
      slug: "bendahara",
      group: "Pengurus Inti",
      badgeColor: "indigo",
      description:
        "Pengurus Inti. Dapat mengelola akun user, struktur kepengurusan, dan persetujuan peminjaman/booking.",
    },
    {
      name: "Pengurus (Perkap)",
      slug: "pengurus_perkap",
      group: "Pengurus Divisi",
      badgeColor: "blue",
      description:
        "Divisi Perlengkapan. Dapat menambah/mengedit inventaris alat musik & menyetujui peminjaman alat serta booking studio.",
    },
    {
      name: "Pengurus (PDD)",
      slug: "pengurus_pdd",
      group: "Pengurus Divisi",
      badgeColor: "purple",
      description:
        "Divisi Publikasi, Desain & Dokumentasi. Dapat mengelola kepengurusan, galeri foto, dan showcase prestasi.",
    },
    {
      name: "Pengurus (Alat Musik)",
      slug: "pengurus_alat_musik",
      group: "Pengurus Divisi",
      badgeColor: "emerald",
      description:
        "Divisi Alat Musik. Dapat mengelola dan memelihara data inventaris alat musik.",
    },
    {
      name: "Pengurus (Divisi Lain)",
      slug: "pengurus",
      group: "Pengurus Divisi",
      badgeColor: "slate",
      description:
        "Pengurus Divisi Lainnya (Humas, Vocal, Kegiatan, Wirausaha). Memiliki akses melihat seluruh data di panel admin (View-Only).",
    },
    {
      name: "Anggota (User)",
      slug: "user",
      group: "Anggota",
      badgeColor: "slate",
      description:
        "Anggota Biasa Smecone Music. Mengakses panel anggota untuk peminjaman alat dan booking studio.",
    },
  ];

  for (const r of rolesData) {
    await db
      .insert(roles)
      .values(r)
      .onDuplicateKeyUpdate({
        set: {
          name: r.name,
          group: r.group,
          badgeColor: r.badgeColor,
          description: r.description,
        },
      });
  }

  const permissionsData = [
    { name: "view_users", label: "Lihat Daftar User", group: "Akun User", description: "Melihat daftar pengguna terdaftar" },
    { name: "approve_users", label: "Setujui / Nonaktifkan User", group: "Akun User", description: "Menyetujui pendaftaran atau menonaktifkan akun" },
    { name: "edit_users", label: "Ubah Role User", group: "Akun User", description: "Mengubah hak akses/role pengguna" },
    { name: "delete_users", label: "Hapus User", group: "Akun User", description: "Menghapus akun pengguna dari sistem" },

    { name: "view_members", label: "Lihat Struktur Pengurus", group: "Kepengurusan", description: "Melihat bagan dan daftar anggota pengurus" },
    { name: "create_members", label: "Tambah Anggota Pengurus", group: "Kepengurusan", description: "Menambahkan data anggota pengurus baru" },
    { name: "edit_members", label: "Edit Anggota & Divisi", group: "Kepengurusan", description: "Mengubah foto, deskripsi divisi, dan data pengurus" },
    { name: "delete_members", label: "Hapus Anggota Pengurus", group: "Kepengurusan", description: "Menghapus anggota dari struktur kepengurusan" },

    { name: "view_instruments", label: "Lihat Inventaris Alat", group: "Inventaris Alat", description: "Melihat katalog dan daftar inventaris alat musik" },
    { name: "create_instruments", label: "Tambah Alat Musik", group: "Inventaris Alat", description: "Menambahkan alat musik baru ke inventaris" },
    { name: "edit_instruments", label: "Edit Alat Musik", group: "Inventaris Alat", description: "Mengubah info, jumlah, atau foto alat musik" },
    { name: "delete_instruments", label: "Hapus Alat Musik", group: "Inventaris Alat", description: "Menghapus alat musik dari inventaris" },

    { name: "view_borrowings", label: "Lihat Peminjaman Alat", group: "Peminjaman Alat", description: "Melihat daftar permohonan peminjaman alat" },
    { name: "approve_borrowings", label: "Approval Peminjaman Alat", group: "Peminjaman Alat", description: "Menyetujui, menolak, atau menandai alat telah dikembalikan" },

    { name: "view_bookings", label: "Lihat Booking Studio", group: "Booking Studio", description: "Melihat jadwal dan pengajuan booking studio STM" },
    { name: "approve_bookings", label: "Approval Booking Studio", group: "Booking Studio", description: "Menyetujui atau menolak permohonan booking studio" },

    { name: "view_galleries", label: "Lihat Galeri Foto", group: "Galeri Foto", description: "Melihat album dan foto dokumentasi kegiatan" },
    { name: "create_galleries", label: "Tambah Album Galeri", group: "Galeri Foto", description: "Membuat event galeri baru & upload foto" },
    { name: "edit_galleries", label: "Edit Album & Foto Galeri", group: "Galeri Foto", description: "Mengubah informasi galeri dan menambah/menghapus foto" },
    { name: "delete_galleries", label: "Hapus Album Galeri", group: "Galeri Foto", description: "Menghapus album kegiatan galeri" },

    { name: "view_showcases", label: "Lihat Showcase Prestasi", group: "Showcase Prestasi", description: "Melihat daftar prestasi dan penghargaan" },
    { name: "create_showcases", label: "Tambah Prestasi", group: "Showcase Prestasi", description: "Menambahkan portofolio atau prestasi baru" },
    { name: "delete_showcases", label: "Hapus Prestasi", group: "Showcase Prestasi", description: "Menghapus data prestasi" },

    { name: "manage_roles", label: "Kelola Hak Akses Role", group: "Manajemen Role", description: "Mengatur dan mengubah hak akses setiap role pengurus" },
  ];

  for (const p of permissionsData) {
    await db
      .insert(permissions)
      .values(p)
      .onDuplicateKeyUpdate({
        set: {
          label: p.label,
          group: p.group,
          description: p.description,
        },
      });
  }

  const allRoles = await db.select().from(roles);
  const allPermissions = await db.select().from(permissions);

  const roleMap = new Map(allRoles.map((r) => [r.slug, r.id]));
  const permMap = new Map(allPermissions.map((p) => [p.name, p.id]));

  const allViews = [
    "view_users",
    "view_members",
    "view_instruments",
    "view_borrowings",
    "view_bookings",
    "view_galleries",
    "view_showcases",
  ];

  const roleMatrix: Record<string, string[]> = {
    ketua: allPermissions.map((p) => p.name),
    wakil: allPermissions.map((p) => p.name),
    sekretaris: [
      ...allViews,
      "approve_users",
      "edit_users",
      "create_members",
      "edit_members",
      "delete_members",
      "approve_borrowings",
      "approve_bookings",
    ],
    bendahara: [
      ...allViews,
      "approve_users",
      "edit_users",
      "create_members",
      "edit_members",
      "delete_members",
      "approve_borrowings",
      "approve_bookings",
    ],
    pengurus_perkap: [
      ...allViews,
      "create_instruments",
      "edit_instruments",
      "delete_instruments",
      "approve_borrowings",
      "approve_bookings",
    ],
    pengurus_pdd: [
      ...allViews,
      "create_members",
      "edit_members",
      "delete_members",
      "create_galleries",
      "edit_galleries",
      "delete_galleries",
      "create_showcases",
      "delete_showcases",
    ],
    pengurus_alat_musik: [
      ...allViews,
      "create_instruments",
      "edit_instruments",
      "delete_instruments",
    ],
    pengurus: [...allViews],
    user: [],
  };

  for (const [roleSlug, permNames] of Object.entries(roleMatrix)) {
    const roleId = roleMap.get(roleSlug);
    if (!roleId) continue;

    await db.delete(rolePermissions).where(eq(rolePermissions.roleId, roleId));

    const rows = permNames
      .map((name) => permMap.get(name))
      .filter((id): id is number => typeof id === "number")
      .map((permissionId) => ({ roleId, permissionId }));

    if (rows.length > 0) {
      await db.insert(rolePermissions).values(rows);
    }
  }

  console.log("Seeded 9 roles and 24 permissions.");
}

async function seedPortfolioDemo(manifest: Manifest) {
  const hashedPassword = await bcrypt.hash("password", 10);
  const now = new Date();

  // 1. Demo Users
  const demoUsers = [
    {
      name: "Ketua Smecone Music (Demo)",
      email: "admin@smecone.music",
      phone: "081200000001",
      className: "XII PPLG 1",
      instrumentDivision: "Divisi Alat Musik",
      managementDivision: "Pengurus Inti",
      role: "ketua",
      isApproved: true,
      emailVerifiedAt: now,
      password: hashedPassword,
    },
    {
      name: "Wakil Ketua (Demo)",
      email: "wakil@smecone.music",
      phone: "081200000005",
      className: "XII PPLG 2",
      instrumentDivision: "Divisi Alat Musik",
      managementDivision: "Pengurus Inti",
      role: "wakil",
      isApproved: true,
      emailVerifiedAt: now,
      password: hashedPassword,
    },
    {
      name: "Sekretaris (Demo)",
      email: "sekretaris@smecone.music",
      phone: "081200000002",
      className: "XI AKL 2",
      instrumentDivision: "Divisi Vokal",
      managementDivision: "Pengurus Inti",
      role: "sekretaris",
      isApproved: true,
      emailVerifiedAt: now,
      password: hashedPassword,
    },
    {
      name: "Bendahara (Demo)",
      email: "bendahara@smecone.music",
      phone: "081200000006",
      className: "XI AKL 1",
      instrumentDivision: "Divisi Vokal",
      managementDivision: "Pengurus Inti",
      role: "bendahara",
      isApproved: true,
      emailVerifiedAt: now,
      password: hashedPassword,
    },
    {
      name: "Pengurus Perkap (Demo)",
      email: "perkap@smecone.music",
      phone: "081200000003",
      className: "XI PPLG 2",
      instrumentDivision: "Divisi Alat Musik",
      managementDivision: "Divisi Perkap",
      role: "pengurus_perkap",
      isApproved: true,
      emailVerifiedAt: now,
      password: hashedPassword,
    },
    {
      name: "Anggota Music (Demo)",
      email: "user@smecone.music",
      phone: "081200000004",
      className: "X PPLG 2",
      instrumentDivision: "Divisi Alat Musik",
      managementDivision: null,
      role: "user",
      isApproved: true,
      emailVerifiedAt: now,
      password: hashedPassword,
    },
  ];

  for (const u of demoUsers) {
    await db
      .insert(users)
      .values(u)
      .onDuplicateKeyUpdate({
        set: {
          name: u.name,
          phone: u.phone,
          className: u.className,
          instrumentDivision: u.instrumentDivision,
          managementDivision: u.managementDivision,
          role: u.role,
          isApproved: u.isApproved,
        },
      });
  }

  const [demoUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, "user@smecone.music"))
    .limit(1);

  // 2. Divisions
  const divisionsData = [
    {
      name: "Pengurus Inti",
      slug: "pengurus-inti",
      category: "Pimpinan & Pengurus Inti",
      description:
        "Pemegang amanah tertinggi dalam pengambilan kebijakan strategis dan penentu arah gerak organisasi Smecone Music.",
      legacyPath: "divisions/r3i5Phb3gj83lBGGbS6E7TNU7g0ha2uq8qnR1ZAE.jpg",
      order: 1,
    },
    {
      name: "Divisi Humas",
      slug: "humas",
      category: "Pengurus Harian",
      description:
        "Menjalin komunikasi, membangun relasi publik, serta menjaga citra positif organisasi Smecone Music.",
      legacyPath: "divisions/rhNi5iQsKsG3FtX1tLeIgryP28oVc0hq449y35VU.jpg",
      order: 2,
    },
    {
      name: "Divisi Alat Musik",
      slug: "alat-musik",
      category: "Pengurus Harian",
      description:
        "Mengelola forum alat musik, pemeliharaan, dan optimalisasi seluruh peralatan serta fasilitas musik.",
      legacyPath: "divisions/3jCoGH3uq2623ZprHUzXtVn4CCj8mv4bmOFzO2sA.jpg",
      order: 3,
    },
    {
      name: "Divisi Vocal",
      slug: "vocal",
      category: "Pengurus Harian",
      description:
        "Mengembangkan bakat vokal, tata aransemen nada, dan keharmonisan paduan suara.",
      legacyPath: "divisions/ZsImy3tKHjVzh9T4SMryDFfnm1KqxC3IGYnFFYGy.jpg",
      order: 4,
    },
    {
      name: "Divisi Kegiatan",
      slug: "kegiatan",
      category: "Pengurus Harian",
      description:
        "Merencanakan dan mengeksekusi berbagai program kerja, event, serta pertunjukan.",
      legacyPath: "divisions/womug3IAGYYzFayaaMzwVUNBnP9JnyHUJx853qEd.jpg",
      order: 5,
    },
    {
      name: "Divisi PDD",
      slug: "pdd",
      category: "Pengurus Harian",
      description:
        "Publikasi, Dekorasi, & Dokumentasi. Mengabadikan setiap momen dan merancang ide visual.",
      legacyPath: "divisions/nWFhJIQR4I6uNOQIDsPyn9rg613MmCaCeWRKRUBC.jpg",
      order: 6,
    },
    {
      name: "Divisi Perkap",
      slug: "perkap",
      category: "Pengurus Harian",
      description:
        "Menyiapkan perlengkapan teknis, logistik, dan manajemen inventaris.",
      legacyPath: "divisions/ZBwl1yT5tT33ZBXwquA9fY1oywagwYtQazBpxHOa.jpg",
      order: 7,
    },
    {
      name: "Divisi Wirausaha",
      slug: "wirausaha",
      category: "Pengurus Harian",
      description:
        "Mengelola usaha kreatif organisasi dan ketersediaan dana mandiri operasional.",
      legacyPath: "divisions/Deau1WHAarZ88rodtTOW4RI0KEJqZLkbyOHRD3nU.jpg",
      order: 8,
    },
  ];

  for (const div of divisionsData) {
    const media = getMedia(manifest, div.legacyPath);
    await db
      .insert(divisions)
      .values({
        name: div.name,
        slug: div.slug,
        category: div.category,
        description: div.description,
        coverImageUrl: media.url,
        coverImagePublicId: media.publicId || null,
        order: div.order,
      })
      .onDuplicateKeyUpdate({
        set: {
          name: div.name,
          category: div.category,
          description: div.description,
          coverImageUrl: media.url,
          coverImagePublicId: media.publicId || null,
          order: div.order,
        },
      });
  }

  const allDivisions = await db.select().from(divisions);
  const divisionMap = new Map(allDivisions.map((d) => [d.slug, d.id]));

  // 3. Member Structures (seed only if empty)
  const [{ total: memberCount }] = await db
    .select({ total: count() })
    .from(memberStructures);

  if (memberCount === 0) {
    const membersData = [
      { division: "pengurus-inti", name: "Sheren Olivia Kembaren", position: "Ketua", legacyPath: "members/IdcqJWCGYtFGb2S6Nhy9OTRcdV2kKejlATDPLAib.jpg", order: 10 },
      { division: "pengurus-inti", name: "Zed Haniin Waafi El Haq", position: "Wakil", legacyPath: "members/mnoY5aTq9yyty2NwcoUiJja1BSlJC6lRA4MiEWNJ.jpg", order: 20 },
      { division: "pengurus-inti", name: "Ayudia Mutiara Ramadhani", position: "Sekretaris 1", legacyPath: "members/JS1QZdBLfocOhoop4yPhGHzvsX1aqnd6CDZtfRVn.jpg", order: 30 },
      { division: "pengurus-inti", name: "Najwa Azizah", position: "Sekretaris 2", legacyPath: "members/WtUV7yxXYnC12xUygBKzWILxUoNyZAtxLVrvBVti.jpg", order: 31 },
      { division: "pengurus-inti", name: "Gandes Ayu Putri Irawan", position: "Bendahara 1", legacyPath: "members/ySZoIkuU71MRQgPEUnODk5AZxrrpcTjC9s2hkU9U.jpg", order: 40 },
      { division: "pengurus-inti", name: "Imanuella Gizel Meily Tjoa", position: "Bendahara 2", legacyPath: "members/An3ESmayWZoIjyNvF2uDsMaf7mgo38XnqcEIZW30.jpg", order: 41 },
      { division: "humas", name: "Chelsa Aleya Namira", position: "Humas (Koordinator)", legacyPath: "members/8GSdXnUoJ6kdiy8scbO5xIWYTrp0VD4UHSEgX73C.jpg", order: 50 },
      { division: "humas", name: "Sabilla Kinan Winata", position: "Anggota Humas", legacyPath: "members/pmwHXATVz7EoFSWVoBWcX0QVLdEmQJx992ekpCjo.jpg", order: 51 },
      { division: "humas", name: "Winanti Sekarwanda", position: "Anggota Humas", legacyPath: "members/1Wv5X8PpMwYwNLQZYhhMWDID4WLsiwlbvRm9lemb.jpg", order: 51 },
      { division: "alat-musik", name: "Hilmi Althaf Rahil Fadlillah", position: "Alat Musik (Koordinator)", legacyPath: "members/qH07Lh4spEWnW93alPALn6jx4mIkQCz5BUFhJogE.jpg", order: 60 },
      { division: "alat-musik", name: "Fahri Azzam Mandriva", position: "Anggota Alat Musik", legacyPath: "members/QDPtQja9rew3QiGcOUZZE9UzpM6qkuz5S4pT6UG4.jpg", order: 61 },
      { division: "alat-musik", name: "Galang Ma'ruf Sherinian", position: "Anggota Alat Musik", legacyPath: "members/emUPZ92MgOYqumPKLMSL29YJ5Hol9k2wUT1CSqfW.jpg", order: 61 },
      { division: "vocal", name: "Aznah Zaskiah Keimaswari", position: "Vocal (Koordinator)", legacyPath: "members/ybq1jzK4KGIazFk0hKo8k4aqirVryTlTdqIlK9Uo.jpg", order: 70 },
      { division: "vocal", name: "Yusuf Hengki Fernando I.", position: "Anggota Vocal", legacyPath: "members/WtyWybQmgU1Y6FQpILl3NOMobbdOpa0Uh1UvGUuw.jpg", order: 71 },
      { division: "vocal", name: "Florisa Sabria Zahra", position: "Anggota Vocal", legacyPath: "members/fvLYDd3uIZWR0NBgztpbRYRRHg7N9hS8iKqUbFve.jpg", order: 71 },
      { division: "kegiatan", name: "Nadissa Syifa Ramadhani", position: "Kegiatan (Koordinator)", legacyPath: "members/e4x8njXsk9xd0U0p9TWDGiEdqrJTXnYeYrNUhIfp.jpg", order: 80 },
      { division: "kegiatan", name: "Aziz Syarif Putra Q.", position: "Anggota Kegiatan", legacyPath: "members/HOv6j96B6UIg5qy4MXcYwkkhcCWJfAG6UPlXAOaQ.jpg", order: 81 },
      { division: "kegiatan", name: "Dara Zerlinda Krisa N.", position: "Anggota Kegiatan", legacyPath: "members/jmsUuH0Lolpql4Ig0UPL2GqNFTtJ42ACq7KyRObk.jpg", order: 81 },
      { division: "pdd", name: "Shelly Oktaviani", position: "PDD (Koordinator)", legacyPath: "members/ULl2f2cMAOuOWpalHiFqQHApKWliXgFtnaVuavQw.jpg", order: 90 },
      { division: "pdd", name: "Fidella Kalya Nanda", position: "Anggota PDD", legacyPath: "members/MPHmZUeseMiUZtoZVvFdfNwbvl3QU2qa4RInCQEZ.jpg", order: 91 },
      { division: "pdd", name: "Fadila Ristianingsih", position: "Anggota PDD", legacyPath: "members/M4Cu15xyfdxQkA70qSqa3O49cH4xVvmE24eiERjr.jpg", order: 91 },
      { division: "perkap", name: "Ahmad Syihabullail Fakhrullah", position: "Perkap (Koordinator)", legacyPath: "members/XkIZoKQ7Qgwu7cPBPTXOtvcWVgVLJhKxsvFZ1QME.jpg", order: 100 },
      { division: "perkap", name: "Inez Titis Anarizka", position: "Anggota Perkap", legacyPath: "members/zqDRPjJvzq5aGoAb0Te5eQVM8F7wC3fVd7lYhnWl.jpg", order: 101 },
      { division: "perkap", name: "Hosea Erdivn Nainggolan", position: "Anggota Perkap", legacyPath: "members/m71mbH6BXP8znfhq342yDNSNxeXC1Quxgz2etoU7.jpg", order: 101 },
      { division: "wirausaha", name: "Virzza Ditry Amarta", position: "Wirausaha (Koordinator)", legacyPath: "members/IkwCndZyjxjNdf0rQa4LFaUchWZyemzGVrTMDP4t.jpg", order: 110 },
      { division: "wirausaha", name: "Benita Aprilia Sugiarto", position: "Anggota Wirausaha", legacyPath: "members/frxlsj750NvWik4EzizeceMpdcGtmnEHnrZ5Oz5A.jpg", order: 111 },
      { division: "wirausaha", name: "Rafeifa Assyla Siti F.", position: "Anggota Wirausaha", legacyPath: "members/rm6feSbVQVrZwSxaAxlXzPOGDaOwtvCiYWu8DHMv.jpg", order: 111 },
    ];

    await db.insert(memberStructures).values(
      membersData.map((m) => {
        const media = getMedia(manifest, m.legacyPath);
        return {
          divisionId: divisionMap.get(m.division) ?? null,
          name: m.name,
          position: m.position,
          imageUrl: media.url,
          imagePublicId: media.publicId || null,
          order: m.order,
        };
      })
    );
  }

  // 4. Galleries & Photos
  const galleriesData = [
    {
      slug: "foto-kepengurusan-2025",
      title: "Foto Kepengurusan 2026",
      description:
        "Dokumentasi resmi seluruh pengurus dan anggota Smecone Music periode 2026/2027.",
      eventDate: new Date("2025-02-18T00:00:00.000Z"),
      location: "MARA Studio",
      legacyPath: "galleries/Zpw8LeJlrge6gEEJHzvOPQ0oaDSBTg2GX07izOYK.jpg",
      photos: [
        ["galleries/Zpw8LeJlrge6gEEJHzvOPQ0oaDSBTg2GX07izOYK.jpg", "Foto bersama seluruh kabinet pengurus 2025/2026", 1],
        ["galleries/lAor0oBFT6HVmki9peYrl0KpIl1ep11caxIL3ghv.jpg", null, 2],
        ["galleries/5WQS88fFXIShLK4AmxL8L4KOgrRjwdGBIFMvjtXJ.jpg", null, 3],
        ["galleries/5ewAUTbZBj6XkSLjFDyrenLNDHuRIJyhK06UaXiy.jpg", null, 4],
        ["galleries/oukTS9AJh2cxhrK2gNixNZQsQJkiAwxTtoqja8Te.jpg", null, 5],
        ["galleries/2pWnk9Yd6tGJF7vnkHeRqr7FwVdH6irQuO4e1ByB.jpg", null, 6],
        ["galleries/7MTqMjQGwtb7QbWNY4Lv4lLYqUe2hsd2QGkup2vT.jpg", null, 7],
        ["galleries/Xo94oiVMcc4a2TWmCv7RZTTalEiKcuFqDKg19lLB.jpg", null, 8],
        ["galleries/qVaSn9ukMtqJEevTPdINHqPtiD4xO9hu2Jidt8E8.jpg", null, 9],
        ["galleries/2DgF7GEfSVfkM8jgyjjcDizymqFr1FMDJNiAz5bs.jpg", null, 10],
        ["galleries/YoFtEGphdcxSNAyzrDiLRd4rVKp2laJzWKQ7qj9s.jpg", null, 11],
        ["galleries/aZPlfbjC4r29Kq927g2LgxDLpCp6iqMzcpeeOxNy.jpg", null, 12],
        ["galleries/1pPZmpsnEbtgNDD14QRaN16XxWqD57zpOSo8F5RU.jpg", null, 13],
        ["galleries/McsUOLFPLamjLa6eoKcx1K8bT9d5IqjqmV8MgBFO.jpg", null, 14],
        ["galleries/e1kCW22q9ZijQjK0ZUpihjg4ibjQD9Em76d0TS89.jpg", null, 15],
        ["galleries/BgmegGejbUwf3WVajWl8FLMGoupW09j91D4Y8CJ3.jpg", null, 16],
        ["galleries/3j92UNMx7j1zmdjLCt3mQWPZYeSBIqSrJ7ZTg5zc.jpg", null, 17],
        ["galleries/FZjpWVmtg0UdbX9yDWu0nalzkbvYZmDwR2M6Zfpj.jpg", null, 18],
        ["galleries/RuqTkaL6Jq1nnFS2zxuEajYuYy1Thpv6ueLChxHK.jpg", null, 19],
        ["galleries/K7ToV5wKIO72sRwqK4WpEO1uv0wRBJfq6HWaeRZE.jpg", null, 20],
        ["galleries/HNGvkUoImxIf6FBhUPb61gMoi9GAxVXesO6OOgCS.jpg", null, 21],
      ] as const,
    },
    {
      slug: "wariso-at-saf-2026",
      title: "Wariso at SAF 2026",
      description:
        "Penampilan terakhir The Wariso Band pada pagelaran pentas seni SAF di SMK Negeri 1 Purwokerto.",
      eventDate: new Date("2026-10-21T00:00:00.000Z"),
      location: "Lapangan Belakang SMK",
      legacyPath: "galleries/rMy2EcRtqE62DJb6dLAdftEJVjCW2efzro04vCCE.jpg",
      photos: [
        ["galleries/rMy2EcRtqE62DJb6dLAdftEJVjCW2efzro04vCCE.jpg", "Foto Utama", 1],
        ["galleries/T8GyicI8fCpkV5hVJfJ79QQtUc55OVbAl3nDodv6.jpg", null, 2],
        ["galleries/4hfVYzOiZG2Xyo2Ma0XKyIgV8WyAWYv5nHlXVDfQ.jpg", null, 3],
        ["galleries/IXAW0cJGTIg8mbSnX5EGule5fSkcbuPmXP5LHpop.jpg", null, 4],
      ] as const,
    },
    {
      slug: "buka-bersama-smecone-music-2026",
      title: "Buka Bersama Smecone Music 2026",
      description:
        "Acara penuh berkah dengan buka bersama dengan anggota, pengurus, serta alumni Smecone Music.",
      eventDate: new Date("2026-03-12T00:00:00.000Z"),
      location: "Kemangi Cafe & Resto",
      legacyPath: "galleries/kWgvv0iaYwVuCHW9qtDozhBd5kNbapvTnkzQW01C.jpg",
      photos: [
        ["galleries/kWgvv0iaYwVuCHW9qtDozhBd5kNbapvTnkzQW01C.jpg", "Foto Utama", 1],
      ] as const,
    },
    {
      slug: "smecone-music-band-at-demos-2026",
      title: "Smecone Music Band at Demos 2026",
      description:
        "Smecone Music Band pada acara Demonstrasi Ekstrakurikuler (Demos) 2026",
      eventDate: new Date("2026-07-14T00:00:00.000Z"),
      location: "Lapangan Basket SMK",
      legacyPath: "galleries/EfhNbuzqnHsRWJwPW6RHoLgVU7Vy3ybtrwl8p9O1.jpg",
      photos: [
        ["galleries/EfhNbuzqnHsRWJwPW6RHoLgVU7Vy3ybtrwl8p9O1.jpg", "Foto Utama", 1],
      ] as const,
    },
    {
      slug: "wariso-at-saf-2025",
      title: "Wariso at SAF 2025",
      description:
        "Penampilan The Wariso Band pada pentas seni SAF 2025 dengan membawakan 3 lagu cover.",
      eventDate: new Date("2025-08-21T00:00:00.000Z"),
      location: "Lapangan Belakang SMK",
      legacyPath: "galleries/0I8guome2HmsJGid7W4jS1m01R91k04e7YTsw1rV.jpg",
      photos: [
        ["galleries/0I8guome2HmsJGid7W4jS1m01R91k04e7YTsw1rV.jpg", "Foto Utama", 1],
        ["galleries/uxfjNQLzt2RTghdsXtJCsInedwKantb9ndEDe9VL.jpg", null, 2],
        ["galleries/a8ZWcQ5VUwxSI2MpA7AysH5OqxuFSXneejqv3uBp.jpg", null, 3],
        ["galleries/xVwlznSwCOjxJ5CT6sZIsKu2aMoHFMxgu7NVRVHK.jpg", null, 4],
        ["galleries/NJQhKsfaLz4lmqkhS9g90QygCgR2iEPSXBRhPNmp.jpg", null, 5],
        ["galleries/YYBLiSMsNHxaVLpXZu2Xa9AWm61v0iaCRdauslgY.jpg", null, 6],
      ] as const,
    },
  ];

  for (const g of galleriesData) {
    const cover = getMedia(manifest, g.legacyPath);
    await db
      .insert(galleries)
      .values({
        title: g.title,
        slug: g.slug,
        description: g.description,
        eventDate: g.eventDate,
        location: g.location,
        imageUrl: cover.url,
        imagePublicId: cover.publicId || null,
      })
      .onDuplicateKeyUpdate({
        set: {
          title: g.title,
          description: g.description,
          eventDate: g.eventDate,
          location: g.location,
          imageUrl: cover.url,
          imagePublicId: cover.publicId || null,
        },
      });

    const [galleryRow] = await db
      .select()
      .from(galleries)
      .where(eq(galleries.slug, g.slug))
      .limit(1);

    if (galleryRow) {
      const [{ total: existingPhotos }] = await db
        .select({ total: count() })
        .from(galleryPhotos)
        .where(eq(galleryPhotos.galleryId, galleryRow.id));

      if (existingPhotos === 0) {
        await db.insert(galleryPhotos).values(
          g.photos.map(([legacyPath, caption, order]) => {
            const photoMedia = getMedia(manifest, legacyPath);
            return {
              galleryId: galleryRow.id,
              imageUrl: photoMedia.url,
              imagePublicId: photoMedia.publicId || null,
              caption,
              order,
            };
          })
        );
      }
    }
  }

  // 5. Instruments
  const instrumentsData = [
    {
      name: "Gitar Listrik Yamaha Pacifica (Red)",
      description: "Kondisi gitar masih bisa berfungsi dengan baik.",
      legacyPath: "instruments/dSZB5Q20u8WpRccwGnl3CPUJ2pq8E79hr0Pg6pN0.webp",
      quantity: 1,
      isAvailable: true,
    },
    {
      name: "Gitar Listrik Yamaha Pacifica (Sunburst)",
      description: "Kondisi gitar masih berfungsi dengan baik.",
      legacyPath: "instruments/wIrwM5Lif7TCZ49uCWlynmAtZ4C8QC3EUsN2GgQk.webp",
      quantity: 1,
      isAvailable: true,
    },
    {
      name: "Gitar Listrik Yamaha Pacifica (Black)",
      description: "Kondisi gitar berfungsi dengan baik.",
      legacyPath: "instruments/aQfGDmFbldGdJM7FFaFFVWQdcjzAK61FZDHXi7XX.jpg",
      quantity: 1,
      isAvailable: true,
    },
    {
      name: "Gitar Klasik Yamaha C315",
      description:
        "Kondisi gitar pertama cukup baik, namun bagian senar dan tuner perlu diganti.\nKondisi gitar kedua kurang baik, bagian senar, tuner perlu diganti.",
      legacyPath: "instruments/3u9mHtcyjgfptUvAd07BtdMwEvMbxOu1skAuGTsC.jpg",
      quantity: 2,
      isAvailable: true,
    },
    {
      name: "Drum Set",
      description: "Kondisi Kurang Baik",
      legacyPath: "instruments/5vkja5G2xULKE9eiU9Fpc7tTd45SyHc3axq572d8.jpg",
      quantity: 1,
      isAvailable: true,
    },
    {
      name: "Bass Yamaha TRBX305 5-String (White)",
      description: "Kondisi bass masih sangat baik.",
      legacyPath: "instruments/kmASk7UcZ9qVQvkPJzVIY4HpWdgJqMEzxzVvTLpK.jpg",
      quantity: 1,
      isAvailable: true,
    },
    {
      name: "Keyboard Yamaha PSR-S750",
      description: "Kondisi masih baik.",
      legacyPath: "instruments/NUP6vOreSlbrOQqVHFGXogSxM4nucNFPJNdBMUaP.jpg",
      quantity: 1,
      isAvailable: true,
    },
  ];

  const existingInstruments = await db.select().from(instruments);
  const existingInstrumentNames = new Set(existingInstruments.map((i) => i.name));

  for (const inst of instrumentsData) {
    const media = getMedia(manifest, inst.legacyPath);
    if (!existingInstrumentNames.has(inst.name)) {
      await db.insert(instruments).values({
        name: inst.name,
        description: inst.description,
        imageUrl: media.url,
        imagePublicId: media.publicId || null,
        quantity: inst.quantity,
        isAvailable: inst.isAvailable,
      });
    } else {
      await db
        .update(instruments)
        .set({
          imageUrl: media.url,
          imagePublicId: media.publicId || null,
        })
        .where(eq(instruments.name, inst.name));
    }
  }

  // 6. Showcases
  const existingShowcases = await db.select().from(showcases);
  const existingEmbedUrls = new Set(existingShowcases.map((s) => s.embedUrl));

  const showcasesData = [
    {
      title: "SMKN 1 Purwokerto|FLS3N 2025 - Percakapan Rindu",
      description: null,
      embedType: "youtube" as const,
      embedUrl: "https://youtu.be/9P2EwJjvNzk?si=YR0RKR-GbZVWsSca",
    },
    {
      title:
        "Sheren Olivia Kembaren - Juara 2 FLS3N Cipta Lagu Tingkat Provinsi Jawa Tengah 2026",
      description: null,
      embedType: "instagram" as const,
      embedUrl:
        "https://www.instagram.com/p/DbVBF0TBBxQ/?utm_source=ig_web_copy_link&stkn=MzRlODBiNWFlZA==",
    },
  ];

  for (const sc of showcasesData) {
    if (!existingEmbedUrls.has(sc.embedUrl)) {
      await db.insert(showcases).values(sc);
    }
  }

  // 7. Sample Studio Booking
  const [{ total: bookingCount }] = await db
    .select({ total: count() })
    .from(studioBookings);

  if (bookingCount === 0 && demoUser) {
    const start = new Date();
    start.setDate(start.getDate() + 2);
    start.setHours(15, 30, 0, 0);

    const end = new Date(start);
    end.setHours(17, 0, 0, 0);

    await db.insert(studioBookings).values({
      userId: demoUser.id,
      startTime: start,
      endTime: end,
      purpose: "Latihan Persiapan Pentas Seni Sekolah (Demo)",
      permissionLetterUrl: null,
      permissionLetterPublicId: null,
      status: "approved",
    });
  }

  console.log("Seeded portfolio demo data successfully.");
}

async function main() {
  const manifest = loadManifest();
  await seedRolesAndPermissions();
  await seedPortfolioDemo(manifest);
  await pool.end();
}

main().catch(async (err) => {
  console.error("Database seed failed:", err);
  await pool.end();
  process.exit(1);
});
