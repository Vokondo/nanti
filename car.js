// =====================================================================
//  One car: car.html?model=<model>&car=<n>
//  Photo-led: sticky bar (name, sections, Book), the name, photo cards for
//  every angle (front, side, back, dashboard, seats, boot), this exact car,
//  then the terms and similar cars.
//  Photos: images/vehicle-<model>-<n>.jpg (front), then -2 side, -3 back,
//  -4 dashboard, -5 seats, -6 boot. Only photos that exist are shown; with none,
//  the model photo is used and labelled as a sample.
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

// Each car's photos, in this order (file -1 is the front, -2 the side, and so on).
const ANGLES = ['Front', 'Side', 'Back', 'Dashboard', 'Seats', 'Boot'];

// Photo cards: six slots, one per angle. A slot with its photo is a button that
// opens the full-screen viewer; an empty slot shows the file name to add.
// With no photos of this car at all, the Front card shows the model photo, labelled.
async function loadPhotos(name) {
  const bento = $('carBento');
  const file = n => `vehicle-${model.id}-${carNo}${n === 1 ? '' : `-${n}`}.jpg`;
  const loaded = await Promise.all(ANGLES.map((_, i) => tryImage(`images/${file(i + 1)}`)));
  const own = loaded.filter(Boolean).length;
  const sampleAngles = ['Side', 'Front', 'Back', 'Interior'];
  const samples = !own && model.id === 'corolla' && carNo === 1
    ? await Promise.all(['side', 'front', 'rear', 'interior'].map(angle =>
      tryImage(`images/corolla-2019-sample-${angle}.jpg`)))
    : [];
  const showSamples = samples.some(Boolean);
  const modelPhoto = own || showSamples ? null : await tryImage(`images/vehicle-${model.id}.jpg`);
  if (!own) [...$('carSpecs').children].find(r => r.firstChild.textContent === 'Photos taken')?.remove();

  const photos = [];
  bento.innerHTML = (showSamples ? sampleAngles : ANGLES).map((angle, i) => {
    const src = showSamples ? samples[i] : loaded[i];
    if (src) {
      photos.push({ src, caption: showSamples ? `${angle} · AI-generated illustration` : angle });
      return `<button type="button" class="car-card media" data-photo="${photos.length - 1}" aria-label="${angle}: view larger">
        <img src="${src}" alt="${name}, ${angle.toLowerCase()}" loading="lazy" decoding="async" />
        <span class="car-card-label">${angle}</span><span class="car-card-plus" aria-hidden="true">+</span>
      </button>`;
    }
    if (showSamples) return '';
    if (i === 0 && modelPhoto) {
      return `<div class="car-card media is-sample">
        <img src="${modelPhoto}" alt="Sample photo of the ${model.name}" decoding="async" />
        <span class="car-card-label">Sample photo of the ${model.name}</span>
      </div>`;
    }
    return `<div class="car-card media is-empty">
      <span class="ph-label">${angle}<br />${file(i + 1)}</span>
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
  const card = (m, u, i) => `
    <article class="vcard">
      <a class="media" href="car.html?model=${m.id}&amp;car=${i + 1}" aria-label="${u.year} ${m.name}">
        <span class="ph-label">vehicle-${m.id}.jpg<br />1600 × 1000</span>
        <img src="images/vehicle-${m.id}.jpg" alt="" loading="lazy" decoding="async" onerror="this.remove()" />
      </a>
      <div class="vcard-body">
        <div>
          <h3>${u.year} ${m.name}</h3>
          <p class="vcard-meta"><span>${u.colour} · ${u.area}</span><span class="vcard-price"><strong>${cedi(u.price)}</strong>/day</span></p>
        </div>
        <a class="btn btn-accent" href="car.html?model=${m.id}&amp;car=${i + 1}">View car</a>
      </div>
    </article>`;
  const picks = units.map((u, i) => [model, u, i]).filter(([, , i]) => i !== carNo - 1);
  VEHICLES.filter(m => m.id !== model.id && m.type === model.type)
    .forEach(m => (UNITS[m.id] || []).slice(0, 1).forEach((u, i) => picks.push([m, u, i])));
  const shown = picks.slice(0, 4);
  if (!shown.length) return;
  $('similarGrid').innerHTML = shown.map(([m, u, i]) => card(m, u, i)).join('');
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
