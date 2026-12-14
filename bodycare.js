/* ══════════════════════════════════════════════════════
   BODY CARE — three self-reflection tools on the body map page:
   1) Body weather today (the Moon's sign -> a body area)
   2) "I'm feeling..." -> what it might echo + gentle things to try
   3) Your chart on the body, in three tabs (relax / movement / desire)
   All copy lives in the tables below. Reflection only, never medical advice.
   ══════════════════════════════════════════════════════ */
const $b = id => document.getElementById(id);
const capb = s => s.charAt(0).toUpperCase() + s.slice(1);
const GG = '︎';
const SIGNS_G = {aries:'♈',taurus:'♉',gemini:'♊',cancer:'♋',leo:'♌',virgo:'♍',libra:'♎',scorpio:'♏',sagittarius:'♐',capricorn:'♑',aquarius:'♒',pisces:'♓'};
const ELEMENT = {aries:'fire',leo:'fire',sagittarius:'fire',taurus:'earth',virgo:'earth',capricorn:'earth',gemini:'air',libra:'air',aquarius:'air',cancer:'water',scorpio:'water',pisces:'water'};
const SIGN_BODY = {aries:'head and face',taurus:'neck and throat',gemini:'shoulders, arms, and lungs',cancer:'chest and stomach',leo:'heart and upper back',virgo:'gut and digestion',libra:'kidneys and lower back',scorpio:'pelvis and reproductive system',sagittarius:'hips and thighs',capricorn:'knees, bones, and joints',aquarius:'ankles and circulation',pisces:'feet'};
const HOLD = {fire:'holds energy as heat, tension, or restlessness',earth:'holds it as stiffness, heaviness, or tightness',air:'holds it as a busy head and shallow breathing',water:'holds it as heaviness, fullness, or absorbed feelings'};
const RELAX = {fire:'Move first (a brisk walk or a shake-out), then get still.',earth:'Slow, steady touch: a warm shower, stretching, bare feet on the ground.',air:'Slow your breath with a longer exhale, then write everything down.',water:'Warmth and quiet: a bath, a warm drink, a long exhale, maybe a good cry.'};
const MOVE = {aries:'Sprints, boxing, HIIT: short, intense, competitive.',taurus:'Strength training, long walks, hiking at a steady pace.',gemini:'Variety: dance classes, mixed circuits, sports with friends.',cancer:'Swimming, gentle yoga, anything near water or at home.',leo:'Dance, group classes, anything with music and an audience.',virgo:'Pilates, form-focused strength, running with a plan.',libra:'Partner workouts, barre, tennis: graceful and social.',scorpio:'Intense intervals, martial arts, laps, heavy lifting.',sagittarius:'Trail running, hiking, outdoor sports, anything with distance.',capricorn:'Structured strength programs, climbing, long-term training goals.',aquarius:'Something unconventional: aerial, parkour, climbing, team sports.',pisces:'Dance, swimming, flow yoga: anything intuitive and fluid.'};
const SUN_ENERGY = {fire:'You recharge with sunlight and effort. Try morning movement outdoors.',earth:'You recharge with routine and being outside. Same time, same place.',air:'You recharge with people and ideas. Walk with a friend.',water:'You recharge with rest and water. Easy mornings, evening movement.'};
const SATURN_KEEP = {fire:'Short, hard sessions you can finish. Boredom is your enemy.',earth:'Same days, same time each week. Routine is your friend.',air:'Variety plus a partner or a class so you show up.',water:'Gentle, flow-based sessions, ideally at home or in water.'};
const DESIRE = {
 venus:{aries:'Boldness and the chase. You like being pursued with energy and fun.',taurus:'Touch, taste, and slow time. Massage, good food, no rush.',gemini:'Words and play. Flirty conversation is foreplay.',cancer:'Safety and tenderness. Feeling cared for opens you up.',leo:'Being adored: compliments, attention, grand gestures.',virgo:'Thoughtfulness and detail. Care that shows they noticed.',libra:'Beauty and romance: atmosphere, style, being met as equals.',scorpio:'Depth and intensity. Total presence and trust.',sagittarius:'Adventure and laughter. Freedom and shared discovery.',capricorn:'Commitment and quiet devotion. Reliability is attractive.',aquarius:'Mind first. Originality, friendship, and room to be yourself.',pisces:'Dreamy and soft: music, merging, emotional closeness.'},
 mars:{aries:'Directness and a challenge. You go after what you want.',taurus:'Steady, sensual persistence. Desire builds slowly.',gemini:'Curiosity and banter. Variety keeps you interested.',cancer:'Emotional connection first; desire follows feeling safe.',leo:'Playfulness and performance. You light up when appreciated.',virgo:'Attention and focus. You warm up through care.',libra:'Chemistry and mutual effort. It should feel balanced.',scorpio:'Intensity and depth. All in, or not at all.',sagittarius:'Spontaneity and fun. You chase excitement.',capricorn:'Focused and patient. You hold it until it counts.',aquarius:'The unexpected. Novelty and mental spark.',pisces:'Fantasy and atmosphere. You follow mood and intuition.'},
 moon:{aries:'Room to be honest and spontaneous, no walking on eggshells.',taurus:'Comfort, routine, and physical closeness.',gemini:'Talking it through and being heard.',cancer:'Feeling held, with familiarity and care.',leo:'Feeling appreciated and special.',virgo:'Calm, order, and being useful.',libra:'Harmony and a peaceful space.',scorpio:'Trust and privacy. You open slowly.',sagittarius:'Freedom and humor, with no pressure.',capricorn:'Reliability and clear expectations.',aquarius:'Respect for your independence.',pisces:'Gentleness and room for feelings.'}
};
const FEELINGS = [
 {id:'stomach',label:'Knots in my stomach',planet:'moon',area:'Stomach and gut',ask:'What am I absorbing from other people, or what can I not digest right now?',tries:['Hand on your belly, five slow breaths into it','A warm drink, sipped slowly','Name the feeling out loud or in a note','A short, easy walk']},
 {id:'throat',label:"Tight throat, can't say it",planet:'venus',area:'Throat and neck',ask:"What haven't I said, or whose approval am I waiting for?",tries:['Hum or sing, even badly','Slow neck rolls and shoulder drops','Write the unsent message, then decide','Warm tea or water']},
 {id:'mind',label:'Racing mind, jittery hands',planet:'mercury',area:'Hands, lungs, and nervous system',ask:"What am I trying to figure out that doesn't need solving tonight?",tries:['Exhale longer than you inhale, ten times','Write a brain dump by hand','Run cool water over your hands','Step outside and name five things you see']},
 {id:'chest',label:'Heavy chest, low heart',planet:'sun',area:'Heart and upper back',ask:'What am I carrying, and who or what would I like to feel closer to?',tries:['Open your chest: arms wide against a wall','Deep breaths into the upper ribs','Text someone who feels safe','Ten minutes of sunlight']},
 {id:'jaw',label:'Tense jaw, pressure in my head',planet:'mars',area:'Head, jaw, and muscles',ask:"Where am I holding anger, or a \"no\" I haven't said?",tries:['Gently massage your jaw and temples','Shake out your arms and legs for a minute','A brisk ten-minute walk','Say the "no" out loud, alone']},
 {id:'hips',label:'Tight hips or low back',planet:'jupiter',area:'Hips, thighs, and lower back',ask:"Where am I overextended, or what am I not letting myself want?",tries:['Slow hip openers or a figure-four stretch','A walk that gets your legs moving','Write down what you want without editing','Lie on the floor with your legs up']},
 {id:'knees',label:'Stiff knees, achy bones',planet:'saturn',area:'Knees, bones, and teeth',ask:'What responsibility feels too heavy, and what could I put down or hand off?',tries:['Gentle strength work and slow stretching','Warmth on the joints','Rest without guilt','Hand off one task today']},
 {id:'legs',label:'Restless legs, buzzing nerves',planet:'uranus',area:'Ankles and nervous system',ask:'What in my life is asking for change that I keep postponing?',tries:['Shake out your legs and ankles','Change one routine today','Cold water on your wrists',"Move your body in a way you don't usually"]},
 {id:'feet',label:"Foggy, floaty, can't ground",planet:'neptune',area:'Feet and lymphatic system',ask:'What am I avoiding feeling, and what would make today feel real?',tries:['Bare feet on the floor, feel the ground','A warm foot soak','Do one small, concrete task','Eat something warm and simple']},
 {id:'pelvis',label:"Intense, can't let go",planet:'pluto',area:'Reproductive system and pelvis',ask:'What is ending or transforming, and what am I gripping?',tries:['Slow breath with a long exhale','Clear a drawer or delete something','Gentle pelvic stretches',"Journal the thing you're afraid to lose"]},
 // pains and flare-ups: same shape, plus a "lesson": what the symptom might be asking, for reflection
 {id:'skin',group:'pain',label:'Breakouts or skin flare-ups',planet:'venus',area:'Skin',ask:"What is irritating me, or what am I not expressing?",lesson:"Skin is where inside meets outside. A flare-up can point to irritation, stress, or something you have not said or set a boundary around.",tries:['Wash gently and skip new products today','Water, and a little less screen time','Notice what was stressful before it showed up','Say the irritating thing out loud, or write it down']},
 {id:'head',group:'pain',label:'Headaches',planet:'mars',area:'Head and temples',ask:"What am I forcing, or what am I overthinking?",lesson:"A headache can be pressure: pushing too hard, holding in a \"no\", or thinking in circles without a break.",tries:['Water, then a dim, quiet room','Gently release your neck and shoulders','Step away from screens for ten minutes','Decide one thing you can stop forcing today']},
 {id:'back',group:'pain',label:'Back pain',planet:'saturn',area:'Back and spine',ask:"Where do I feel unsupported, or what am I carrying alone?",lesson:"The back is about support. Pain there can ask where you feel unsupported, or where you are shouldering too much.",tries:['Gentle movement, not bed rest','Ask for help with one specific thing','Warmth on the area','Check your posture and your workload']},
 {id:'shoulders',group:'pain',label:'Tight shoulders and neck',planet:'mercury',area:'Shoulders, neck, and arms',ask:"What have I taken on that I have not said no to?",lesson:"Shoulders carry what we take on. Tension there can mark obligations you have not voiced.",tries:['Slow shoulder rolls and a neck stretch','Drop your shoulders away from your ears, five times','Say "not right now" to one request','Write down everything on your plate']},
 {id:'cramps',group:'pain',label:'Cramps or pelvic pain',planet:'moon',area:'Lower belly and pelvis',ask:"What needs to be released, and what rest am I denying myself?",lesson:"The pelvis holds cycles, creativity, and release. Pain there can ask for rest and for letting something go.",tries:['Warmth on your lower belly','Slow, deep belly breaths','Gentle stretching, like child pose','Cancel or soften one plan today']},
 {id:'drained',group:'pain',label:'Exhausted, drained',planet:'sun',area:'Whole body and vitality',ask:"What is costing me more than it gives me?",lesson:"Fatigue can say that something in your life takes more energy than it returns.",tries:['Ten minutes of daylight','Water and something to eat','Protect one hour with no demands','Notice who or what leaves you drained']},
];
const sw = k => ASTRO_COLORS.swatch(ASTRO_COLORS.SIGN_COLORS[k]);
const DISCLAIMER = 'For reflection only, not medical advice. If something is strong, lasting, or worrying, talk to a doctor.';
let chart = null; // { planetKey: signKey }
let meta = null;  // { name, dateValue, timeValue, place } for whoever's chart is loaded
const PLANET_KEYS = ['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'];
const prettyDate = d => new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' });
const shortPlace = p => (p && p.display_name ? p.display_name.split(',')[0] : '');
const whose = () => meta && meta.name ? `${meta.name}'s` : 'this';
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// ── 1) BODY WEATHER ──
const { Origin: BO, Horoscope: BH } = window.CircularNatalHoroscopeJS;
function todaySky(){
  const n = new Date();
  const o = new BO({ year:n.getUTCFullYear(), month:n.getUTCMonth(), date:n.getUTCDate(), hour:n.getUTCHours(), minute:n.getUTCMinutes(), latitude:64.1466, longitude:-21.9426 });
  return new BH({ origin:o, houseSystem:'whole-sign', zodiac:'tropical' });
}
let todayMoon = null; // today's Moon sign, shown inside each answer as "Today's sky"
try { todayMoon = todaySky().CelestialBodies.moon.Sign.key; } catch(e){}

