// =====================================================================
//  Nanti vehicle listing + booking
//  Edit the VEHICLES list to change what's shown. Prices are GH₵ per day.
//  Photos: put images/vehicle-<id>.jpg in the images folder (1600 × 1000).
// =====================================================================

// The WhatsApp number that receives bookings is set in config.js (NANTI_WHATSAPP).

const VEHICLES = [
  { id: 'corolla',  name: 'Toyota Corolla',       type: 'car',     typeLabel: 'Saloon car',     seats: 4,  bags: 2,  ac: true, price: 600,  tag: 'Airport favourite', best: 'Airport pickups, business trips and errands around town.' },
  { id: 'prado',    name: 'Toyota Prado',          type: 'suv',     typeLabel: 'SUV',            seats: 7,  bags: 4,  ac: true, price: 1800, tag: 'Executive',         best: 'VIP guests, wedding couples and trips on rough roads.' },
  { id: 'hiace',    name: 'Toyota Hiace',          type: 'minibus', typeLabel: 'Minibus',        seats: 15, bags: 10, ac: true, price: 1400, tag: 'Most booked',       best: 'Family outings, church groups and airport group transfers.' },
  { id: 'sprinter', name: 'Mercedes Sprinter',     type: 'minibus', typeLabel: 'Executive van',  seats: 18, bags: 12, ac: true, price: 1900, tag: null,                best: 'Conferences, corporate shuttles and wedding guests.' },
  { id: 'coaster',  name: 'Toyota Coaster',        type: 'bus',     typeLabel: 'Midi bus',       seats: 30, bags: 20, ac: true, price: 2500, tag: null,                best: 'Organization trips, large church events and staff outings.' },
  { id: 'coach',    name: 'Yutong Coach',          type: 'bus',     typeLabel: 'Coach',          seats: 50, bags: 40, ac: true, price: 4500, tag: 'Long distance',     best: 'Inter-city tours and big conference delegations.' },
  // The home page shows the first 6 above; the full list is on vehicles.html.
  { id: 'elantra',  name: 'Hyundai Elantra',       type: 'car',     typeLabel: 'Saloon car',     seats: 4,  bags: 2,  ac: true, price: 650,  tag: null,                best: 'Everyday hire, shopping runs and short city trips.' },
  { id: 'camry',    name: 'Toyota Camry',          type: 'car',     typeLabel: 'Executive car',  seats: 4,  bags: 3,  ac: true, price: 900,  tag: 'Executive',         best: 'Client pickups, business meetings and hotel transfers.' },
  { id: 'fortuner', name: 'Toyota Fortuner',       type: 'suv',     typeLabel: 'SUV',            seats: 7,  bags: 4,  ac: true, price: 1500, tag: null,                best: 'Family trips and journeys outside the city.' },
  { id: 'landcruiser', name: 'Toyota Land Cruiser V8', type: 'suv', typeLabel: 'Luxury SUV',     seats: 7,  bags: 5,  ac: true, price: 2800, tag: 'VIP',               best: 'Dignitaries, bridal cars and premium airport arrivals.' },
  { id: 'urvan',    name: 'Nissan Urvan',          type: 'minibus', typeLabel: 'Minibus',        seats: 15, bags: 10, ac: true, price: 1300, tag: null,                best: 'Staff shuttles, youth groups and day trips.' },
  { id: 'rosa',     name: 'Mitsubishi Rosa',       type: 'bus',     typeLabel: 'Midi bus',       seats: 29, bags: 20, ac: true, price: 2400, tag: null,                best: 'Wedding guests, organization outings and church events.' },
];

const cedi = n => 'GH₵ ' + Number(n).toLocaleString('en-GH');
const grid = document.getElementById('vehicleGrid');
const filters = document.getElementById('vehicleFilters');
// Home page: data-limit="6" on the grid. Listing page: no limit, plus sort / seats / count controls.
const LIMIT = parseInt(grid.dataset.limit, 10) || Infinity;
const sortSel = document.getElementById('vehicleSort');
const seatsSel = document.getElementById('vehicleSeats');
const countEl = document.getElementById('vehicleCount');
const viewAll = document.getElementById('viewAllVehicles');
// Listing page: data-page-size="6" splits the list into pages with Previous / Next buttons.
const PAGE_SIZE = parseInt(grid.dataset.pageSize, 10) || 0;
const pager = document.getElementById('vehiclePager');
let page = 0;
let activeFilter = new URLSearchParams(location.search).get('type') || 'all';

