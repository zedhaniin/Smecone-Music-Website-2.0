"use client";

import { useRef, useState } from "react";
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  ImageIcon,
  Loader2,
  Trash2,
  UploadCloud,
} from "lucide-react";
import type { CloudinaryFolder } from "@/lib/cloudinary";

export interface UploadedAsset {
  url: string;
  publicId: string;
  format: "pdf" | "image";
  originalName: string;
}

export function CloudinaryDropzone({
  folder,
  accept = "image/*,.pdf",
  allowPdf = true,
  maxSizeMb = 5,
  label = "Unggah Berkas Surat Izin (PDF/JPG/PNG, max 5MB)",
  hint = "Seret berkas ke sini atau klik untuk memilih file",
  value,
  onChange,
}: {
  folder: CloudinaryFolder;
  accept?: string;
  allowPdf?: boolean;
  maxSizeMb?: number;
  label?: string;
  hint?: string;
  value: UploadedAsset | null;
  onChange: (asset: UploadedAsset | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  async function processFile(file: File) {
    setError(null);
    const maxBytes = maxSizeMb * 1024 * 1024;
    if (file.size > maxBytes) {
      setError(`Ukuran file terlalu besar. Maksimal ${maxSizeMb} MB.`);
      return;
    }

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    const isImage = file.type.startsWith("image/");

    if (!isImage && !(allowPdf && isPdf)) {
      setError(
        allowPdf
          ? "Format file harus berupa gambar (JPG/PNG/WEBP) atau PDF."
          : "Format file harus berupa gambar (JPG/PNG/WEBP)."
      );
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      const signRes = await fetch("/api/cloudinary/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          folder,
          resourceType: isPdf ? "raw" : "image",
        }),
      });

      const signData = await signRes.json();
      if (!signRes.ok) {
        throw new Error(signData.message || "Gagal menyiapkan upload Cloudinary.");
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", signData.apiKey);
      formData.append("timestamp", String(signData.timestamp));
      formData.append("signature", signData.signature);
      formData.append("folder", signData.folder);

      const uploadEndpoint = `https://api.cloudinary.com/v1_1/${signData.cloudName}/${signData.resourceType}/upload`;

      const uploaded = await new Promise<{
        secure_url: string;
        public_id: string;
      }>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", uploadEndpoint);
        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable) {
            setProgress(Math.round((ev.loaded / ev.total) * 100));
          }
        };
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(JSON.parse(xhr.responseText));
          } else {
            reject(new Error("Upload ke Cloudinary gagal."));
          }
        };
        xhr.onerror = () => reject(new Error("Koneksi upload terputus."));
        xhr.send(formData);
      });

      onChange({
        url: uploaded.secure_url,
        publicId: uploaded.public_id,
        format: isPdf ? "pdf" : "image",
        originalName: file.name,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload gagal.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-700">
        {label}
      </label>

      {value ? (
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              {value.format === "pdf" ? (
                <FileText className="h-5 w-5" />
              ) : (
                <ImageIcon className="h-5 w-5" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <p className="truncate text-xs font-extrabold text-slate-900">
                  {value.originalName}
                </p>
              </div>
              <p className="mt-0.5 text-[11px] font-semibold text-emerald-700 uppercase">
                Terunggah di Cloudinary ({value.format})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={value.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <span>Lihat</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={() => onChange(null)}
              aria-label="Hapus berkas"
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-100 text-rose-600 hover:bg-rose-200"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) void processFile(file);
          }}
          onClick={() => !uploading && inputRef.current?.click()}
          className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition ${
            dragging
              ? "border-brand-500 bg-brand-50/80"
              : "border-slate-200 bg-slate-50/70 hover:border-brand-400 hover:bg-brand-50/30"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void processFile(file);
              e.target.value = "";
            }}
          />

          {uploading ? (
            <div className="mx-auto max-w-xs space-y-2.5">
              <Loader2 className="mx-auto h-8 w-8 animate-spin text-brand-600" />
              <p className="text-xs font-bold text-slate-700">
                Mengunggah ke Cloudinary... {progress}%
              </p>
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-brand-600 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ) : (
            <div>
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
                <UploadCloud className="h-6 w-6" />
              </div>
              <p className="mt-3 text-xs font-bold text-slate-700">{hint}</p>
              <p className="mt-1 text-[11px] text-slate-400">
                {allowPdf
                  ? `Format: PDF, JPG, PNG, WEBP • Maksimal ${maxSizeMb} MB`
                  : `Format: JPG, PNG, WEBP • Maksimal ${maxSizeMb} MB`}
              </p>
            </div>
          )}
        </div>
      )}

      {error && (
        <p className="mt-2 text-xs font-semibold text-rose-600">{error}</p>
      )}
    </div>
  );
}