// ── 2) "I'M FEELING..." ──
const btnHtml = f => `<button type="button" class="feel-btn" data-id="${f.id}">${f.label}</button>`;
$b('feelPicker').innerHTML = FEELINGS.filter(f => f.group !== 'pain').map(btnHtml).join('');
$b('painPicker').innerHTML = FEELINGS.filter(f => f.group === 'pain').map(btnHtml).join('');
function pickFeeling(id){
  document.querySelectorAll('.feel-btn').forEach(x => x.classList.toggle('on', x.dataset.id === id));
  renderFeeling(FEELINGS.find(f => f.id === id));
}
[$b('feelPicker'), $b('painPicker')].forEach(box => box.addEventListener('click', e => { const b = e.target.closest('.feel-btn'); if(b) pickFeeling(b.dataset.id); }));

// the shared body figure: tinted by the planet of the feeling you picked; tap a body part to pick a feeling
const figZones = document.querySelectorAll('#ckSvg .zone');
function tintFigure(planet){
  const hex = planet ? ASTRO_COLORS.swatch(ASTRO_COLORS.PLANET_COLORS[planet]).hex : null;
  figZones.forEach(z => z.setAttribute('fill', hex && z.dataset.planet === planet ? hex : '#fff'));
}
tintFigure(null);
figZones.forEach(z => {
  const p = z.dataset.planet, f = FEELINGS.find(x => x.planet === p);
  z.setAttribute('tabindex', '0'); z.setAttribute('role', 'button');
  z.setAttribute('aria-label', capb(p) + ': ' + ASTRO_CONTENT.PLANET_INFO[p].bodyPart);
  const go = () => { pickFeeling(f.id); $b('feelOut').scrollIntoView({ behavior:'smooth', block:'nearest' }); };
  z.addEventListener('click', go);
  z.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); go(); } });
});
function renderFeeling(f){
  tintFigure(f.planet);
  const pc = ASTRO_COLORS.swatch(ASTRO_COLORS.PLANET_COLORS[f.planet]);
  const info = ASTRO_CONTENT.PLANET_INFO[f.planet];
  const s = chart && chart[f.planet];
  const mine = s ? `<p class="bc-line"><b>In ${esc(whose())} chart:</b> ${capb(f.planet)} is in ${capb(s)} (${ELEMENT[s]}), which ${HOLD[ELEMENT[s]]}. ${RELAX[ELEMENT[s]]}</p>`
    : `<p class="bc-line bc-soft">Add a chart in step 1 to see how a ${capb(f.planet)} sign shapes this for you.</p>`;
  const sky = todayMoon ? `<p class="bc-line"><b>Today's sky:</b> the Moon is in ${capb(todayMoon)}, which spotlights your ${SIGN_BODY[todayMoon]}. ${todayMoon && SIGN_BODY[todayMoon] && f.area.toLowerCase().split(/,? and |, /).some(w => SIGN_BODY[todayMoon].includes(w.trim())) ? 'That lines up with what you feel.' : 'Worth noticing if it adds to what you feel.'}</p>` : '';
  $b('feelOut').style.setProperty('--c', pc.hex);
  $b('feelOut').hidden = false;
  // the plan: short and doable. Step 1 uses the chart's element if a chart is loaded.
  const first = s ? `For ${esc(whose())} ${capb(s)} ${capb(f.planet)}: ${RELAX[ELEMENT[s]]}` : f.tries[0];
  const steps = [['First', first], ['Then', f.tries[1]], ['Later today', f.tries[2]]];
  const who = chart ? ` for ${esc(meta.name || 'this chart')}` : '';
  $b('feelOut').innerHTML = `
    <div class="bc-card-head">${ASTRO_CONTENT.symbolBadge(f.planet)}<div><b>Your plan for today${who}</b><span>${f.label}</span></div></div>
    <ol class="plan-steps">${steps.map(([t, x]) => `<li><span class="plan-when">${t}</span>${x}</li>`).join('')}</ol>
    <div class="plan-cols">
      <div class="plan-avoid"><span class="plan-tag">Skip today</span><ul>${(AVOID[f.id] || []).map(a => `<li>${a}</li>`).join('')}</ul></div>
      <div class="plan-ask"><span class="plan-tag">Ask yourself</span><p>${f.ask}</p></div>
    </div>
    <details class="plan-why"><summary>Why this? What it might echo</summary>
      <p class="bc-line"><b>${f.area}</b> is traditionally ruled by ${capb(f.planet)}, which echoes ${info.themes.toLowerCase()}. <a class="ck-more" href="body-map.html#planet-${f.planet}">More on ${capb(f.planet)} and the body →</a></p>
      ${f.lesson ? `<p class="bc-line bc-lesson"><b>What it might be asking:</b> ${f.lesson}</p>` : ''}
      ${mine}
      ${sky}
    </details>
    <p class="bc-note">${f.group === 'pain' ? 'Pain is also information. If it is strong, new, or lasting, see a doctor first. ' : ''}${DISCLAIMER}</p>`;
}
const AVOID = {stomach:['Heavy or late meals','Absorbing other people\'s drama online'],throat:['Staying silent to keep the peace','Joking it away'],mind:['More caffeine','Opening ten more tabs'],chest:['Isolating','Pushing through without a pause'],jaw:['Clenching through meetings','Arguing when you are already wound up'],hips:['Sitting for hours straight','Saying yes out of obligation'],knees:['Overloading your to-do list','Pushing through with a hard workout'],legs:['Forcing yourself to sit still for hours','Late caffeine'],feet:['Big decisions while foggy','Escaping into scrolling'],pelvis:['Gripping the outcome','Bottling it up'],skin:['Trying five new products at once','Picking at it'],head:['Skipping water','Hours of unbroken screen time'],back:['Staying in bed all day','Lifting or twisting while tight'],shoulders:['Hunching over your phone','Taking on one more request'],cramps:['Intense workouts if you feel depleted','Powering through without rest'],drained:['Saying yes to everything','Running on caffeine alone']};

