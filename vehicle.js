// =====================================================================
//  One vehicle model page: vehicle.html?id=<model>
//  Shows the model and the actual cars under it (from vehicle-data.js).
//  "View car" opens that car's photos and details: car.html?model=<model>&car=<n>,
//  which links on to its booking page.
// =====================================================================

const model = VEHICLES.find(v => v.id === new URLSearchParams(location.search).get('id'));
const units = model ? (UNITS[model.id] || []) : [];
const unitGrid = document.getElementById('unitGrid');

// A car's own photo is images/vehicle-<model>-<n>.jpg; without one, show the model photo.
function carPhoto(file, fallback, alt) {
  const swap = fallback
    ? `if(this.dataset.f){this.remove()}else{this.dataset.f=1;this.src='images/${fallback}'}`
    : 'this.remove()';
  return `<span class="ph-label">${file}<br />1600 × 1000</span>
        <img src="images/${file}" alt="${alt}" loading="lazy" decoding="async" onerror="${swap}" />`;
}

function renderModel() {
  if (!model) {
    document.title = 'Vehicle not found — Nanti';
    document.getElementById('modelName').textContent = 'Vehicle not found';
    document.getElementById('modelBest').innerHTML = 'This vehicle isn’t listed. <a class="text-link" href="vehicles.html">See all vehicles</a>.';
    document.getElementById('modelFacts').remove();
    document.getElementById('vehicles').remove();
    return;
  }
  document.title = `${model.name} for hire — Nanti`;
  document.getElementById('modelName').textContent = model.name;
  document.getElementById('modelBest').textContent = model.best;
  document.getElementById('modelFacts').innerHTML = `
    <div><dt>Seats</dt><dd>${model.seats}</dd></div>
    <div><dt>Bags</dt><dd>${model.bags}</dd></div>
    <div><dt>From</dt><dd>${cedi(model.price).replace(' ', '&nbsp;')}<span>/day</span></dd></div>
    <div><dt>Available</dt><dd>${units.length}</dd></div>`;

  unitGrid.innerHTML = units.map((u, i) => `
    <a class="ride-card" href="car.html?model=${model.id}&amp;car=${i + 1}">
      <div class="ride-card-text">
        <span class="ride-go" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16"><path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></span>
        <span class="ride-num">${String(i + 1).padStart(2, '0')}</span>
        <h3>${u.year} ${model.name}</h3>
        <p>${u.colour} · ${u.area}<br />${cedi(u.price)}/day</p>
      </div>
      <div class="ride-card-art media">
        ${carPhoto(`vehicle-${model.id}-${i + 1}.jpg`, `vehicle-${model.id}.jpg`, `${u.year} ${model.name}, ${u.colour.toLowerCase()}`)}
      </div>
    </a>`).join('');
}

renderModel();
