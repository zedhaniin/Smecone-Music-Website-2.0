import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AuthVisualStage } from "@/components/auth/AuthVisualStage";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen w-full bg-gray-50 font-sans text-gray-800 antialiased">
      <AuthVisualStage />

      {/* Right Side (Clean White Panel) */}
      <div className="flex w-full lg:w-1/2 flex-col justify-between bg-white px-8 sm:px-16 lg:px-20 py-12">
        {/* Mobile Only Top Header */}
        <div className="mb-8 flex items-center gap-3 lg:hidden">
          <Link href="/" className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-white p-0.5 shadow-md">
              <Image
                src="/images/logo.png"
                alt="Smecone Music"
                width={36}
                height={36}
                className="h-full w-full rounded-lg object-cover"
              />
            </div>
            <span className="text-xl font-black tracking-tight text-gray-900">
              Smecone Music
            </span>
          </Link>
        </div>

        {/* Form Content Area */}
        <div className="mx-auto my-auto w-full max-w-md">{children}</div>

        {/* Bottom Back to Home */}
        <div className="mt-8 text-center text-xs font-semibold text-gray-400">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-gray-500 transition-colors hover:text-brand-600"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