// ── SKY NOW: today's planets vs. this chart's planets ──
const ASPECTS = [{n:'conjunct',a:0,orb:3,t:'fused and intensified'},{n:'opposite',a:180,orb:3,t:'pulling in two directions'},{n:'square',a:90,orb:3,t:'friction that asks for action'},{n:'trine',a:120,orb:3,t:'flowing and supportive'},{n:'sextile',a:60,orb:2,t:'an easy opening'}];
const TRANSIT_ASK = {mars:'Where am I pushing, or holding back anger?',jupiter:'Where am I overextending, or ready to grow?',saturn:'What pressure or responsibility needs a boundary?',uranus:'What change am I resisting?',neptune:'What am I avoiding or idealizing?',pluto:'What needs to end or transform?'};
let natalDeg = null;
function renderSky(){
  const box = $b('skyNow'); if(!chart || !natalDeg){ box.innerHTML = ''; return; }
  let tNow; try { tNow = todaySky(); } catch(e){ box.innerHTML = ''; return; }
  const hits = [];
  Object.keys(TRANSIT_ASK).forEach(tp => {
    const td = tNow.CelestialBodies[tp].ChartPosition.Ecliptic.DecimalDegrees;
    PLANET_KEYS.forEach(np => {
      let d = Math.abs(td - natalDeg[np]) % 360; if(d > 180) d = 360 - d;
      ASPECTS.forEach(a => { const off = Math.abs(d - a.a); if(off <= a.orb && !(tp === np && a.a === 0)) hits.push({ tp, np, a, off }); });
    });
  });
  hits.sort((x, y) => x.off - y.off);
  const top = hits.slice(0, 4);
  if(!top.length){ box.innerHTML = `<div class="bc-card" style="--c:#fff"><p class="bc-line">Nothing major is touching ${esc(whose())} chart today. The Moon line in each answer is your best guide for now.</p></div>`; return; }
  box.innerHTML = top.map(h => {
    const c = sw(chart[h.np]);
    const area = ASTRO_CONTENT.PLANET_INFO[h.np].bodyPart.toLowerCase();
    return `<div class="bc-card" style="--c:${c.hex}"><div class="bc-card-head">${ASTRO_CONTENT.symbolBadge(h.tp)}<div><b>Today's ${capb(h.tp)} ${h.a.n} natal ${capb(h.np)}</b><span>${h.off.toFixed(1)}° away · ${esc(whose())} ${capb(h.np)} is in ${capb(chart[h.np])}</span></div></div>
      <p class="bc-line">Your <b>${area}</b> may feel more sensitive. This is ${h.a.t}, bringing ${ASTRO_CONTENT.PLANET_INFO[h.tp].themes.split(',').slice(0,3).join(',').toLowerCase()}.</p>
      <p class="bc-line"><b>Ask yourself:</b> ${TRANSIT_ASK[h.tp]}</p></div>`;
  }).join('');
}

