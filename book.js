// =====================================================================
//  Booking page: book.html?model=<model>&car=<n>
//  Shows the chosen car (from vehicle-data.js), handles the route (one way or
//  round trip; each leg with its own cities and up to 5 stops), keeps the
//  summary and total up to date,
//  and sends the request on WhatsApp.
// =====================================================================

const params = new URLSearchParams(location.search);
const model = VEHICLES.find(v => v.id === params.get('model'));
const carNo = parseInt(params.get('car'), 10) || 1;            // 1-based, as in the photo names
const car = model ? (UNITS[model.id] || [])[carNo - 1] : null;

const form = document.getElementById('bookingForm');
const $ = id => document.getElementById(id);
let lastMessage = '';

function showNotFound() {
  document.title = 'Vehicle not found — Nanti';
  $('bookTitle').textContent = 'Vehicle not found';
  $('bookMeta').innerHTML = 'This car isn’t listed. <a class="text-link" href="vehicles.html">See all vehicles</a>.';
  $('bookGrid').remove();
}

const days = () => Math.max(1, parseInt(form.days.value, 10) || 1);

// "Sat 6 Dec" or "Sat 6 – Mon 8 Dec"
function tripDates() {
  if (!form.date.value) return 'Choose a date';
  const start = new Date(form.date.value + 'T00:00');
  const end = new Date(start); end.setDate(start.getDate() + days() - 1);
  const fmt = (d, month) => d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', ...(month ? { month: 'short' } : {}) });
  if (days() === 1) return fmt(start, true);
  return `${fmt(start, start.getMonth() !== end.getMonth())} – ${fmt(end, true)}`;
}

