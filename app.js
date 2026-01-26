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
  // === Amazon Banner (HTML aus PartnerNet) ===
  // WICHTIG: Den von Amazon gelieferten HTML-Block 1:1 einfügen (nicht verändern).
  // Tipp: rel="sponsored noopener" und target="_blank" sind meist schon im Snippet enthalten;
  // falls nicht, kannst du sie im <a>-Tag ergänzen.

  // TOP (728x90 oder responsive)
  const bannerTop = `
    <!-- AMAZON BANNER 728x90 (TOP) -->
    <!-- TODO: Originalen Amazon-Banner-HTML hier einfügen -->
    <!-- Beispiel-Platzhalter (nur zur Vorschau – später durch echten Code ersetzen): -->
    https://www.amazon.de/?tag=zykluseisprun-21
      https://via.placeholder.com/728x90?text=Amazon+Leaderboard+728x90
    </a>
  `;

  // LEFT (160x600)
  const bannerLeft = `
    <!-- AMAZON BANNER 160x600 (LEFT) -->
    <!-- TODO: Originalen Amazon-Banner-HTML hier einfügen -->
    https://www.amazon.de/?tag=zykluseisprun-21
      https://via.placeholder.com/160x600?text=Amazon+Skyscraper+160x600
    </a>
  `;

  // RIGHT (160x600)
  const bannerRight = `
    <!-- AMAZON BANNER 160x600 (RIGHT) -->
    <!-- TODO: Originalen Amazon-Banner-HTML hier einfügen -->
    https://www.amazon.de/?tag=zykluseisprun-21
      https://via.placeholder.com/160x600?text=Amazon+Skyscraper+160x600
    </a>
  `;

  // BOTTOM (728x90 oder responsive)
  const bannerBottom = `
    <!-- AMAZON BANNER 728x90 (BOTTOM) -->
    <!-- TODO: Originalen Amazon-Banner-HTML hier einfügen -->
    https://www.amazon.de/?tag=zykluseisprun-21
      https://via.placeholder.com/728x90?text=Amazon+Leaderboard+728x90
    </a>
  `;

  const ads = [
    { id: 'ad-top',    html: bannerTop },
    { id: 'ad-left',   html: bannerLeft },
    { id: 'ad-right',  html: bannerRight },
    { id: 'ad-bottom', html: bannerBottom }
  ];

  ads.forEach(s => {
    const slot = document.getElementById(s.id);
    if (slot) slot.innerHTML = s.html;
  });
}


function clearAds(){ document.querySelectorAll('.ad-slot').forEach(slot => { slot.innerHTML = '<div class="ad-placeholder">Werbung deaktiviert</div>'; }); }
function initConsent(){ const val = getConsent(); if(val === true){ hideBanner(); loadAds(); } else if(val === false){ hideBanner(); clearAds(); } else { showBanner(); } }

acceptBtn?.addEventListener('click', ()=>{ setConsent(true); hideBanner(); loadAds(); });
declineBtn?.addEventListener('click', ()=>{ setConsent(false); hideBanner(); clearAds(); });
acceptAdsBtn?.addEventListener('click', ()=>{ setConsent(true); loadAds(); });
declineAdsBtn?.addEventListener('click', ()=>{ setConsent(false); clearAds(); });

initConsent();