// ── 3) YOUR CHART ON THE BODY ──
const TABS = {
  relax: { label:'Relax and ground', keys:['moon','saturn','neptune','mercury','venus'],
    text:(k,s)=>`Your ${ASTRO_CONTENT.PLANET_INFO[k].bodyPart.split(',')[0].toLowerCase()} area ${HOLD[ELEMENT[s]]}. Your ${SIGN_BODY[s]} are also tied to this placement. <b>Try:</b> ${RELAX[ELEMENT[s]]}` },
  move: { label:'Movement', keys:['mars','sun','saturn'],
    text:(k,s)=> k==='mars' ? `<b>What suits you:</b> ${MOVE[s]}` : k==='sun' ? `<b>Your energy:</b> ${SUN_ENERGY[ELEMENT[s]]}` : `<b>What keeps you consistent:</b> ${SATURN_KEEP[ELEMENT[s]]}` },
  desire: { label:'Desire and pleasure', keys:['venus','mars','moon'],
    text:(k,s)=> k==='venus' ? `<b>How you like to receive pleasure:</b> ${DESIRE.venus[s]}` : k==='mars' ? `<b>What fires you up:</b> ${DESIRE.mars[s]}` : `<b>What makes you feel safe enough to open up:</b> ${DESIRE.moon[s]}` },
};
let tab = 'relax';
$b('bcTabs').innerHTML = Object.entries(TABS).map(([k,t]) => `<button type="button" role="tab" class="bc-tab${k===tab?' on':''}" data-tab="${k}" aria-selected="${k===tab}">${t.label}</button>`).join('');
$b('bcTabs').addEventListener('click', e => { const b = e.target.closest('.bc-tab'); if(!b) return; tab = b.dataset.tab;
  document.querySelectorAll('.bc-tab').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); }); renderPersonal(); });
