export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Promo-only standalone clone: Telegram alerts are intentionally disabled.
  return res.status(200).json({ ok: false, disabled: true });
}
