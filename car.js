// =====================================================================
//  One car: car.html?model=<model>&car=<n>
//  Photo-led: sticky bar (name, sections, Book), the name, photo cards for
//  four angles (side, front, back, interior), this exact car,
//  then the terms and similar cars.
//  Photos: four per car, images/vehicle-<model>-<n>-side.jpg, -front, -back,
//  -interior. A missing photo shows its file name; a missing side photo is
//  replaced by the model photo, labelled as a sample.
//  Arrows, a count and thumbnails appear only when there are several photos.
// =====================================================================

const params = new URLSearchParams(location.search);
const model = VEHICLES.find(v => v.id === params.get('model'));
const carNo = parseInt(params.get('car'), 10) || 1;
const units = model ? (UNITS[model.id] || []) : [];
const car = units[carNo - 1] || null;
const $ = id => document.getElementById(id);


function showNotFound() {
  document.title = 'Vehicle not found — Nanti';
  $('overview').hidden = false;
  $('carTitle').textContent = 'Vehicle not found';
  $('carFacts').outerHTML = '<p class="car-missing"><a class="text-link" href="vehicles.html">See all vehicles</a></p>';
  document.querySelectorAll('.car-sub, .car-photos, .car-exact, .car-faq, .car-similar').forEach(el => el.remove());
}

// Resolves with the src if the image loads, else null.
const tryImage = src => new Promise(res => {
  const img = new Image();
  img.onload = () => res(src);
  img.onerror = () => res(null);
  img.src = src;
});

// Each car has four photos, in this order: images/vehicle-<model>-<n>-side.jpg,
// then -front, -back and -interior.
const ANGLES = ['Side', 'Front', 'Back', 'Interior'];

// Photo cards: always four, one per angle. A card with its photo is a button that
// opens the full-screen viewer; a card still waiting for its photo shows the file name.
// Missing side photo: the model photo stands in, labelled as a sample.
async function loadPhotos(name) {
  const bento = $('carBento');
  const file = angle => `vehicle-${model.id}-${carNo}-${angle.toLowerCase()}.jpg`;
  const loaded = await Promise.all(ANGLES.map(angle => tryImage(`images/${file(angle)}`)));
  const own = loaded.filter(Boolean).length;
  // The first Corolla has AI-generated sample photos for now.
  const samples = model.id === 'corolla' && carNo === 1
    ? await Promise.all(['side', 'front', 'rear', 'interior'].map(angle =>
      tryImage(`images/corolla-2019-sample-${angle}.jpg`)))
    : [];
  const modelPhoto = loaded[0] || samples[0] ? null : await tryImage(`images/vehicle-${model.id}.jpg`);
  if (!own) [...$('carSpecs').children].find(r => r.firstChild.textContent === 'Photos taken')?.remove();

  const photos = [];
  bento.innerHTML = ANGLES.map((angle, i) => {
    let src = loaded[i], label = angle, caption = angle;
    if (!src && samples[i]) { src = samples[i]; caption = `${angle} · AI-generated illustration`; }
    if (!src && i === 0 && modelPhoto) { src = modelPhoto; label = caption = `Sample photo of the ${model.name}`; }
    if (src) {
      photos.push({ src, caption });
      return `<button type="button" class="car-card media" data-photo="${photos.length - 1}" aria-label="${label}: view larger">
        <img src="${src}" alt="${name}, ${label.toLowerCase()}" loading="lazy" decoding="async" />
        <span class="car-card-label">${label}</span><span class="car-card-plus" aria-hidden="true">+</span>
      </button>`;
    }
    return `<div class="car-card media is-empty">
      <span class="ph-label">${angle} photo<br />${file(angle)}</span>
      <span class="car-card-label">${angle}</span>
    </div>`;
  }).join('');

  // Full-screen gallery viewer.
  const viewer = $('carViewer');
  let active = 0;
  const show = i => {
    active = (i + photos.length) % photos.length;
    $('viewerImg').src = photos[active].src;
    $('viewerImg').alt = `${name}, ${photos[active].caption.toLowerCase()}`;
    $('viewerCap').textContent = `${photos[active].caption} · ${active + 1} / ${photos.length}`;
  };
  const openViewer = i => {
    show(i);
    viewer.querySelectorAll('.car-photo-arrow').forEach(a => { a.hidden = photos.length < 2; });
    viewer.showModal();
  };

  // Desktop: one large photo with arrows above the row of thumbnails.
  // A thumbnail swaps the large photo; the large photo opens the viewer.
  // (Phones keep the stacked photos; the stage is hidden there by CSS.)
  let stage = null, current = 0;
  if (photos.length) {
    bento.insertAdjacentHTML('beforebegin', `<div class="car-stage" id="carStage">
      <button type="button" class="car-stage-view media" aria-label="View larger"><img id="stageImg" alt="" decoding="async" /></button>
      <span class="car-stage-count" id="stageCount" aria-live="polite"></span>
      <button class="car-photo-arrow car-stage-prev" type="button" data-step="-1" aria-label="Previous photo">‹</button>
      <button class="car-photo-arrow car-stage-next" type="button" data-step="1" aria-label="Next photo">›</button>
    </div>`);
    stage = $('carStage');
    bento.parentNode.classList.add('has-stage');
    bento.style.setProperty('--n', bento.children.length);
    stage.querySelectorAll('.car-photo-arrow').forEach(a => { a.hidden = photos.length < 2; });
    const setStage = i => {
      current = (i + photos.length) % photos.length;
      const img = $('stageImg');
      img.src = photos[current].src;
      img.alt = `${name}, ${photos[current].caption.toLowerCase()}`;
      $('stageCount').textContent = `${photos[current].caption} · ${current + 1} / ${photos.length}`;
      bento.querySelectorAll('button[data-photo]').forEach(b => {
        const on = Number(b.dataset.photo) === current;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-current', on ? 'true' : 'false');
      });
    };
    setStage(0);
    stage.addEventListener('click', e => {
      const step = e.target.closest('[data-step]');
      if (step) setStage(current + Number(step.dataset.step));
      else if (e.target.closest('.car-stage-view')) openViewer(current);
    });
    stage.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); setStage(current + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); setStage(current - 1); }
    });
    stage.setStage = setStage;
  }
  const stageShown = () => stage && getComputedStyle(stage).display !== 'none';

  bento.addEventListener('click', e => {
    const b = e.target.closest('button[data-photo]');
    if (!b) return;
    if (stageShown()) stage.setStage(Number(b.dataset.photo));
    else openViewer(Number(b.dataset.photo));
  });
  viewer.addEventListener('click', e => {
    const step = e.target.closest('[data-step]');
    if (step) show(active + Number(step.dataset.step));
    else if (e.target === viewer || e.target.id === 'viewerClose') viewer.close();
  });
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') show(active + 1);
    if (e.key === 'ArrowLeft') show(active - 1);
  });
}

