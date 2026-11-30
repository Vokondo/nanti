// =====================================================================
//  One car: car.html?model=<model>&car=<n>
//  Left: the car with its name and day rate. Right: a mosaic of 5 photos and a
//  Details panel with "Book this car".
//  Photos: images/vehicle-<model>-<n>.jpg is the main one; add up to four
//  more as vehicle-<model>-<n>-2.jpg … -5.jpg. Mosaic tiles without a photo
//  show crops of the main one. Clicking a photo shows it large on the left.
// =====================================================================

const params = new URLSearchParams(location.search);
const model = VEHICLES.find(v => v.id === params.get('model'));
const carNo = parseInt(params.get('car'), 10) || 1;
const units = model ? (UNITS[model.id] || []) : [];
const car = units[carNo - 1] || null;
const $ = id => document.getElementById(id);


function showNotFound() {
  document.title = 'Vehicle not found — Nanti';
  $('carTitle').textContent = 'Vehicle not found';
  $('carRate').innerHTML = '<a class="text-link" href="vehicles.html">See all vehicles</a>';
  document.querySelector('.car-rate-note').remove();
  $('carSide').remove();
}

// Resolves with the src if the image loads, else null.
const tryImage = src => new Promise(res => {
  const img = new Image();
  img.onload = () => res(src);
  img.onerror = () => res(null);
  img.src = src;
});

const setImg = (el, src, alt) => { el.innerHTML = `<img src="${src}" alt="${alt}" decoding="async" />`; };

function showMain(src, alt) {
  setImg($('carMain'), src, alt);
  $('carMosaic').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.src === src));
}

// crops of the main photo, used for mosaic tiles that have no photo of their own
const CROPS = ['front', 'wheel', 'rear', 'side', 'whole'];

async function loadPhotos(name) {
  const base = `images/vehicle-${model.id}-${carNo}`;
  $('carMain').innerHTML = `<span class="ph-label">vehicle-${model.id}-${carNo}.jpg<br />1600 × 1000</span>`;
  const files = [`${base}.jpg`, ...[2, 3, 4, 5].map(n => `${base}-${n}.jpg`)];
  const found = (await Promise.all(files.map(tryImage))).filter(Boolean);
  const own = found.length;                      // the car's own photos
  if (!own) {
    const modelPhoto = await tryImage(`images/vehicle-${model.id}.jpg`);
    if (modelPhoto) found.push(modelPhoto);
  }
  if (!found.length) return;                     // keep the placeholder
  showMain(found[0], name);

  // mosaic: 5 tiles; the car's photos first, the rest are crops of the main photo
  const tiles = Array.from({ length: 5 }, (_, i) => found[i]
    ? { src: found[i], real: i < own }
    : { src: found[0], crop: CROPS[i] });
  if (own < 2) tiles.forEach((t, i) => { t.crop = t.crop || CROPS[i]; t.real = false; });   // one photo only: all crops
  $('carMosaic').innerHTML = tiles.map((t, i) => t.real
    ? `<button type="button" class="car-tile media" data-src="${t.src}" aria-label="Photo ${i + 1}: show larger"><img src="${t.src}" alt="" decoding="async" /></button>`
    : `<div class="car-tile media crop-${t.crop}" aria-hidden="true"><img src="${t.src}" alt="" decoding="async" /></div>`).join('');
  $('carMosaic').classList.toggle('is-crops', own < 2);
  showMain(found[0], name);
}

$('carMosaic').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) showMain(b.dataset.src, `${car.year} ${model.name}`);
});

// ---------- tabs ----------
const tabs = [...document.querySelectorAll('.car-tabs [role="tab"]')];
function selectTab(tab) {
  tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute('aria-selected', on);
    t.tabIndex = on ? 0 : -1;
    $(t.getAttribute('aria-controls')).hidden = !on;
  });
}
document.querySelector('.car-tabs').addEventListener('click', e => {
  const t = e.target.closest('[role="tab"]');
  if (t) selectTab(t);
});
document.querySelector('.car-tabs').addEventListener('keydown', e => {
  const shown = tabs.filter(t => !t.hidden);
  const i = shown.indexOf(document.activeElement);
  if (i < 0) return;
  const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  e.preventDefault();
  const next = shown[(i + step + shown.length) % shown.length];
  next.focus();
  selectTab(next);
});

function renderCar() {
  const name = `${car.year} ${model.name}`;
  document.title = `${name} — Nanti`;
  $('carTitle').textContent = name;
  $('carRate').textContent = cedi(car.price);

  const rows = list => list.filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');

  // Details: what it's good for, then the car itself
  $('carGood').textContent = model.best;
  $('carSpecs').innerHTML = rows([
    ['Seats', model.seats],
    ['Bags', model.bags],
    ['Year', car.year],
    ['Colour', car.colour],
    ['Transmission', car.transmission || model.transmission],
    ['Pickup area', car.area],
  ]);

  $('carBook').href = `book.html?model=${model.id}&car=${carNo}`;
  loadPhotos(name);
}

if (model && car) renderCar(); else showNotFound();
