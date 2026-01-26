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
  // Deine 4 vollständigen Produkt-Links (mit Tracking-ID zykluseisprun-21)
  const links = [
    'https://www.amazon.de/Weleda-9511-Schwangerschafts%C3%B6l-Pumpspray-100ml/dp/B000VYFD52?__mk_de_DE=%C3%85M%C3%85%C5%BD%C3%95%C3%91&crid=122AQSI2MWGIY&dib=eyJ2IjoiMSJ9.59vOVGtCsyFirK9BWM8XPljmwbfDa7AlVfhQGsqaQVp2U-AZn1h0LP-_SHNHy-5btcWPG8C7_J9vSaPif89wO9fPIfMiX2YipDphoKMUXMOiSkCVNNgm1EoRe9SlCV_uZskRaPIVpbk8yZu1382AVe15boOkZfaoAiCijU8HaVpEOFtH5c0N6D91WEGIWVCbJfgRJsZL11ImTenPf9Tr1Y4I622RNwCw4AP8Szvocz1gIBFQz0x0Dr9q0MNED5olaaMY-e4_28m44byu8U8ZGlDGbfTeIhdeUOda2YriaIbyoa0qT9itZ9R9Ny9pGhJ6tC-nHdc7nfiXNIHG_8MAU4?tag=zykluseisprun-21&linkCode=ll1&linkId=ffd6d35e6aacdbb32156c8b7475e6af0&language=de_DE&ref_=as_li_ss_tl',
    'https://www.amazon.de/FEMIBION-Babyplanung-Tabletten-28-St%C3%BCck/dp/B07YD4GMWS?__mk_de_DE=%C3%85M%C3%85%C5%BD%C3%95%C3%91&crid=24UNNUEZUCXIF&dib=eyJ2IjoiMSJ9.mG1k7wC1mDOTEv7CDlospOxmnNdLhflpfCgrDlD6y4a6u5B8pCeFQs2psdkQ4jQYs1Vnv0sI3lg-VRkeVICmXqcevlZLK_fykqroi0V_e09bgd0ZxKf8esSuybrTXJBLd2S4xd2yO8RsglpwpTNpcb4-06NdXPcI1hecFRWZoan6M_f0a8EoQ2keQikyK4eRdk-sNzySZ-obUtIzerbJmloYunwoG0dcS46wuPOHke2QUi_CinkMS2Zys6dP0cOiIVUa7x6wDha5AffnjLYfL4TInhma.1LRzxE...&tag=zykluseisprun-21&linkCode=ll1&linkId=f44259ddc5488eb538fbfcffb231e055&language=de_DE&ref_=as_li_ss_tl',
    'https://www.amazon.de/Clearblue-Schwangerschaftstest-Fr%C3%BChschwangerschaftstests-Schwangerschaftsfr%C3%BChtests-Wochenbestimmung/dp/B0DHHJ7FX6?__mk_de_DE=%C3%85M%C3%85%C5%BD%C3%95%C3%91&crid=2MVIGNSDCGEWZ&dib=eyJ2IjoiMSJ9.wh2N-9_MghMDTZA-0xDByAmGrrLIgkCBsNTvGn2yn6YUe6wdueUTooUcrTwdqgCXtfQ-DYfNv37GGCj4ryZllnNLQcBX5WUD12Y_k9kLTcILOC4ilYbevUCdnl7900tlTvWR1AAf1hktjn9FjPHkmOn2DXMy5_AORiHIkvUezalQRSujTHRWA_djX1n-h0toW_AuIEpfk0KhO-...&sr=8-6&th=1&tag=zykluseisprun-21&linkCode=ll1&linkId=d5cf09b95a25e3f4d1e1a0f215b1f9a9&language=de_DE&ref_=as_li_ss_tl',
    'https://www.amazon.de/BabyFORTE-Schwangerschaft-Stillzeit-Schwangerschaftsvitamine-Fetts%C3%A4uren/dp/B075ZRLRLG?__mk_de_DE=%C3%85M%C3%85%C5%BD%C3%95%C3%91&crid=19FXMZ5OHW63A&dib=eyJ2IjoiMSJ9.kKCAkfTw0sPN3Z3aB_2yIhdyKcBGSzm1zGpgmSLt4PcRGS9bwxM7H33E4L5wJzQLkLwIjQAVbRyRA19FVMX2S0a3d&dib_tag=se&keywords=femibion+babyplanung+ab+0&qid=1769454457&s=drugstore&sprefix=babyforte+fols%C3%A4ure+%2B+omega-3+algen%C3%B6l+%2Cdrugstore%2C104&sr=1-4&tag=zykluseisprun-21&linkCode=ll1&linkId=062b10b9413e4b4ad00943a29a7b94cb&language=de_DE&ref_=as_li_ss_tl'
  ];

  // Slot → Link (Reihenfolge egal – hier 1:1 zugeordnet)
  const adSlots = [
    { id: 'ad-top',    url: links[0], label: 'Empfohlen auf Amazon' },
    { id: 'ad-left',   url: links[1], label: 'Produkt entdecken' },
    { id: 'ad-right',  url: links[2], label: 'Jetzt ansehen' },
    { id: 'ad-bottom', url: links[3], label: 'Mehr auf Amazon' },
  ];

  adSlots.forEach(({id, url, label}) => {
    const slot = document.getElementById(id);
    if (!slot) return;
    slot.innerHTML = `
      ${url}" rel="sponsored noopener" target="_blank" class="ad-link">
        ${label}
      </a>
    `;
  });
}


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
