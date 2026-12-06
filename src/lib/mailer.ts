import nodemailer from "nodemailer";

function createTransporter() {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    throw new Error("SMTP_USER dan SMTP_PASS belum dikonfigurasi.");
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user,
      pass,
    },
  });
}

function getFromHeader(): string {
  const name = process.env.SMTP_FROM_NAME || "Smecone Music";
  const email =
    process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER || "no-reply@smecone.music";
  return `"${name}" <${email}>`;
}

export async function sendOtpEmail(params: {
  to: string;
  name: string;
  otp: string;
}) {
  const transporter = createTransporter();

  const html = `
  <div style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; background:#090514; padding:32px; color:#f8fafc;">
    <div style="max-width:520px; margin:0 auto; background:#140b29; border:1px solid rgba(167,139,250,0.25); border-radius:20px; padding:32px;">
      <p style="margin:0 0 8px; font-size:12px; font-weight:700; letter-spacing:2px; text-transform:uppercase; color:#a78bfa;">
        Smecone Music • SMKN 1 Purwokerto
      </p>
      <h1 style="margin:0 0 16px; font-size:22px; color:#ffffff;">Verifikasi Akun Anggota</h1>
      <p style="margin:0 0 20px; font-size:14px; line-height:1.6; color:#cbd5e1;">
        Halo <strong>${params.name}</strong>,<br/>
        Masukkan kode OTP 6 digit berikut untuk mengaktifkan akun Smecone Music kamu:
      </p>
      <div style="background:#090514; border:1px dashed #7c3aed; border-radius:14px; padding:18px; text-align:center; margin-bottom:20px;">
        <span style="font-family: monospace; font-size:32px; font-weight:800; letter-spacing:10px; color:#c4b5fd;">
          ${params.otp}
        </span>
      </div>
      <p style="margin:0; font-size:12px; color:#94a3b8;">
        Kode OTP berlaku selama <strong>10 menit</strong>. Jangan bagikan kode ini kepada siapa pun.
      </p>
    </div>
  </div>
  `;

  await transporter.sendMail({
    from: getFromHeader(),
    to: params.to,
    subject: `[${params.otp}] Kode Verifikasi OTP - Smecone Music`,
    html,
  });
}

export async function sendResetPasswordEmail(params: {
  to: string;
  name: string;
  resetUrl: string;
  expiresMinutes?: number;
}) {
  const transporter = createTransporter();
  const minutes = params.expiresMinutes ?? 60;

  const html = `
  <div style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; background:#090514; padding:32px; color:#f8fafc;">
    <div style="max-width:520px; margin:0 auto; background:#140b29; border:1px solid rgba(167,139,250,0.25); border-radius:20px; padding:32px;">
      <p style="margin:0 0 8px; font-size:12px; font-weight:700; letter-spacing:2px; text-transform:uppercase; color:#a78bfa;">
        Smecone Music • Keamanan Akun
      </p>
      <h1 style="margin:0 0 16px; font-size:22px; color:#ffffff;">Reset Kata Sandi</h1>
      <p style="margin:0 0 24px; font-size:14px; line-height:1.6; color:#cbd5e1;">
        Halo <strong>${params.name}</strong>,<br/>
        Kami menerima permintaan untuk mengatur ulang kata sandi akun kamu. Klik tombol di bawah ini:
      </p>
      <div style="text-align:center; margin-bottom:24px;">
        <a href="${params.resetUrl}" style="display:inline-block; background:#7c3aed; color:#ffffff; text-decoration:none; font-weight:700; font-size:14px; padding:14px 28px; border-radius:12px;">
          Atur Ulang Kata Sandi
        </a>
      </div>
      <p style="margin:0; font-size:12px; color:#94a3b8; line-height:1.5;">
        Tautan ini berlaku selama <strong>${minutes} menit</strong>. Jika kamu tidak merasa meminta reset kata sandi, abaikan email ini.
      </p>
    </div>
  </div>
  `;

  await transporter.sendMail({
    from: getFromHeader(),
    to: params.to,
    subject: "Reset Kata Sandi Akun - Smecone Music",
    html,
  });
}