function renderPersonal(){
  $b('deeper').hidden = !chart; $b('bcForm').hidden = !!chart;
  if(!chart){ $b('personalOut').hidden = true; return; }
  $b('personalOut').hidden = false;
  $b('personalOut').innerHTML = `<div class="bc-grid">` + TABS[tab].keys.map(k => {
    const s = chart[k], c = sw(s);
    return `<div class="bc-card" style="--c:${c.hex}"><div class="bc-card-head">${ASTRO_CONTENT.symbolBadge(k)}<div><b>${capb(k)} in ${capb(s)} ${SIGNS_G[s]}${GG}</b><span>${ELEMENT[s]} sign</span></div></div><p class="bc-line">${TABS[tab].text(k,s)}</p></div>`;
  }).join('') + `</div><p class="bc-note">${DISCLAIMER}</p>`;
}
function renderHeader(){
  const el = $b('chartHeader');
  if(!chart){ el.hidden = true; return; }
  const bits = [prettyDate(meta.dateValue), meta.timeValue ? meta.timeValue : 'time unknown', shortPlace(meta.place)].filter(Boolean).join(' · ');
  el.hidden = false;
  el.innerHTML = `<div class="bc-who"><span class="bc-who-label">Reading the chart of</span><b>${esc(meta.name || 'Unnamed chart')}</b><span class="bc-who-meta">${esc(bits)}</span></div>
    <div class="bc-chips">${PLANET_KEYS.map(k => `<span class="bc-chip" style="--c:${sw(chart[k]).hex}">${ASTRO_CONTENT.symbolBadge(k, 20)} ${capb(chart[k])}</span>`).join('')}</div>
    <button type="button" class="bc-change" id="bcChange">Read a different chart</button>`;
  $b('bcChange').addEventListener('click', () => {
    chart = null; meta = null; natalDeg = null; renderHeader(); renderPersonal(); renderSky(); $b('bcForm').reset(); place = null; pin.dataset.last = ''; pst.textContent = ''; btnState();
    const open = document.querySelector('.feel-btn.on'); if(open) renderFeeling(FEELINGS.find(f => f.id === open.dataset.id));
    $b('bcName').focus();
  });
}
function loadChart(h, m){
  chart = {}; natalDeg = {}; PLANET_KEYS.forEach(k => { chart[k] = h.CelestialBodies[k].Sign.key; natalDeg[k] = h.CelestialBodies[k].ChartPosition.Ecliptic.DecimalDegrees; }); meta = m;
  renderHeader(); renderPersonal(); renderSky(); const open = document.querySelector('.feel-btn.on'); if(open) renderFeeling(FEELINGS.find(f => f.id === open.dataset.id));
}

