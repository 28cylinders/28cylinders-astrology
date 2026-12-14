/* ══════════════════════════════════════════════════════
   BIRTH CHART CALCULATOR
   - Geocodes place of birth via OpenStreetMap Nominatim (free, no key)
   - Computes the chart via circular-natal-horoscope-js, pre-bundled
     locally into vendor/circular-natal-horoscope.bundle.js (this is
     a real CommonJS/webpack package, not a browser-ready UMD build,
     and its dependency chain — moment-timezone's dynamic locale
     requires especially — is fragile to on-the-fly CDN transforms.
     Bundling it once with esbuild and vendoring the output removes
     that runtime risk entirely and keeps this site dependency-free
     at load time, same as everything else here.)
   - That library derives the correct historical timezone/UTC offset
     from lat/long + date automatically (moment-timezone + tz-lookup
     under the hood), and computes real ephemeris positions —
     nothing here is approximated except the "unknown time" path,
     which is called out explicitly in the UI.
   ══════════════════════════════════════════════════════ */

const { Origin, Horoscope } = window.CircularNatalHoroscopeJS;

// colors.js is the single source of truth for the palette (shared with
// posts.js/index.html) — swatch(key) gives back {cssVar, hex, text},
// where `text` is a WCAG-AA-safe color to pair with that swatch if it's
// ever used as a filled background. On these white cards, though, color
// only ever appears as a dot or a border — body text always stays a
// solid ink color (see ink-1/2/3 in chart.html) so legibility doesn't
// depend on which planet color happens to be involved.
// referenced directly off ASTRO_COLORS (not destructured) to avoid any
// chance of colliding with colors.js's own top-level identifiers, since
// both files run as plain scripts sharing one global scope.
function getSwatch(key){ return ASTRO_COLORS.swatch(key); }

const BODY_ORDER = ['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'];

// ── DOM ──
const knowsTime = document.getElementById('knowsTime');
const timeField = document.getElementById('timeField');
const unknownTimeNote = document.getElementById('unknownTimeNote');
const birthDate = document.getElementById('birthDate');
const birthTime = document.getElementById('birthTime');
const birthPlace = document.getElementById('birthPlace');
const findPlaceBtn = document.getElementById('findPlace');
const placeWrap = document.getElementById('placeWrap');
const placeResults = document.getElementById('placeResults');
const placeStatus = document.getElementById('placeStatus');
const calcBtn = document.getElementById('calcBtn');
const form = document.getElementById('chartForm');
const formError = document.getElementById('formError');
const results = document.getElementById('results');
const resultsNote = document.getElementById('resultsNote');
const highlightGrid = document.getElementById('highlightGrid');
const placementsList = document.getElementById('placementsList');
const housesList = document.getElementById('housesList');
const housesLabel = document.getElementById('housesLabel');
const profectionCard = document.getElementById('profectionCard');
const restoreBanner = document.getElementById('restoreBanner');
const clearSavedChartBtn = document.getElementById('clearSavedChart');

let selectedPlace = null; // { lat, lon, display_name }

// ── TIME TOGGLE ──
function syncTimeUI(){
  const known = knowsTime.checked;
  timeField.style.display = known ? '' : 'none';
  unknownTimeNote.style.display = known ? 'none' : 'block';
  birthTime.required = known;
  updateCalcBtnState();
}
knowsTime.addEventListener('change', syncTimeUI);
syncTimeUI();

function updateCalcBtnState(){
  const hasDate = !!birthDate.value;
  const hasTime = knowsTime.checked ? !!birthTime.value : true;
  calcBtn.disabled = !(hasDate && hasTime && selectedPlace);
}
birthDate.addEventListener('input', updateCalcBtnState);
birthTime.addEventListener('input', updateCalcBtnState);

