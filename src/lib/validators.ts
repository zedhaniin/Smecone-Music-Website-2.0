import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid."),
  password: z.string().min(1, "Password wajib diisi."),
  remember: z.boolean().optional().default(false),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Nama lengkap minimal 2 karakter.")
      .max(255, "Nama lengkap maksimal 255 karakter."),
    email: z
      .string()
      .trim()
      .email("Format email tidak valid.")
      .max(255, "Email maksimal 255 karakter."),
    password: z
      .string()
      .min(8, "Password minimal harus 8 karakter.")
      .max(100, "Password terlalu panjang."),
    passwordConfirmation: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: "Konfirmasi password tidak cocok.",
    path: ["passwordConfirmation"],
  });

export const verifyOtpSchema = z.object({
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Kode OTP harus terdiri dari 6 angka."),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Format email tidak valid."),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "Token tidak valid."),
    email: z.string().trim().email("Format email tidak valid."),
    password: z
      .string()
      .min(8, "Password baru minimal harus 8 karakter.")
      .max(100),
    passwordConfirmation: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: "Konfirmasi password baru tidak cocok.",
    path: ["passwordConfirmation"],
  });

export const profileUpdateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter.")
    .max(255, "Nama lengkap maksimal 255 karakter."),
  phone: z
    .string()
    .trim()
    .max(25, "Nomor WhatsApp / HP maksimal 25 karakter.")
    .optional()
    .nullable(),
  className: z
    .string()
    .trim()
    .max(50, "Kelas maksimal 50 karakter.")
    .optional()
    .nullable(),
  instrumentDivision: z
    .enum(["", "Divisi Alat Musik", "Divisi Vokal"])
    .optional()
    .nullable(),
  managementDivision: z.string().trim().max(100).optional().nullable(),
});

export const passwordUpdateSchema = z
  .object({
    currentPassword: z.string().min(1, "Password saat ini wajib diisi."),
    password: z
      .string()
      .min(8, "Password baru minimal harus 8 karakter.")
      .max(100),
    passwordConfirmation: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirmation, {
    message: "Konfirmasi password baru tidak cocok.",
    path: ["passwordConfirmation"],
  });

export const createBorrowingSchema = z
  .object({
    instrumentIds: z
      .array(z.number().int().positive())
      .min(1, "Silakan pilih minimal 1 alat musik yang ingin dipinjam."),
    startDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal mulai tidak valid."),
    endDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal kembali tidak valid."),
    permissionLetterUrl: z
      .string()
      .url("Berkas surat izin wajib diunggah ke Cloudinary."),
    permissionLetterPublicId: z.string().min(1),
    permissionLetterFormat: z.enum(["pdf", "image"]).default("image"),
    notes: z.string().trim().max(500).optional().nullable(),
  })
  .refine((data) => data.endDate >= data.startDate, {
    message: "Tanggal kembali harus sama atau setelah tanggal mulai.",
    path: ["endDate"],
  });

export const createBookingSchema = z
  .object({
    startTime: z.string().min(1, "Waktu mulai latihan wajib diisi."),
    endTime: z.string().min(1, "Waktu selesai latihan wajib diisi."),
    purpose: z
      .string()
      .trim()
      .min(3, "Keperluan latihan minimal 3 karakter.")
      .max(500, "Keperluan maksimal 500 karakter."),
    permissionLetterUrl: z
      .string()
      .url("Berkas surat izin wajib diunggah ke Cloudinary."),
    permissionLetterPublicId: z.string().min(1),
    permissionLetterFormat: z.enum(["pdf", "image"]).default("image"),
  })
  .refine(
    (data) => {
      const start = new Date(data.startTime);
      const end = new Date(data.endTime);
      return !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end > start;
    },
    {
      message: "Waktu selesai harus lebih lambat dari waktu mulai.",
      path: ["endTime"],
    }
  );

export const adminInstrumentSchema = z.object({
  name: z.string().trim().min(2, "Nama alat wajib diisi.").max(255),
  description: z.string().trim().max(2000).optional().nullable(),
  quantity: z.number().int().min(1, "Jumlah minimal 1.").max(999),
  isAvailable: z.boolean().default(true),
  imageUrl: z.string().url().optional().nullable(),
  imagePublicId: z.string().optional().nullable(),
});

export const adminGallerySchema = z.object({
  title: z.string().trim().min(2, "Judul galeri wajib diisi.").max(255),
  description: z.string().trim().max(3000).optional().nullable(),
  eventDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .nullable()
    .or(z.literal("")),
  location: z.string().trim().max(255).optional().nullable(),
  imageUrl: z.string().url("Cover galeri wajib diunggah.").optional(),
  imagePublicId: z.string().optional().nullable(),
  extraPhotos: z
    .array(
      z.object({
        url: z.string().url(),
        publicId: z.string(),
        caption: z.string().max(255).optional().nullable(),
      })
    )
    .optional()
    .default([]),
});

export const adminShowcaseSchema = z.object({
  title: z.string().trim().min(2, "Judul prestasi wajib diisi.").max(255),
  description: z.string().trim().max(2000).optional().nullable(),
  embedType: z.enum(["youtube", "instagram"]),
  embedUrl: z.string().trim().url("URL embed tidak valid.").max(500),
});

export const adminMemberSchema = z.object({
  name: z.string().trim().min(2, "Nama anggota wajib diisi.").max(255),
  position: z.string().trim().min(2, "Jabatan wajib diisi.").max(255),
  divisionId: z.number().int().positive().optional().nullable(),
  order: z.number().int().min(0).max(9999).default(0),
  imageUrl: z.string().url().optional().nullable(),
  imagePublicId: z.string().optional().nullable(),
});

export const adminDivisionSchema = z.object({
  name: z.string().trim().min(2, "Nama divisi wajib diisi.").max(255),
  description: z.string().trim().max(3000).optional().nullable(),
  coverImageUrl: z.string().url().optional().nullable(),
  coverImagePublicId: z.string().optional().nullable(),
});