// ---------- route: one way / round trip, cities, stops ----------
const MAX_STOPS = 5;
const roundTrip = () => form.journey.value === 'Round trip';
const fmtDay = iso => new Date(iso + 'T00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const stopCount = n => n ? `${n} stop${n > 1 ? 's' : ''}` : '';

// A list of stops (outbound or return): add up to MAX_STOPS, remove any, renumbered in order.
function stopList(listId, addId, addRowId) {
  const list = $(listId), add = $(addId), addRow = $(addRowId);
  const renumber = () => {
    [...list.children].forEach((li, i) => {
      li.querySelector('.stop-name').textContent = `Stop ${i + 1}`;
      li.querySelector('.stop-remove').setAttribute('aria-label', `Remove stop ${i + 1}`);
    });
    addRow.hidden = list.children.length >= MAX_STOPS;
  };
  add.addEventListener('click', () => {
    if (list.children.length >= MAX_STOPS) return;
    const li = document.createElement('li');
    li.className = 'route-row route-stop';
    li.innerHTML = `<span class="route-dot" aria-hidden="true"></span>
      <label><span class="stop-name"></span>
        <input type="text" placeholder="Town or address, e.g. Nkawkaw" required /></label>
      <button type="button" class="stop-remove"><span aria-hidden="true">×</span></button>`;
    list.appendChild(li);
    renumber();
    li.querySelector('input').focus();
    updateSummary();
  });
  list.addEventListener('click', e => {
    const btn = e.target.closest('.stop-remove');
    if (!btn) return;
    const li = btn.closest('li');
    const next = li.nextElementSibling || li.previousElementSibling;
    li.remove();
    renumber();
    updateSummary();
    (next ? next.querySelector('input') : add).focus();   // keep focus nearby
  });
  return { values: () => [...list.querySelectorAll('input')].map(i => i.value.trim()).filter(Boolean) };
}
const outStops = stopList('stops', 'addStop', 'addStopRow');
const retStops = stopList('returnStops', 'addReturnStop', 'addReturnStopRow');

const place = (spot, town) => [spot.trim(), town.trim()].filter(Boolean).join(', ');

// "Accra to Tamale, 4 stops" (outbound) and "Tamale to Accra, 2 stops" (return)
function legLine(from, to, stops) {
  from = from.trim(); to = to.trim();
  if (!from && !to) return 'Add your route';
  return [`${from || '…'} to ${to || '…'}`, stopCount(stops.length)].filter(Boolean).join(', ');
}

// The return starts where the trip ends; it ends back at the pickup unless changed.
let retToEdited = false;
function syncReturnEnds() {
  $('retStart').textContent = place(form.destination.value, form.toCity.value) || 'your destination';
  if (!retToEdited) {
    form.retToCity.value = form.fromCity.value.trim();
    form.retDropoff.value = form.pickup.value.trim();
  }
}

// Days follow the two dates on a round trip
function daysFromDates() {
  if (!form.returnDate.value || !form.date.value) return;
  const span = Math.round((new Date(form.returnDate.value) - new Date(form.date.value)) / 864e5) + 1;
  if (span >= 1) form.days.value = span;
}

function syncJourney() {
  const rt = roundTrip();
  $('returnFields').hidden = !rt;
  $('returnFields').disabled = !rt;      // a one-way trip ignores the return fields
  $('returnWhen').hidden = !rt;
  form.returnDate.disabled = form.returnTime.disabled = !rt;
  $('daysField').hidden = rt;            // on a round trip the dates set the days
  $('whenFields').classList.toggle('is-return', rt);
  $('sumReturnRow').hidden = !rt;
  form.returnDate.min = form.date.value || form.date.min;
  if (rt) {
    if (!form.returnDate.value || form.returnDate.value < form.date.value) form.returnDate.value = form.date.value;
    daysFromDates();
  }
  syncReturnEnds();
}

form.addEventListener('input', e => {
  if (['fromCity', 'pickup', 'toCity', 'destination'].includes(e.target.name)) syncReturnEnds();
  if (['retToCity', 'retDropoff'].includes(e.target.name)) retToEdited = true;
});
form.addEventListener('change', e => {
  if (e.target.name === 'journey' || e.target.name === 'date') syncJourney();
  if (e.target.name === 'returnDate') daysFromDates();
  updateSummary();
});

function updateSummary() {
  $('sumRoute').textContent = legLine(form.fromCity.value, form.toCity.value, outStops.values());
  $('sumReturn').textContent = legLine(form.toCity.value, form.retToCity.value, retStops.values());
  $('sumDays').textContent = days();
  $('sumDates').textContent = tripDates();
  document.querySelectorAll('.js-total').forEach(t => { t.textContent = cedi(car.price * days()); });
}

function renderCar() {
  const name = `${car.year} ${model.name}`;
  document.title = `Book the ${name} — Nanti`;
  $('bookTitle').textContent = `Book the ${name}`;
  $('bookMeta').textContent = `${car.colour} · ${car.area} · ${model.typeLabel} · ${model.seats} seats, with a trained driver`;
  $('sumName').textContent = name;
  $('sumMeta').textContent = [car.colour, car.plate, `${model.seats} seats`].filter(Boolean).join(' · ');
  $('sumChange').href = `vehicle.html?id=${model.id}`;
  $('sumRate').textContent = `${cedi(car.price)}/day`;
  // the car's own photo, else the model photo
  $('sumArt').innerHTML = `<span class="ph-label">vehicle-${model.id}-${carNo}.jpg<br />1600 × 1000</span>
    <img src="images/vehicle-${model.id}-${carNo}.jpg" alt="${name}" decoding="async"
      onerror="if(this.dataset.f){this.remove()}else{this.dataset.f=1;this.src='images/vehicle-${model.id}.jpg'}" />`;

  form.passengers.max = model.seats;
  const today = new Date();
  const iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  form.date.min = iso;
  if (!form.date.value) form.date.value = iso;
  syncJourney();
  updateSummary();
}

form.addEventListener('input', updateSummary);

form.addEventListener('submit', e => {
  e.preventDefault();
  const f = form;
  const name = `${car.year} ${model.name}`;
  const stops = outStops.values();
  const rStops = retStops.values();
  const rt = roundTrip();
  const rows = [
    ['Car', `${name} (${car.colour}, ${car.area})`],
    ...(car.plate ? [['Plate', car.plate]] : []),
    ['Trip type', f.tripType.value],
    ['Journey', rt ? 'Round trip' : 'One way'],
    ['Date', `${tripDates()}, pickup at ${f.time.value}`],
    ['Days', days()],
    ['Passengers', f.passengers.value],
    ['From', place(f.pickup.value, f.fromCity.value)],
    ...stops.map((s, i) => [`Stop ${i + 1}`, s]),
    ['To', place(f.destination.value, f.toCity.value)],
    ...(rt ? [
      ['Return', `${fmtDay(f.returnDate.value)}, pickup at ${f.returnTime.value}`],
      ['Return from', place(f.destination.value, f.toCity.value)],
      ...rStops.map((s, i) => [`Return stop ${i + 1}`, s]),
      ['Return to', place(f.retDropoff.value, f.retToCity.value)],
    ] : []),
    ['Name', f.name.value],
    ['Phone', f.phone.value],
    ...(f.notes.value.trim() ? [['Notes', f.notes.value.trim()]] : []),
    ['Estimated total', cedi(car.price * days())],
  ];
  lastMessage = [
    `Hello Nanti, I'd like to book the ${name} (${car.colour}, ${car.area}; ${model.typeLabel}, ${model.seats} seats).`,
    ...(car.plate ? [`Plate: ${car.plate}`] : []),
    ``,
    `Trip type: ${f.tripType.value}`,
    `Journey: ${rt ? 'Round trip' : 'One way'}`,
    `Date: ${tripDates()} ${new Date(f.date.value + 'T00:00').getFullYear()}, pickup at ${f.time.value}`,
    `Days: ${days()}`,
    `Passengers: ${f.passengers.value}`,
    ``,
    `From: ${place(f.pickup.value, f.fromCity.value)}`,
    ...stops.map((s, i) => `Stop ${i + 1}: ${s}`),
    `To: ${place(f.destination.value, f.toCity.value)}`,
    ...(rt ? [
      ``,
      `Return: ${fmtDay(f.returnDate.value)}, pickup at ${f.returnTime.value}`,
      `Return from: ${place(f.destination.value, f.toCity.value)}`,
      ...rStops.map((s, i) => `Return stop ${i + 1}: ${s}`),
      `Return to: ${place(f.retDropoff.value, f.retToCity.value)}`,
    ] : []),
    ...(f.notes.value.trim() ? [``, `Notes: ${f.notes.value.trim()}`] : []),
    ``,
    `Name: ${f.name.value}`,
    `Phone: ${f.phone.value}`,
    `Estimated total: ${cedi(car.price * days())}`,
  ].join('\n');
  sendToWhatsApp(lastMessage);

  // confirmation on the page
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  $('doneRows').innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('');
  $('bookGrid').hidden = true;
  $('bookDone').hidden = false;
  if (typeof lenis !== 'undefined' && lenis) lenis.scrollTo(0); else scrollTo({ top: 0, behavior: 'smooth' });
});

$('resend').addEventListener('click', () => sendToWhatsApp(lastMessage));

if (model && car) renderCar(); else showNotFound();