// Similar cars: the other cars of this model, then cars of the same type (up to 4)
function renderSimilar() {
  const card = (m, u, i, n) => `
    <a class="ride-card" href="car.html?model=${m.id}&amp;car=${i + 1}">
      <div class="ride-card-text">
        <span class="ride-go" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></span>
        <span class="ride-num">${String(n + 1).padStart(2, '0')}</span>
        <h3>${u.year} ${m.name}</h3>
        <p>${u.colour} · ${u.area}<br />${cedi(u.price)}/day</p>
      </div>
      <div class="ride-card-art media">
        <span class="ph-label">vehicle-${m.id}.jpg</span>
        <img src="images/vehicle-${m.id}.jpg" alt="${u.year} ${m.name}" loading="lazy" decoding="async" onerror="this.remove()" />
      </div>
    </a>`;
  const picks = units.map((u, i) => [model, u, i]).filter(([, , i]) => i !== carNo - 1);
  VEHICLES.filter(m => m.id !== model.id && m.type === model.type)
    .forEach(m => (UNITS[m.id] || []).slice(0, 1).forEach((u, i) => picks.push([m, u, i])));
  const shown = picks.slice(0, 4);
  if (!shown.length) return;
  $('similarGrid').innerHTML = shown.map(([m, u, i], n) => card(m, u, i, n)).join('');
  $('carSimilar').hidden = false;
}

function renderCar() {
  const name = `${car.year} ${model.name}`;
  const rate = cedi(car.price);
  const bookHref = `book.html?model=${model.id}&car=${carNo}`;
  document.title = `${name} — Nanti`;

  const rows = list => list.filter(([, v]) => v !== undefined && v !== '')
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  const list = items => items.map(x => `<li>${x}</li>`).join('');

  // sticky bar and the name with its quiet line of facts ("SUV /Type")
  $('carSubName').textContent = name;
  $('carSubRate').textContent = rate;
  $('carName').textContent = name;   // for screen readers; the name shows in the sticky bar

  // specifications of this exact car (the plate also goes in the booking message)
  $('carSpecs').innerHTML = rows([
    ['Seats', model.seats],
    ['Bags', model.bags],
    ['Transmission', car.transmission || model.transmission],
    ['Colour', car.colour],
    ['Year', car.year],
    ['Plate number', car.plate],
    ['Pickup area', car.area],
    ['Photos taken', car.photosTaken],
  ]);

  // rental terms: included, rules, hours and deposit, cancellation (text set in vehicle-data.js)
  $('carIncluded').innerHTML = list(CAR_PAGE.included);
  $('carRules').innerHTML = list(CAR_PAGE.rules);
  $('carTerms').innerHTML = rows(CAR_PAGE.terms);
  $('carCancel').textContent = CAR_PAGE.cancellation;

  $('carBook').href = bookHref;

  renderSimilar();
  loadPhotos(name);
}

if (model && car) renderCar(); else showNotFound();
