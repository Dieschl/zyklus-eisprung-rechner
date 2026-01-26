// Utility: format date in German locale
function fmt(date){ return date.toLocaleDateString('de-DE', { weekday:'short', year:'numeric', month:'2-digit', day:'2-digit' }); }
function addDays(date, days){ const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())); d.setUTCDate(d.getUTCDate() + days); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); }
function diffDays(a,b){ const ms = (b - a); return Math.round(ms / 86400000); }

function renderResults(model){
  const el = document.getElementById('results'); if(!model){ el.innerHTML=''; return; }
  const { lastPeriod, cycleLength, lutealPhase, ovulation, fertileStart, fertileEnd, nextPeriods } = model;
  el.innerHTML = `
  <div class="panel">
    <h3>Deine Berechnung</h3>
    <ul>
      <li><strong>Letzter Periodenstart:</strong> ${fmt(lastPeriod)}</li>
      <li><strong>Zykluslänge:</strong> ${cycleLength} Tage</li>
      <li><strong>Lutealphase (angenommen):</strong> ${lutealPhase} Tage</li>
    </ul>
  </div>
  <div class="panel">
    <h3>Eisprung (geschätzt)</h3>
    <p><strong>${fmt(ovulation)}</strong> ${daysText(diffDays(new Date(), ovulation))}</p>
    <p>Fruchtbares Fenster: <strong>${fmt(fertileStart)}</strong> bis <strong>${fmt(fertileEnd)}</strong></p>
  </div>
  <div class="panel">
    <h3>Nächste Periode(n)</h3>
    <ol>
      ${nextPeriods.map(d => `<li>${fmt(d)}</li>`).join('')}
    </ol>
  </div>`; }

function daysText(delta){ if(isNaN(delta)) return ''; if(delta>0) return `(in ${delta} Tagen)`; if(delta<0) return `(${Math.abs(delta)} Tage her)`; return '(heute)'; }

function calculate(){
  const lastStr = document.getElementById('lastPeriod').value;
  const cycleLength = parseInt(document.getElementById('cycleLength').value, 10);
  const lutealInput = document.getElementById('lutealPhase').value;
  const lutealPhase = lutealInput ? parseInt(lutealInput, 10) : 14;
  if(!lastStr || isNaN(cycleLength) || isNaN(lutealPhase)) return;
  const [y,m,d] = lastStr.split('-').map(Number);
  const lastPeriod = new Date(y, m-1, d);
  const ovulation = addDays(lastPeriod, cycleLength - lutealPhase);
  const fertileStart = addDays(ovulation, -5);
  const fertileEnd = addDays(ovulation, +1);
  const nextPeriods = [1,2,3].map(i => addDays(lastPeriod, i * cycleLength));
  return { lastPeriod, cycleLength, lutealPhase, ovulation, fertileStart, fertileEnd, nextPeriods };
}

const form = document.getElementById('calc-form');
form.addEventListener('submit', (e)=>{ e.preventDefault(); const model = calculate(); renderResults(model); });

const CONSENT_KEY = 'ads_consent_v1';
const banner = document.getElementById('consent-banner');
const acceptBtn = document.getElementById('consent-accept');
const declineBtn = document.getElementById('consent-decline');
const acceptAdsBtn = document.getElementById('accept-ads');
const declineAdsBtn = document.getElementById('decline-ads');

function setConsent(val){ localStorage.setItem(CONSENT_KEY, JSON.stringify({ value: val, ts: Date.now() })); }
function getConsent(){ try{ const v = JSON.parse(localStorage.getItem(CONSENT_KEY)); return v?.value; }catch(e){ return null } }
function showBanner(){ banner.hidden = false; document.body.classList.add('has-consent-banner'); }
function hideBanner(){ banner.hidden = true; document.body.classList.remove('has-consent-banner'); }


function loadAds(){
  // Deine vier Amazon-Kurzlinks
  const links = [
    'https://amzn.to/49Iaq1v',
    'https://amzn.to/4bjqojH',
    'https://amzn.to/4rk5qWR',
    'https://amzn.to/49V1yo5'
  ];

  // Optional: Reihenfolge mischen (entfernen, wenn fixe Reihenfolge gewünscht)
  (function shuffle(arr){
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  })(links);

  // Hilfsfunktion: generiert den HTML-Anchor für einen Link
  const makeAd = (url, label = 'Jetzt bei Amazon ansehen') => `
    ${url}
      ${label}
    </a>
  `;

  // Slots definieren und nacheinander mit je einem Link befüllen
  const adSlots = [
    { id: 'ad-top',    html: makeAd(links[0], 'Empfohlen auf Amazon') },
    { id: 'ad-left',   html: makeAd(links[1], 'Produkt entdecken') },
    { id: 'ad-right',  html: makeAd(links[2], 'Jetzt ansehen') },
    { id: 'ad-bottom', html: makeAd(links[3], 'Mehr auf Amazon') }
  ];

  adSlots.forEach(s => {
    const slot = document.getElementById(s.id);
    if (slot) slot.innerHTML = s.html;
  });
}
``

function clearAds(){ document.querySelectorAll('.ad-slot').forEach(slot => { slot.innerHTML = '<div class="ad-placeholder">Werbung deaktiviert</div>'; }); }
function initConsent(){ const val = getConsent(); if(val === true){ hideBanner(); loadAds(); } else if(val === false){ hideBanner(); clearAds(); } else { showBanner(); } }

acceptBtn?.addEventListener('click', ()=>{ setConsent(true); hideBanner(); loadAds(); });
declineBtn?.addEventListener('click', ()=>{ setConsent(false); hideBanner(); clearAds(); });
acceptAdsBtn?.addEventListener('click', ()=>{ setConsent(true); loadAds(); });
declineAdsBtn?.addEventListener('click', ()=>{ setConsent(false); clearAds(); });

initConsent();
