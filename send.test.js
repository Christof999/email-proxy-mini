import { test } from "node:test";
import assert from "node:assert/strict";
import handler from "./api/send.js";

const env = { API_KEY: "k".repeat(48), SMTP_HOST: "smtp.example.org", SMTP_USER: "a@example.org", SMTP_PASS: "x", MAIL_FROM: "A <a@example.org>" };
Object.assign(process.env, env);

function call({ method = "POST", auth = "Bearer " + env.API_KEY, body } = {}) {
  const res = { code: 0, json: null, status(c) { this.code = c; return this; }, json(j) { this.json = j; return this; } };
  return handler({ method, headers: { authorization: auth }, body }, res).then(() => res);
}
const ok = { to: "b@example.org", subject: "Hallo", text: "Test", dryRun: true };

test("dryRun liefert Vorschau mit festem Absender", async () => {
  const r = await call({ body: ok });
  assert.equal(r.code, 200);
  assert.equal(r.json.preview.from, env.MAIL_FROM);
});
test("falscher Schlüssel wird abgelehnt", async () => {
  assert.equal((await call({ auth: "Bearer falsch", body: ok })).code, 401);
});
test("Zeilenumbruch im Betreff wird abgelehnt", async () => {
  assert.equal((await call({ body: { ...ok, subject: "a\r\nBcc: x@y.de" } })).code, 400);
});
test("nur POST", async () => {
  assert.equal((await call({ method: "GET" })).code, 405);
});
