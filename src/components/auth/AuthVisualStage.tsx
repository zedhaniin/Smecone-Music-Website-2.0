import Image from "next/image";
import Link from "next/link";

export function AuthVisualStage() {
  return (
    <div className="relative hidden lg:flex lg:w-1/2 flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-600 via-brand-700 to-brand-800 p-10 lg:p-14 text-white">
      {/* Background subtle glow overlay */}
      <div className="pointer-events-none absolute -right-20 -bottom-20 h-96 w-96 rounded-full bg-brand-400/20 blur-3xl" />

      {/* Top-Left Logo & Title */}
      <div className="relative z-10 flex items-center gap-3.5">
        <Link
          href="/"
          className="group flex items-center gap-3.5 transition-transform duration-300 hover:scale-[1.02]"
        >
          <div className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-white p-1 shadow-lg">
            <Image
              src="/images/logo.png"
              alt="Smecone Music Logo"
              width={40}
              height={40}
              className="h-full w-full rounded-xl object-cover"
            />
          </div>
          <span className="text-2xl font-black tracking-tight text-white">
            Smecone Music
          </span>
        </Link>
      </div>

      {/* Center Headline & Quote */}
      <div className="relative z-10 my-auto max-w-lg py-12">
        <h1 className="font-display text-4xl lg:text-5xl font-extrabold leading-[1.15] tracking-tight text-white">
          When the world fall, <br />
          music speaks.
        </h1>
        <p className="mt-6 text-base font-medium leading-relaxed text-brand-100/90">
          Platform sistem informasi dan e-layanan ekstrakurikuler musik SMKN 1
          Purwokerto yang modern, kreatif, dan nyaman digunakan.
        </p>
      </div>

      {/* Bottom Left Copyright */}
      <div className="relative z-10 text-xs font-semibold text-brand-200/80">
        &copy; {new Date().getFullYear()} Smecone Music SMKN 1 Purwokerto. Hak
        Cipta Dilindungi.
      </div>
    </div>
  );
}
