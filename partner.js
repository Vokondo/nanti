// =====================================================================
//  Partner page: the "Apply" / "Talk to us" buttons open WhatsApp
//  with a starter message (number is in config.js).
// =====================================================================

document.querySelectorAll('[data-wa]').forEach(a => {
  a.href = `https://wa.me/${NANTI_WHATSAPP}?text=${encodeURIComponent(a.dataset.wa)}`;
});