// chart form (same place lookup as the other tools)
let place = null; const pin = $b('bcPlace'), pres = $b('bcPlaceResults'), pst = $b('bcPlaceStatus');
function btnState(){ $b('bcCalcBtn').disabled = !($b('bcDate').value && place); }
$b('bcDate').addEventListener('input', btnState);
async function find(){
  const q = pin.value.trim(); if(q.length < 3){ pres.classList.remove('open'); pst.textContent = ''; return; }
  pst.textContent = 'Searching…';
  try {
    const m = await (await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=6&q=${encodeURIComponent(q)}`, {headers:{Accept:'application/json'}})).json();
    pres.innerHTML = ''; if(!m.length){ pst.textContent = 'No matches. Try adding a country.'; return; }
    m.forEach(x => { const b = document.createElement('button'); b.type = 'button'; b.className = 'place-option'; b.textContent = x.display_name;
      b.addEventListener('click', () => { place = { lat:+x.lat, lon:+x.lon, display_name:x.display_name }; pin.value = x.display_name; pin.dataset.last = x.display_name; pres.classList.remove('open'); pst.textContent = 'Selected: ' + x.display_name; btnState(); });
      pres.appendChild(b); });
    pst.textContent = 'Pick the right one:'; pres.classList.add('open');
  } catch(e){ pst.textContent = 'Could not reach the place lookup. Try again in a moment.'; }
}
let deb; pin.addEventListener('input', () => { if(pin.value !== pin.dataset.last){ place = null; btnState(); } clearTimeout(deb); deb = setTimeout(find, 350); });
$b('bcFind').addEventListener('click', find);
document.addEventListener('click', e => { if(!$b('bcPlaceWrap').contains(e.target)) pres.classList.remove('open'); });
function runChart(p){
  const [y,mo,d] = p.dateValue.split('-').map(Number); const [hh,mm] = (p.timeValue || '12:00').split(':').map(Number);
  loadChart(new BH({ origin:new BO({ year:y, month:mo-1, date:d, hour:hh, minute:mm, latitude:p.place.lat, longitude:p.place.lon }), houseSystem:'whole-sign', zodiac:'tropical' }), { name:p.name || '', dateValue:p.dateValue, timeValue:p.timeKnown ? p.timeValue : '', place:p.place });
}
$b('bcForm').addEventListener('submit', e => { e.preventDefault();
  const p = { name:$b('bcName').value.trim(), dateValue:$b('bcDate').value, timeKnown:!!$b('bcTime').value, timeValue:$b('bcTime').value, place };
  try { runChart(p); try { localStorage.setItem('astro-last-chart', JSON.stringify(p)); } catch(_){} $b('bcError').hidden = true; $b('feelStep').scrollIntoView({behavior:'smooth', block:'start'}); }
  catch(err){ $b('bcError').textContent = 'Something went wrong: ' + err.message; $b('bcError').hidden = false; } });
try { const s = JSON.parse(localStorage.getItem('astro-last-chart') || 'null');
  if(s && s.dateValue && s.place){
    const lab = [s.name || 'Unnamed chart', prettyDate(s.dateValue), shortPlace(s.place)].filter(Boolean).join(' · ');
    $b('bcSaved').hidden = false; $b('bcSavedBtn').textContent = 'Use the last chart on this device: ' + lab;
    $b('bcSavedBtn').addEventListener('click', () => { try { runChart(s); } catch(e){} }); } } catch(e){}
