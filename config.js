// =====================================================================
//  Nanti site settings, shared by every page.
// =====================================================================

// WhatsApp number that receives bookings and partner applications:
// country code + number, no "+" or spaces. e.g. '233241234567'
const NANTI_WHATSAPP = '233000000000';

// Opens WhatsApp with a ready-to-send message to Nanti.
function sendToWhatsApp(message) {
  window.open(`https://wa.me/${NANTI_WHATSAPP}?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
}
