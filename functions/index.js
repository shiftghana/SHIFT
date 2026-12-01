const { onRequest } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const { initializeApp } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

initializeApp();

const whatsappToken = defineSecret('WHATSAPP_ACCESS_TOKEN');
const phoneNumberId = defineSecret('WHATSAPP_PHONE_NUMBER_ID');
const destination = defineSecret('WHATSAPP_DESTINATION');
const templateName = defineSecret('WHATSAPP_ORDER_TEMPLATE');
const templateLanguage = defineSecret('WHATSAPP_TEMPLATE_LANGUAGE');

const corsOrigins = [
  'https://shiftghana.github.io',
  'https://shiftghana.github.io/SHIFT'
];

exports.submitOrder = onRequest({
  region: 'us-central1',
  secrets: [whatsappToken, phoneNumberId, destination, templateName, templateLanguage]
}, async (req, res) => {
  const origin = req.get('origin') || '';
  if (origin && !corsOrigins.some(allowed => origin === allowed || origin.startsWith(`${allowed}/`))) {
    return res.status(403).json({ error: 'Origin not allowed.' });
  }
  res.set('Access-Control-Allow-Origin', origin || 'https://shiftghana.github.io');
  res.set('Vary', 'Origin');
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).send('');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST required.' });

  try {
    const authorization = req.get('authorization') || '';
    const match = authorization.match(/^Bearer\s+(.+)$/i);
    if (!match) return res.status(401).json({ error: 'Sign-in token required.' });
    await getAuth().verifyIdToken(match[1]);

    const body = req.body || {};
    const name = String(body.name || '').trim().slice(0, 80);
    const phone = String(body.phone || '').trim().slice(0, 24);
    const address = String(body.address || '').trim().slice(0, 300);
    const notes = String(body.notes || '').trim().slice(0, 250);
    const items = Array.isArray(body.items) ? body.items.slice(0, 30) : [];
    if (!name || !phone || !address || !items.length) {
      return res.status(400).json({ error: 'Name, phone, address, and at least one item are required.' });
    }

    const itemText = items.map((item, index) => {
      const itemName = String(item.name || '').trim().slice(0, 120) || `SHIFT item ${index + 1}`;
      const color = String(item.color || 'Not specified').trim().slice(0, 50);
      const size = String(item.size || 'Not specified').trim().slice(0, 20);
      const quantity = Math.min(99, Math.max(1, Number(item.quantity) || 1));
      return `${index + 1}) ${itemName} | Color: ${color} | Size: ${size} | Qty: ${quantity}`;
    }).join('\n');

    const orderDetails = [
      `Customer: ${name}`,
      `Phone: ${phone}`,
      `Delivery address: ${address}`,
      notes ? `Notes: ${notes}` : '',
      'Items:', itemText,
      `Total shown: ${String(body.total || 'Not provided').slice(0, 40)}`
    ].filter(Boolean).join('\n').slice(0, 1000);

    const apiResponse = await fetch(`https://graph.facebook.com/v21.0/${phoneNumberId.value()}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${whatsappToken.value()}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: destination.value(),
        type: 'template',
        template: {
          name: templateName.value(),
          language: { code: templateLanguage.value() },
          components: [{
            type: 'body',
            parameters: [{ type: 'text', text: orderDetails }]
          }]
        }
      })
    });

    if (!apiResponse.ok) {
      const detail = await apiResponse.text();
      console.error('WhatsApp Cloud API rejected SHIFT order:', detail);
      return res.status(502).json({ error: 'WhatsApp could not accept this order. Check the Cloud API template and credentials.' });
    }

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('SHIFT order function failed:', error);
    return res.status(500).json({ error: 'Could not send order.' });
  }
});
