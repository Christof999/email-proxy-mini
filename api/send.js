// Minimaler Mail-Versand über das eigene SMTP-Postfach als Vercel Function.
// POST /api/send  mit  Authorization: Bearer <API_KEY>
// Body: { "to": "a@b.de", "subject": "…", "text": "…", "html": "…"?, "dryRun": true? }
import { timingSafeEqual } from "node:crypto";
import nodemailer from "nodemailer";

const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

function sameKey(given, expected) {
  const a = Buffer.from(given), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function parse(body) {
  const { to, subject, text, html, dryRun } = body ?? {};
  if (typeof to !== "string" || !EMAIL.test(to)) return { error: "to muss eine einzelne E-Mail-Adresse sein" };
  if (typeof subject !== "string" || !subject.trim() || /[\r\n]/.test(subject)) return { error: "subject fehlt oder enthält Zeilenumbrüche" };
  if (typeof text !== "string" || !text.trim()) return { error: "text fehlt" };
  if (html !== undefined && typeof html !== "string") return { error: "html muss Text sein" };
  return { mail: { to, subject, text, html }, dryRun: dryRun === true };
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "Nur POST" });
  const { API_KEY, SMTP_HOST, SMTP_PORT = "587", SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env;
  if (!API_KEY || !SMTP_HOST || !SMTP_USER || !SMTP_PASS || !MAIL_FROM)
    return res.status(500).json({ ok: false, error: "Umgebungsvariablen fehlen (siehe .env.example)" });

  const token = (req.headers.authorization ?? "").replace(/^Bearer\s+/i, "");
  if (!token || !sameKey(token, API_KEY)) return res.status(401).json({ ok: false, error: "API-Key ungültig" });

  const parsed = parse(req.body);
  if (parsed.error) return res.status(400).json({ ok: false, error: parsed.error });
  const mail = { from: MAIL_FROM, ...parsed.mail };
  if (parsed.dryRun) return res.status(200).json({ ok: true, dryRun: true, preview: mail });

  const port = Number(SMTP_PORT);
  const transport = nodemailer.createTransport({
    host: SMTP_HOST, port, secure: port === 465, auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  try {
    const info = await transport.sendMail(mail);
    return res.status(200).json({ ok: true, messageId: info.messageId, accepted: info.accepted });
  } catch (e) {
    return res.status(502).json({ ok: false, error: "Mailserver hat abgelehnt: " + e.message });
  }
}
