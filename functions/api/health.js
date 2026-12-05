/* GET /api/health — status tanpa pernah menampilkan nilai key. */
export async function onRequestGet(context) {
  const keys = (context.env.GEMINI_API_KEYS || '').split(',').map((k) => k.trim()).filter(Boolean);
  return Response.json({ ok: true, hasKeys: keys.length > 0, keyCount: keys.length, model: 'gemini-3.5-flash-lite' });
}
