import nodemailer from "nodemailer";
import { ApiError } from "./ApiError.js";

const createTransporter = () => {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT) || 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    throw new ApiError(500, "Email service is not configured");
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
};

export const sendPasswordResetEmail = async (
  toEmail: string,
  resetUrl: string
): Promise<void> => {
  const transporter = createTransporter();

  const fromName = "CodeSentinel";
  const fromEmail = process.env.SMTP_USER!;

  await transporter.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to: toEmail,
    subject: "Reset your CodeSentinel password",
    text: `You requested a password reset for your CodeSentinel account.\n\nClick the link below to set a new password. This link expires in 1 hour.\n\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`,
    html: `
      <!DOCTYPE html>
      <html>
        <body style="margin:0;padding:0;background:#0d0d0d;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
          <table width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:40px auto;">
            <tr>
              <td style="background:#111;border:1px solid #222;border-radius:12px;padding:40px;">
                <!-- Logo row -->
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td style="padding-bottom:28px;">
                      <span style="background:#4f8cff;display:inline-flex;width:36px;height:36px;border-radius:8px;align-items:center;justify-content:center;vertical-align:middle;">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                      </span>
                      <span style="margin-left:10px;font-size:17px;font-weight:600;color:#f4f4f5;vertical-align:middle;">CodeSentinel</span>
                    </td>
                  </tr>
                </table>
                <!-- Body -->
                <h2 style="margin:0 0 8px;font-size:22px;font-weight:600;color:#f4f4f5;letter-spacing:-0.02em;">Reset your password</h2>
                <p style="margin:0 0 24px;font-size:14px;color:#a1a1aa;line-height:1.6;">
                  We received a request to reset the password for your account. Click the button below to choose a new password. This link expires in <strong style="color:#f4f4f5;">1 hour</strong>.
                </p>
                <a href="${resetUrl}"
                   style="display:inline-block;background:#4f8cff;color:#fff;text-decoration:none;font-size:14px;font-weight:600;padding:12px 28px;border-radius:8px;letter-spacing:0.01em;">
                  Reset Password
                </a>
                <p style="margin:28px 0 0;font-size:12px;color:#71717a;line-height:1.6;">
                  If you didn't request this, you can safely ignore this email — your password won't change.<br><br>
                  Or paste this link into your browser:<br>
                  <span style="color:#4f8cff;word-break:break-all;">${resetUrl}</span>
                </p>
              </td>
            </tr>
          </table>
        </body>
      </html>
    `,
  });
};
