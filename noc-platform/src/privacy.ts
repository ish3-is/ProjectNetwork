// Never load device configurations into the application. This is a second
// guard for operator notes, pasted text and imported workspace data.
const credential =
  /(?:\b(?:password|passwd|passphrase|secret|psk|pre[-\s_]?shared[-\s_]?key|isakmp\s+key|authentication-key|message-digest-key|key-string|snmp-server community|wpa-psk)\b["']?\s*(?:[=:]|\s)\s*\S|(?:كلمة\s*(?:ال)?مرور|مفتاح\s*(?:التشفير|مشترك|المشترك))\s*(?:[:=]|\s)\s*\S|-----BEGIN [A-Z ]*PRIVATE KEY-----)/i;
export function redact(s: string) {
  return s
    .split(/\r?\n/)
    .map((line) => (credential.test(line) ? "[REDACTED]" : line))
    .join("\n");
}
export function safeData<T>(value: T): T {
  if (typeof value === "string") return redact(value) as T;
  if (Array.isArray(value)) return value.map(safeData) as T;
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [redact(k), safeData(v)]),
    ) as T;
  return value;
}