function renderVehicles(filter = activeFilter, keepPage = false) {
  if (filter !== activeFilter || !keepPage) page = 0;
  activeFilter = filter;
  const minSeats = seatsSel ? parseInt(seatsSel.value, 10) || 0 : 0;
  let list = VEHICLES.filter(v => (filter === 'all' || v.type === filter) && v.seats >= minSeats);
  if (sortSel) {
    const by = sortSel.value;
    if (by === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    if (by === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    if (by === 'seats-desc') list = [...list].sort((a, b) => b.seats - a.seats);
  }
  const total = list.length;
  list = list.slice(0, LIMIT);
  if (countEl) countEl.textContent = `${total} vehicle${total === 1 ? '' : 's'}`;
  if (PAGE_SIZE) {
    const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    page = Math.min(page, pages - 1);
    const start = page * PAGE_SIZE;
    list = list.slice(start, start + PAGE_SIZE);
    if (countEl && total) countEl.textContent = `Showing ${start + 1}–${start + list.length} of ${total} vehicle${total === 1 ? '' : 's'}`;
    if (pager) {
      pager.hidden = pages < 2;
      document.getElementById('pagerInfo').textContent = `Page ${page + 1} of ${pages}`;
      document.getElementById('pagerPrev').disabled = page === 0;
      document.getElementById('pagerNext').disabled = page >= pages - 1;
    }
  }
  if (viewAll) {
    viewAll.href = 'vehicles.html' + (filter === 'all' ? '' : `?type=${filter}`);
  }
  if (!list.length) {
    grid.innerHTML = '<p class="vehicles-empty">No vehicles match those filters. Try fewer seats or another type.</p>';
    return;
  }
  grid.innerHTML = list.map(v => `
    <article class="vcard">
      <div class="media">
        <span class="ph-label">vehicle-${v.id}.jpg<br />1600 × 1000</span>
        <img src="images/vehicle-${v.id}.jpg" alt="${v.name}" loading="lazy" decoding="async" onerror="this.remove()" />
      </div>
      <div class="vcard-body">
        <div>
          <h3>${v.name}</h3>
          <p class="vcard-meta"><span>${v.typeLabel} · ${v.seats} seats</span><span class="vcard-price"><strong>${cedi(v.price)}</strong>/day</span></p>
        </div>
        <button class="btn btn-accent" data-book="${v.id}">Book now</button>
      </div>
    </article>`).join('');
}

function setChip(filter) {
  filters.querySelectorAll('.chip').forEach(c => {
    const on = c.dataset.filter === filter;
    c.classList.toggle('is-on', on);
    c.setAttribute('aria-pressed', on);
  });
}
filters.addEventListener('click', e => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  setChip(chip.dataset.filter);
  renderVehicles(chip.dataset.filter);
});
sortSel?.addEventListener('change', () => renderVehicles());
function goToPage(delta) {
  page += delta;
  renderVehicles(activeFilter, true);
  const top = document.getElementById('vehicleFilters').getBoundingClientRect().top + scrollY - 100;
  scrollTo({ top, behavior: 'smooth' });
}
document.getElementById('pagerPrev')?.addEventListener('click', () => goToPage(-1));
document.getElementById('pagerNext')?.addEventListener('click', () => goToPage(1));
seatsSel?.addEventListener('change', () => renderVehicles());
if (!filters.querySelector(`[data-filter="${activeFilter}"]`)) activeFilter = 'all';
setChip(activeFilter);

// ---------- booking dialog ----------
const dialog = document.getElementById('bookingDialog');
const form = document.getElementById('bookingForm');
const totalEl = document.getElementById('bookingTotal');
let current = null;

function updateTotal() {
  if (!current) return;
  const days = Math.max(1, parseInt(form.days.value, 10) || 1);
  totalEl.textContent = cedi(current.price * days);
}

function openBooking(id) {
  current = VEHICLES.find(v => v.id === id);
  if (!current) return;
  document.getElementById('bookingTitle').textContent = 'Book the ' + current.name;
  document.getElementById('bookingMeta').textContent =
    `${current.typeLabel} · ${current.seats} seats · ${cedi(current.price)} / day with driver`;
  form.passengers.max = current.seats;
  if (+form.passengers.value > current.seats) form.passengers.value = current.seats;
  const today = new Date();
  const iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  form.date.min = iso;
  if (!form.date.value) form.date.value = iso;
  updateTotal();
  dialog.showModal();
  document.body.classList.add('no-scroll');
}

function unlockScroll() { document.body.classList.remove('no-scroll'); }
function closeBooking() {
  dialog.close();
  unlockScroll();
}
dialog.addEventListener('close', unlockScroll);   // also covers the Esc key
dialog.addEventListener('cancel', unlockScroll);
dialog.addEventListener('click', e => { if (e.target === dialog) closeBooking(); }); // click on backdrop
document.getElementById('bookingClose').addEventListener('click', closeBooking);
grid.addEventListener('click', e => {
  const btn = e.target.closest('[data-book]');
  if (btn) openBooking(btn.dataset.book);
});
form.days.addEventListener('input', updateTotal);

form.addEventListener('submit', e => {
  e.preventDefault();
  const f = form;
  const days = Math.max(1, parseInt(f.days.value, 10) || 1);
  const msg = [
    `Hello Nanti, I'd like to book the ${current.name} (${current.typeLabel}, ${current.seats} seats).`,
    ``,
    `Trip type: ${f.tripType.value}`,
    `Date: ${f.date.value} at ${f.time.value}`,
    `Days: ${days}`,
    `Passengers: ${f.passengers.value}`,
    `Pickup: ${f.pickup.value}`,
    `Destination: ${f.destination.value}`,
    ``,
    `Name: ${f.name.value}`,
    `Phone: ${f.phone.value}`,
    `Estimated total: ${cedi(current.price * days)}`,
  ].join('\n');
  sendToWhatsApp(msg);
  closeBooking();
});

renderVehicles();
