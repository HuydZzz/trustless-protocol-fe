// POST /api/subscribe — forward a contact request to the admin inbox.
// Env (set in Vercel → Project → Settings → Environment Variables):
//   RESEND_API_KEY — Resend API key
//   NOTIFY_TO      — admin inbox that receives the notifications
//   NOTIFY_FROM    — optional verified sender, defaults to Resend's onboarding sender

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false })
  }

  const { email, company } = req.body || {}

  // honeypot — humans never see this field; bots fill it in
  if (company) {
    return res.status(200).json({ ok: true })
  }

  if (typeof email !== 'string' || email.length > 254 || !EMAIL_RE.test(email)) {
    return res.status(400).json({ ok: false, error: 'invalid_email' })
  }

  if (!process.env.RESEND_API_KEY || !process.env.NOTIFY_TO) {
    return res.status(503).json({ ok: false, error: 'not_configured' })
  }

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.NOTIFY_FROM || 'TMP Website <onboarding@resend.dev>',
        to: [process.env.NOTIFY_TO],
        reply_to: email,
        subject: `New contact request — ${email}`,
        text: [
          'Someone left their email on the TMP site and wants to be contacted.',
          '',
          `Email: ${email}`,
          `Time:  ${new Date().toISOString()}`,
          '',
          'Reply to this message to answer them directly.',
        ].join('\n'),
      }),
    })
    if (!r.ok) {
      throw new Error(`resend ${r.status}`)
    }
    return res.status(200).json({ ok: true })
  } catch {
    return res.status(502).json({ ok: false, error: 'send_failed' })
  }
}
