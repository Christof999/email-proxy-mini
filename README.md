# Email-Proxy (Mini) – Mails über das eigene Postfach, ohne Mail-Abo

Eine einzelne Vercel Function, die per HTTP-Aufruf Mails über **dein eigenes SMTP-Postfach** verschickt (Gmail, IONOS, Strato, all-inkl …). Für Kontaktformulare, Rechnungsversand oder Benachrichtigungen aus eigenen Apps – ohne Resend-, SendGrid- oder Mailgun-Konto.

```bash
curl -X POST https://dein-projekt.vercel.app/api/send \
  -H "Authorization: Bearer $API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"to":"kunde@example.org","subject":"Ihre Rechnung","text":"Hallo …"}'
# → {"ok":true,"messageId":"<…>","accepted":["kunde@example.org"]}
```

## Was diese Mini-Version kann

- Versand über SMTP (Port 587 STARTTLS oder 465 SSL) mit nodemailer
- Schutz per API-Key (zeitkonstanter Vergleich), fester Absender – niemand kann im Namen anderer schreiben
- Prüft Empfänger und Betreff (keine Header-Injection über Zeilenumbrüche)
- `"dryRun": true` zeigt die Mail, ohne sie zu senden
- 4 Tests (`npm test`), keine weiteren Abhängigkeiten

## Schnellstart

1. Repo forken oder herunterladen, `npm install`
2. Bei Gmail: 2-Faktor einschalten, [App-Passwort](https://myaccount.google.com/apppasswords) erzeugen
3. Auf Vercel importieren und die Variablen aus `.env.example` eintragen
4. Mit `"dryRun": true` testen, dann echt senden

## Was hier fehlt – und wo es das gibt

Die Mini-Version ist absichtlich klein: **ein** Schlüssel, **ein** Postfach. Wer mehrere Apps oder Kunden über einen Proxy laufen lässt, braucht mehr. Dafür gibt es das vollständige **Email-Proxy-Kit** (TypeScript, 30 Tests, deutsche Anleitung, 29 € Endpreis):

| | Mini (dieses Repo) | Email-Proxy-Kit |
|---|:-:|:-:|
| Versand über eigenes SMTP-Postfach | ✓ | ✓ |
| API-Keys | 1 fester Schlüssel | beliebig viele, je App, mit Absender-Regeln |
| Anhänge (PDF-Rechnungen) | – | ✓ |
| Empfang/Abruf per IMAP | – | ✓ |
| Mehrere Postfächer (z. B. Gmail + Firmen-Domain) | – | ✓ |
| Adressbuch (`contact:kunde-mueller` statt Adresse) | – | ✓ |
| Templates (u. a. Belege an den Steuerberater) | – | ✓ |
| Rate-Limits pro Key, Idempotenz (nie doppelt senden) | – | ✓ |
| Empfänger-Domain-Prüfung per DNS vor dem Versand | – | ✓ |
| Kopie im Gesendet-Ordner | – | ✓ |
| Claude-Code-Skill für die Anbindung neuer Projekte | – | ✓ |
| Anleitung (10 Seiten PDF, Deutsch) | README | ✓ |

**Kit kaufen:** [Gumroad](https://soergel.gumroad.com/l/wsjzib) · [Payhip](https://payhip.com/b/Vi5FP) · [Produktseite](https://vorlagen.soergel-design.de/email-proxy/)

## Gut zu wissen

- **Gmail** erlaubt rund 500 Empfänger pro Tag. Für Newsletter ist das nichts – dafür gibt es Newsletter-Dienste.
- **Vercel Hobby** ist laut Vercel nur für nicht-kommerzielle Nutzung. Für Firmen-Einsatz Pro-Plan oder eigenen Server nehmen.
- Der Absender (`MAIL_FROM`) muss zum Postfach passen, sonst landen Mails im Spam oder werden abgelehnt.

## Lieber einrichten lassen?

Ich richte den Proxy auf Wunsch für dich ein (Vercel, Postfach, SPF/DKIM-Prüfung, Anbindung an deine App). Anfrage an **info@soergel-design.de**.

## Lizenz

Dieses Mini-Repo: MIT. Das Email-Proxy-Kit hat eine eigene Lizenz (Nutzung in eigenen und Kundenprojekten, kein Weiterverkauf).
Kein offizielles Projekt von Vercel, Google oder Resend.
