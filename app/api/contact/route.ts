import { profile } from "@/content/profile";

/**
 * Sends the contact form through Resend when RESEND_API_KEY is set.
 * Optional: CONTACT_TO (defaults to profile.contact.email), CONTACT_FROM.
 * Without a key it answers 501 and the client falls back to a mailto draft.
 */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return Response.json({ error: "bad_json" }, { status: 400 }); }
  const s = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const name = s(body.name, 120), email = s(body.email, 200), company = s(body.company, 160), message = s(body.message, 5000);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || message.length < 10) {
    return Response.json({ error: "invalid" }, { status: 422 });
  }
  const key = process.env.RESEND_API_KEY;
  if (!key) return Response.json({ error: "not_configured" }, { status: 501 });

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM ?? "Portfolio <onboarding@resend.dev>",
      to: [process.env.CONTACT_TO ?? profile.contact.email],
      reply_to: email,
      subject: `Portfolio enquiry — ${name}${company ? ` (${company})` : ""}`,
      text: `${message}\n\n— ${name}${company ? `, ${company}` : ""}\n${email}`,
    }),
  });
  if (!res.ok) return Response.json({ error: "send_failed" }, { status: 502 });
  return Response.json({ ok: true });
}
