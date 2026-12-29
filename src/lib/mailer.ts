export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface SendEmailResult {
  delivered: boolean;
  reason?: "EMAIL_NOT_CONFIGURED" | "PROVIDER_ERROR" | "INVALID_RECIPIENT";
}

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Zero-dependency transactional email sender using Resend's HTTPS API.
 * Configure RESEND_API_KEY and EMAIL_FROM in your production environment.
 * Never logs personal addresses, verification tokens, or OTP codes.
 */
export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const recipient = (input.to || "").trim();
  if (!recipient || !recipient.includes("@")) {
    return { delivered: false, reason: "INVALID_RECIPIENT" };
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const fromAddress = process.env.EMAIL_FROM?.trim();

  if (!apiKey || !fromAddress) {
    return { delivered: false, reason: "EMAIL_NOT_CONFIGURED" };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [recipient],
        subject: input.subject,
        html: input.html,
        text: input.text,
      }),
    });

    if (!response.ok) {
      return { delivered: false, reason: "PROVIDER_ERROR" };
    }

    return { delivered: true };
  } catch {
    return { delivered: false, reason: "PROVIDER_ERROR" };
  }
}

export function buildVerificationEmail(verifyUrl: string): {
  subject: string;
  html: string;
  text: string;
} {
  const safeUrl = escapeHtml(verifyUrl);
  return {
    subject: "Verify your email — Shaheed Muhammad Wazir Academy (SMWA)",
    text: `Verify your SMWA account email by opening this link (valid for 24 hours): ${verifyUrl}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;background:#F5FBFA;color:#0B1B3A;border-radius:16px;border:1px solid #99F6E4">
      <h2 style="margin:0 0 12px;color:#0B1B3A">Shaheed Muhammad Wazir Academy</h2>
      <p style="margin:0 0 16px;line-height:1.6">Please confirm your email address to secure your SMWA account.</p>
      <a href="${safeUrl}" style="display:inline-block;padding:12px 24px;background:#0F766E;color:#ffffff;text-decoration:none;font-weight:bold;border-radius:999px">Verify Email</a>
      <p style="margin:16px 0 0;font-size:12px;color:#334E68">This link expires in 24 hours. If you did not request this, you can safely ignore this email.</p>
    </div>`,
  };
}

export function buildAdminOtpEmail(code: string): {
  subject: string;
  html: string;
  text: string;
} {
  const safeCode = escapeHtml(code);
  return {
    subject: "Your SMWA Admin verification code",
    text: `Your Shaheed Muhammad Wazir Academy admin verification code is ${code}. It expires in 10 minutes.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;padding:24px;background:#F5FBFA;color:#0B1B3A;border-radius:16px;border:1px solid #99F6E4">
      <h2 style="margin:0 0 12px;color:#0B1B3A">Admin Two-Step Verification</h2>
      <p style="margin:0 0 12px">Use this 6-digit code within 10 minutes:</p>
      <div style="font-size:28px;font-weight:bold;letter-spacing:6px;padding:14px 20px;background:#0B1B3A;color:#5EEAD4;border-radius:12px;display:inline-block">${safeCode}</div>
      <p style="margin:16px 0 0;font-size:12px;color:#334E68">Never share this code with anyone.</p>
    </div>`,
  };
}