// ── GEOCODING (OpenStreetMap Nominatim, free, no API key) ──
async function geocode(query){
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=6&addressdetails=1&q=${encodeURIComponent(query)}`;
  const res = await fetch(url, { headers: { 'Accept': 'application/json' } });
  if(!res.ok) throw new Error('Geocoding request failed');
  return res.json();
}

function openDropdown(){ placeResults.classList.add('open'); }
function closeDropdown(){ placeResults.classList.remove('open'); }

function renderPlaceOptions(matches){
  placeResults.innerHTML = '';
  if(!matches.length){
    placeStatus.textContent = 'No matches found — try adding a country or being more specific.';
    closeDropdown();
    return;
  }
  matches.forEach(m => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'place-option';
    btn.textContent = m.display_name;
    btn.addEventListener('click', () => {
      selectedPlace = { lat: parseFloat(m.lat), lon: parseFloat(m.lon), display_name: m.display_name };
      birthPlace.value = m.display_name;
      birthPlace.dataset.lastSelected = m.display_name;
      closeDropdown();
      placeStatus.textContent = 'Selected: ' + m.display_name;
      updateCalcBtnState();
    });
    placeResults.appendChild(btn);
  });
  placeStatus.textContent = `${matches.length} match${matches.length > 1 ? 'es' : ''} — pick the right one:`;
  openDropdown();
}

async function runSearch(){
  const query = birthPlace.value.trim();
  if(!query){ placeStatus.textContent = 'Type a place first.'; closeDropdown(); return; }
  placeStatus.textContent = 'Searching…';
  try {
    const matches = await geocode(query);
    renderPlaceOptions(matches);
  } catch(err){
    placeStatus.textContent = 'Could not reach the place lookup service. Try again in a moment.';
    closeDropdown();
  }
}

// live-as-you-type, debounced
let debounceTimer = null;
birthPlace.addEventListener('input', () => {
  // typing again after a selection invalidates it until re-picked
  if(birthPlace.value !== birthPlace.dataset.lastSelected){
    selectedPlace = null;
    updateCalcBtnState();
  }
  clearTimeout(debounceTimer);
  const query = birthPlace.value.trim();
  if(query.length < 3){ closeDropdown(); placeStatus.textContent = ''; return; }
  debounceTimer = setTimeout(runSearch, 350);
});

findPlaceBtn.addEventListener('click', runSearch);

// close dropdown when clicking outside
document.addEventListener('click', (e) => {
  if(!placeWrap.contains(e.target)) closeDropdown();
});

// ── SAVE / RESTORE LAST CHART (localStorage — scoped to this browser on
// this device only; someone else's computer has its own separate storage,
// so this never leaks across people). ──
const SAVE_KEY = 'astro-last-chart';
function saveChartToDevice({ dateValue, timeKnown, timeValue, place }){
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ dateValue, timeKnown, timeValue, place }));
  } catch(e){ /* localStorage unavailable (private browsing etc) — silently skip, not critical */ }
}
function loadChartFromDevice(){
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch(e){ return null; }
}
function clearSavedChart(){
  try { localStorage.removeItem(SAVE_KEY); } catch(e){}
  restoreBanner.classList.remove('visible');
  results.classList.remove('visible');
  form.reset();
  selectedPlace = null;
  syncTimeUI();
  updateCalcBtnState();
}
clearSavedChartBtn.addEventListener('click', clearSavedChart);

// ── CALCULATE + RENDER (shared by the submit handler and by restoring a
// saved chart on load) ──
function calculateAndRender({ dateValue, timeKnown, timeValue, place, scrollTo = true }){
  const [year, month, date] = dateValue.split('-').map(Number);
  let hour = 12, minute = 0;
  if(timeKnown){
    [hour, minute] = timeValue.split(':').map(Number);
  }

  const origin = new Origin({
    year, month: month - 1, date, hour, minute,
    latitude: place.lat, longitude: place.lon,
  });

  // Whole Sign houses — each house is exactly one zodiac sign (house 1 =
  // whichever sign the Ascendant falls in, house 2 = the next sign, and
  // so on). Chosen to match the reference app Sofi verified against
  // (its 0°-cusp, one-sign-per-house pattern is the Whole Sign signature)
  // — and it has no polar-latitude edge case the way Placidus does, so
  // no fallback logic is needed here anymore.
  const horoscope = new Horoscope({ origin, houseSystem: 'whole-sign', zodiac: 'tropical' });

  renderResults({ origin, horoscope, timeKnown, scrollTo });
  renderProfection({ dateValue, horoscope, timeKnown });
}

// ── FORM SUBMIT ──
form.addEventListener('submit', (e) => {
  e.preventDefault();
  formError.style.display = 'none';
  restoreBanner.classList.remove('visible');

  if(!selectedPlace){
    formError.textContent = 'Please search for and select a birth place first.';
    formError.style.display = 'block';
    return;
  }

  const timeKnown = knowsTime.checked;
  if(timeKnown && !birthTime.value){
    formError.textContent = 'Please enter a birth time, or uncheck "I know my exact birth time."';
    formError.style.display = 'block';
    return;
  }

  const payload = { dateValue: birthDate.value, timeKnown, timeValue: birthTime.value, place: selectedPlace };
  try {
    calculateAndRender(payload);
    saveChartToDevice(payload); // only save once calculation actually succeeds
  } catch(err){
    formError.textContent = 'Something went wrong calculating this chart: ' + err.message;
    formError.style.display = 'block';
  }
});

// ── RESTORE ON LOAD ──
// (declared here, but not called until the very end of this file — it
// renders a chart, which needs prefersReducedMotion/observeReveals to
// already be initialized, and those are defined further down.)
function restoreLastChart(){
  const saved = loadChartFromDevice();
  if(!saved) return;
  birthDate.value = saved.dateValue;
  knowsTime.checked = saved.timeKnown;
  if(saved.timeValue) birthTime.value = saved.timeValue;
  birthPlace.value = saved.place.display_name;
  birthPlace.dataset.lastSelected = saved.place.display_name;
  selectedPlace = saved.place;
  syncTimeUI();
  updateCalcBtnState();
  try {
    calculateAndRender({ ...saved, scrollTo: false });
    restoreBanner.classList.add('visible');
  } catch(e){ /* saved data no longer computes cleanly — just leave the form pre-filled, no crash */ }
}

// ── RENDERING ──
function degLabel(body){
  return body.ChartPosition.Ecliptic.ArcDegreesFormatted30;
}

// the badge renderer now lives in content.js (ASTRO_CONTENT.symbolBadge),
// shared with the homepage's transit snapshot — same badge, same rules,
// one place. Referenced directly (not aliased to a local const) since
// content.js already declares its own top-level `symbolBadge`, and both
// files share one global scope as plain scripts.
function badge(key, size){ return ASTRO_CONTENT.symbolBadge(key, size); }

function renderResults({ origin, horoscope, timeKnown, scrollTo = true }){
  results.classList.add('visible');

  resultsNote.innerHTML = `<strong>${selectedPlace.display_name}</strong> · local time used: ${origin.localTimeFormatted}
    ${timeKnown ? '' : ' (solar noon, exact time unknown)'} · Whole Sign houses, tropical zodiac`;

  // ── highlighted six (even number — a clean 3x2 / 2x3 grid, not 5) ──
  highlightGrid.innerHTML = '';
  // order matters here: the "big three" (Sun, Moon, Rising) always come
  // first, then Venus, Mars, Mercury after.
  const hlItems = [
    { label: 'Sun', body: horoscope.CelestialBodies.sun, key: 'sun' },
    { label: 'Moon', body: horoscope.CelestialBodies.moon, key: 'moon' },
    { label: 'Rising', body: timeKnown ? horoscope.Ascendant : null, key: 'ascendant' },
    { label: 'Venus', body: horoscope.CelestialBodies.venus, key: 'venus' },
    { label: 'Mars', body: horoscope.CelestialBodies.mars, key: 'mars' },
    { label: 'Mercury', body: horoscope.CelestialBodies.mercury, key: 'mercury' },
  ];

  hlItems.forEach(item => {
    const sw = getSwatch(ASTRO_COLORS.PLANET_COLORS[item.key]);
    const card = document.createElement('div');
    card.className = 'hl-card reveal';
    card.style.borderTop = `4px solid ${sw.cssVar}`;
    if(item.body){
      card.innerHTML = `
        <div class="hl-label">${badge(item.key)}${item.label}</div>
        <div class="hl-sign">${item.body.Sign.label}</div>
        <div class="hl-deg">${item.body.ChartPosition.Ecliptic.ArcDegreesFormatted30}</div>
      `;
    } else {
      card.innerHTML = `
        <div class="hl-label">${badge(item.key)}${item.label}</div>
        <div class="hl-sign" style="font-size:13px;color:var(--ink-3)">Needs exact time</div>
      `;
    }
    highlightGrid.appendChild(card);
  });

  // ── full placements — each row has two independent dropdowns (native
  // <details>, no click-to-expand JS needed): "Rules" (body part) and
  // "Represents" (themes), separate from each other per feedback. ──
  placementsList.innerHTML = '';
  BODY_ORDER.forEach(key => {
    const body = horoscope.CelestialBodies[key];
    if(!body) return;
    const retroTitle = 'Retrograde — appears to move backward from Earth\'s point of view';
    const info = ASTRO_CONTENT.PLANET_INFO[key];
    const row = document.createElement('div');
    row.className = 'placement-row reveal';
    row.innerHTML = `
      <div class="placement-top">
        <div class="placement-name">${badge(key)}${body.label}</div>
        <div class="placement-mid"><span class="sign-name">${body.Sign.label}</span><span class="deg-value">${degLabel(body)}</span></div>
        <div class="placement-right">${body.isRetrograde ? `<span class="retro-badge" title="${retroTitle}" aria-label="Retrograde">${ASTRO_CONTENT.RETROGRADE_SYMBOL}</span>` : ''} ${timeKnown ? 'House ' + body.House.id : ''}</div>
      </div>
      <details class="planet-detail"><summary>Rules</summary><p><strong>Sign:</strong> ${info.rulesSign}<br><strong>Body:</strong> ${info.bodyPart}</p></details>
      <details class="planet-detail"><summary>Represents</summary><p>${info.themes}</p></details>
    `;
    placementsList.appendChild(row);
  });

  // ── houses ──
  if(timeKnown){
    housesLabel.style.display = '';
    housesList.style.display = '';
    housesList.innerHTML = '';
    horoscope.Houses.forEach(house => {
      // the engine also computes a couple of extra minor bodies (Chiron, Sirius)
      // beyond the 10 classical planets we cover everywhere else on this page —
      // keep houses scoped to the same 10, so every symbol/color lookup is defined.
      const planetsInHouse = horoscope.CelestialBodies.all.filter(b => b.House.id === house.id && BODY_ORDER.includes(b.key));
      const sw = getSwatch(ASTRO_COLORS.HOUSE_COLOR_KEYS[(house.id - 1) % ASTRO_COLORS.HOUSE_COLOR_KEYS.length]);
      const hInfo = ASTRO_CONTENT.HOUSE_INFO[house.id];
      const row = document.createElement('div');
      row.className = 'house-row reveal';
      row.style.borderLeft = `4px solid ${sw.cssVar}`;
      row.innerHTML = `
        <div class="house-top">
          <span class="house-name">${ASTRO_CONTENT.houseIcon(house.id, sw.hex)}House ${house.id}</span>
          <span class="house-cusp">${house.Sign.label} ${house.ChartPosition.StartPosition.Ecliptic.ArcDegreesFormatted30}</span>
        </div>
        <details class="planet-detail"><summary>Represents</summary><p>${hInfo.represents}</p></details>
        <details class="planet-detail"><summary>Rules</summary><p>${hInfo.rules}</p></details>
        ${planetsInHouse.length
          ? `<div class="house-planet-chips">${planetsInHouse.map(b => `<span class="house-planet-chip">${badge(b.key, 'small')}${b.label}</span>`).join('')}</div>`
          : `<p class="house-planets-empty">No planets here</p>`}
      `;
      housesList.appendChild(row);
    });
  } else {
    housesLabel.style.display = 'none';
    housesList.style.display = 'none';
  }

  // best-effort — the chart is already fully computed and rendered above this
  // point, so a scrolling quirk in some environment should never block that
  if(scrollTo){ try { results.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch(e){} }
  observeReveals();
}

// ── PROFECTION YEAR ──
// Which house the year has "moved" to, counted from age (see profections.js).
// Sign and lord of the year need the Rising sign, so they only show with a known time.
function renderProfection({ dateValue, horoscope, timeKnown }){
  const P = ASTRO_PROFECTIONS;
  const risingKey = timeKnown && horoscope.Ascendant ? horoscope.Ascendant.Sign.key : null;
  const r = P.computeProfection(dateValue, risingKey);
  if(!r){ profectionCard.innerHTML = ''; return; }
  const yr = P.PROFECTION_YEARS[r.house];
  const sw = getSwatch(ASTRO_COLORS.HOUSE_COLOR_KEYS[r.house - 1]);

  let chips = '', lordHtml = '';
  if(r.sign){
    const ssw = getSwatch(ASTRO_COLORS.SIGN_COLORS[r.sign]);
    const lordBody = horoscope.CelestialBodies[r.lord];
    const lordInfo = P.LORD_INFO[r.lord];
    chips = `<div class="prof-chips">
      <span class="prof-chip"><span class="g" style="background:${ssw.cssVar};color:${ssw.text}">${P.SIGN_GLYPHS[r.sign]}</span>${P.SIGN_LABELS[r.sign]} year</span>
      <span class="prof-chip">${badge(r.lord, 'small')}Lord: ${lordInfo.name}</span>
    </div>`;
    const where = lordBody ? ` In your chart, ${lordInfo.name} sits in ${lordBody.Sign.label} in your ${P.ORDINALS[lordBody.House.id]} house, so that house's themes (${ASTRO_CONTENT.HOUSE_INFO[lordBody.House.id].represents.toLowerCase()}) color this year too.` : '';
    lordHtml = `<p class="prof-lord"><strong>Lord of the year: ${lordInfo.name}.</strong> ${lordInfo.line}${where}${yr.lordNote ? ' ' + yr.lordNote : ''} Watch what ${lordInfo.name} is doing in the sky this year: those transits hit harder for you.</p>`;
  }

  const cycle = Array.from({ length: 12 }, (_, i) => {
    const h = i + 1;
    const cls = h < r.house ? 'done' : h === r.house ? 'now' : '';
    return `<span class="${cls}" title="${P.ORDINALS[h]} house year">${h}</span>`;
  }).join('');

  profectionCard.innerHTML = `
    <div class="prof-card reveal" style="--prof-c:${sw.cssVar};--prof-t:${sw.text}">
      <div class="prof-top">
        <div>
          <div class="prof-kicker">Age ${r.age} · Annual profection</div>
          <div class="prof-house">${P.ORDINALS[r.house]} house year</div>
          <div class="prof-title">${yr.title}</div>
          <div class="prof-dates">${P.fmtDate(r.start)} to ${P.fmtDate(r.end)}</div>
        </div>
        ${chips}
      </div>
      <div class="prof-cycle" aria-hidden="true">${cycle}</div>
      <div class="prof-cycle-cap">Your 12-year cycle · next birthday: ${P.ORDINALS[r.nextHouse]} house year</div>
      <div class="prof-body">
        <p>${yr.short} <strong>Themes:</strong> ${yr.themes}</p>
        ${lordHtml}
      </div>
      <a class="prof-more" href="profection-years.html#year-${r.house}">Learn more about your ${P.ORDINALS[r.house]} house year <span aria-hidden="true">→</span></a>
      ${r.sign ? '' : '<p class="prof-note">Add your exact birth time to see your year\'s sign and its lord, the planet running your year.</p>'}
    </div>`;

  // lets the article highlight this visitor's year (this browser only)
  try { localStorage.setItem('astro-profection', JSON.stringify({ house: r.house, age: r.age, sign: r.sign, lord: r.lord })); } catch(e){}
  observeReveals();
}

// ── SCROLL REVEAL (respects prefers-reduced-motion, same pattern as the archive) ──
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const revealObserver = prefersReducedMotion ? null : new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if(e.isIntersecting){ e.target.classList.add('visible'); revealObserver.unobserve(e.target); }
  });
}, { threshold: 0.1 });
function observeReveals(){
  if(prefersReducedMotion){
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
    return;
  }
  document.querySelectorAll('.reveal:not(.visible)').forEach(el => revealObserver.observe(el));
}

restoreLastChart();
