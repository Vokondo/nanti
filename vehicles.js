// =====================================================================
//  Nanti vehicle listing (home page and vehicles.html).
//  The vehicle list itself is in vehicle-data.js.
//  "Book now" opens the model's page: vehicle.html?id=<model>.
// =====================================================================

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
  let start = 0;
  if (PAGE_SIZE) {
    const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    page = Math.min(page, pages - 1);
    start = page * PAGE_SIZE;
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
  grid.innerHTML = list.map((v, i) => `
    <a class="ride-card" href="vehicle.html?id=${v.id}">
      <div class="ride-card-text">
        <span class="ride-go" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></span>
        <span class="ride-num">${String(start + i + 1).padStart(2, '0')}</span>
        <h3>${v.name}</h3>
        <p>${v.typeLabel} · ${v.seats} seats<br />From ${cedi(v.price)}/day</p>
      </div>
      <div class="ride-card-art media">
        <span class="ph-label">vehicle-${v.id}.jpg</span>
        <img src="images/vehicle-${v.id}.jpg" alt="${v.name}" loading="lazy" decoding="async" onerror="this.remove()" />
      </div>
    </a>`).join('');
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

renderVehicles();
