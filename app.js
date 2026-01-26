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
  // =========================================
  // Amazon Widgets (Native Shopping Ads / OneJS)
  // =========================================
  // Tracking-ID ist fest: zykluseisprun-21
  // Für echte Widget-Vorschau trage bitte je Slot die adInstanceId ein.
  // Falls (noch) keine IDs vorhanden sind, greifen die Fallback-Textlinks.

  const WIDGET_BASE = 'https://z-na.amazon-adsystem.com/widgets/onejs?MarketPlace=DE';
  const TRACKING_ID = 'zykluseisprun-21';

  // 👉 TODO: Hier später deine echten adInstanceId-Werte eintragen (pro Slot eine eigene ID)
  const AD_IDS = {
    top:    '', // z.B. '12345678-aaaa-bbbb-cccc-1234567890ab'
    left:   '',
    right:  '',
    bottom: ''
  };

  // Fallback-Produktlinks (deine vier Voll-Links mit tag=zykluseisprun-21)
  const FALLBACK = {
    top:    { url: 'https://www.amazon.de/Weleda-9511-Schwangerschafts%C3%B6l-Pumpspray-100ml/dp/B000VYFD52?tag=zykluseisprun-21',   label: 'Weleda Schwangerschaftsöl – jetzt bei Amazon' },
    left:   { url: 'https://www.amazon.de/FEMIBION-Babyplanung-Tabletten-28-St%C3%BCck/dp/B07YD4GMWS?tag=zykluseisprun-21',         label: 'Femibion Babyplanung – jetzt bei Amazon' },
    right:  { url: 'https://www.amazon.de/Clearblue-Schwangerschaftstest-Fr%C3%BChschwangerschaftstests-Schwangerschaftsfr%C3%BChtests-Wochenbestimmung/dp/B0DHHJ7FX6?tag=zykluseisprun-21', label: 'Clearblue Schwangerschaftstest – jetzt bei Amazon' },
    bottom: { url: 'https://www.amazon.de/BabyFORTE-Schwangerschaft-Stillzeit-Schwangerschaftsvitamine-Fetts%C3%A4uren/dp/B075ZRLRLG?tag=zykluseisprun-21', label: 'BabyFORTE Schwangerschaft & Stillzeit – jetzt bei Amazon' }
  };

  // Hilfsfunktion: Widget-Container + Script einfügen
  function injectWidget(slotId, adInstanceId){
    const slot = document.getElementById(slotId);
    if (!slot) return;

    // Wenn adInstanceId vorhanden → OneJS laden, sonst Fallback-Textlink
    if (adInstanceId && adInstanceId.trim().length > 0){
      // Container leeren
      slot.innerHTML = `<div class="amzn-widget-container" id="${slotId}-widget"></div>`;

      // Script-Tag dynamisch erzeugen
      const s = document.createElement('script');
      // Wichtig: &adInstanceId=… &tracking_id=… (Amazon bindet die ID sonst nicht)
      s.src = `${WIDGET_BASE}&adInstanceId=${encodeURIComponent(adInstanceId)}&tracking_id=${encodeURIComponent(TRACKING_ID)}`;
      s.async = true;

      // Script anhängen
      slot.appendChild(s);
    } else {
      // Fallback-Link
      const fb = FALLBACK[
        slotId === 'ad-top' ? 'top' :
        slotId === 'ad-left' ? 'left' :
        slotId === 'ad-right' ? 'right' : 'bottom'
      ];
      slot.innerHTML = `
        ${fb.url}" rel="sponsored noopener" target="_blank" class="ad-link">
          ${fb.label}
        </a>
      `;
    }
  }

  // TOP (728x90 bzw. responsive)
  injectWidget('ad-top', AD_IDS.top);

  // LEFT (160x600)
  injectWidget('ad-left', AD_IDS.left);

  // RIGHT (160x600)
  injectWidget('ad-right', AD_IDS.right);

  // BOTTOM (728x90 bzw. responsive)
  injectWidget('ad-bottom', AD_IDS.bottom);
}



function clearAds(){ document.querySelectorAll('.ad-slot').forEach(slot => { slot.innerHTML = '<div class="ad-placeholder">Werbung deaktiviert</div>'; }); }
function initConsent(){ const val = getConsent(); if(val === true){ hideBanner(); loadAds(); } else if(val === false){ hideBanner(); clearAds(); } else { showBanner(); } }

acceptBtn?.addEventListener('click', ()=>{ setConsent(true); hideBanner(); loadAds(); });
declineBtn?.addEventListener('click', ()=>{ setConsent(false); hideBanner(); clearAds(); });
acceptAdsBtn?.addEventListener('click', ()=>{ setConsent(true); loadAds(); });
declineAdsBtn?.addEventListener('click', ()=>{ setConsent(false); clearAds(); });

initConsent();
