// =====================================================================
//  Contact page: the message form opens WhatsApp with the details
//  filled in (number is in config.js).
// =====================================================================

document.getElementById('contactWhatsApp').href = `https://wa.me/${NANTI_WHATSAPP}`;

document.getElementById('contactForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  sendToWhatsApp([
    `Hello Nanti, I have a question about: ${f.topic.value}`,
    ``,
    f.message.value.trim(),
    ``,
    `Name: ${f.name.value}`,
    `Phone: ${f.phone.value}`,
  ].join('\n'));
});
