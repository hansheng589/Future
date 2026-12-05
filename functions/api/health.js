/* FUTURE — functions/api/health.js (Cloudflare Pages Function, ESM).
   GET /api/health → {ok:true, hasKeys, keyCount}. Kunci hanya dari env. */
export const onRequestGet = async (context) => {
  const raw = (context.env && context.env.GEMINI_API_KEYS) || "";
  const keys = String(raw).split(",").map(s => s.trim()).filter(Boolean);
  return new Response(
    JSON.stringify({ ok: true, hasKeys: keys.length > 0, keyCount: keys.length }),
    { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" } }
  );
};
