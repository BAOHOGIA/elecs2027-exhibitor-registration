const escapeHtml = (value = '') => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[char]));

const list = value => Array.isArray(value) ? value.join(', ') : (value || '—');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });

  const data = req.body || {};
  // Simple honeypot spam check.
  if (data.companyFax) return res.status(200).json({ ok: true });

  const required = ['companyName', 'website', 'department', 'position', 'contactName', 'mobile', 'email', 'boothType'];
  const missing = required.filter(key => !String(data[key] || '').trim());
  if (missing.length || !data.privacyConsent || !Array.isArray(data.profile) || data.profile.length === 0) {
    return res.status(400).json({ error: 'Please complete all required fields and consent items.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return res.status(400).json({ error: 'Please provide a valid email address.' });
  }
  if (!process.env.RESEND_API_KEY || !process.env.FROM_EMAIL) {
    return res.status(500).json({ error: 'Email service is not configured yet. Please contact the organizer.' });
  }

  const rows = [
    ['Company Name', data.companyName], ['Company Website', data.website],
    ['Department', data.department], ['Position', data.position],
    ['Contact Person', `${data.title || ''} ${data.contactName}`], ['Mobile', data.mobile], ['Email', data.email],
    ['Exhibition Profile', list(data.profile)], ['Booth Details', data.boothType],
    ['Exhibition Expectations', list(data.expectations)], ['Contact Preference', list(data.contactPreference)],
    ['How Did You Hear About Us?', list(data.source)],
    ['Personal Information Consent', 'Yes'], ['Marketing Consent', data.marketingConsent ? 'Yes' : 'No'],
    ['UTM Source', data.attribution?.utm_source || '—'],
    ['UTM Medium', data.attribution?.utm_medium || '—'],
    ['UTM Campaign', data.attribution?.utm_campaign || '—'],
    ['UTM Term', data.attribution?.utm_term || '—'],
    ['UTM Content', data.attribution?.utm_content || '—'],
    ['Google Click ID (gclid)', data.attribution?.gclid || '—'],
    ['Landing Page', data.attribution?.landing_page || '—'],
    ['Referrer', data.attribution?.referrer || '—'],
  ];
  const table = rows.map(([label, value]) => `<tr><th style="text-align:left;padding:10px;background:#f3f5f7;border-bottom:1px solid #e1e5e8;width:230px">${escapeHtml(label)}</th><td style="padding:10px;border-bottom:1px solid #e1e5e8">${escapeHtml(value || '—')}</td></tr>`).join('');

  try {
    const emailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.FROM_EMAIL,
        to: ['gia.bao@coex.vn'],
        reply_to: data.email,
        subject: `ELECS Vietnam 2027 – New Exhibitor Registration: ${data.companyName}`,
        html: `<div style="font-family:Arial,sans-serif;color:#17212b"><h2 style="color:#e7473f">New ELECS Vietnam 2027 Exhibitor Registration</h2><p>A new exhibitor registration has been submitted through the website.</p><table cellpadding="0" cellspacing="0" style="border-collapse:collapse;width:100%;max-width:760px">${table}</table><p style="font-size:12px;color:#687580;margin-top:20px">This is an automated notification from the ELECS Vietnam 2027 registration form.</p></div>`
      })
    });
    const result = await emailResponse.json();
    if (!emailResponse.ok) {
      console.error('Resend error:', result);
      return res.status(502).json({ error: 'Your form could not be emailed. Please try again or contact the organizer.' });
    }
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Email submission error:', error);
    return res.status(500).json({ error: 'Unable to send your registration right now.' });
  }
};
