(() => {
const $ = q => document.querySelector(q);
const all = q => [...document.querySelectorAll(q)];
function choose(button,group) {
  all(group).forEach(el => el.setAttribute('aria-pressed',String(el===button)));
}
const video=$('#cinema video');
if (video) {
  const play=$('#play'), credit=$('#credit'), caption=$('.caption p');
  function prepare(btn) {
    play.hidden=credit.hidden=false;
    video.controls=false;
    video.setAttribute('aria-label',btn.dataset.title);
    play.setAttribute('aria-label','Play '+btn.dataset.title);
    $('#credit strong').textContent=btn.dataset.title;
    $('#credit small').textContent=btn.dataset.src.includes('/o-keepers/')?'Directed by Henry Daubrez':'Meta / Muse Video 2';
    caption.textContent=btn.dataset.note;
  }
  function showControls() {
    play.hidden=credit.hidden=true;
    video.controls=true;
  }
  async function start() {
    showControls();
    try {await video.play()} catch(error) {
      if(error.name!=='AbortError') caption.textContent='Press play in the video controls or watch the original on Meta.';
    }
  }
  prepare($('#cinema [data-src]'));
  play.onclick=start;
  video.onplay=showControls;
  video.onerror=()=>{showControls();caption.textContent='This clip could not load. Watch it on Meta using the link here.'};
  all('#cinema [data-src]').forEach(btn=>btn.onclick=()=>{
    if(video.src!==btn.dataset.src) {
      video.pause();
      choose(btn,'#cinema [data-src]');
      video.poster=btn.dataset.poster;
      video.src=btn.dataset.src;
      prepare(btn);
    }
    start();
  });
}
// Keep both calculators in cents. The VidLab rate changes at midnight UTC.
const standard = 3, comparisonRate = 8;
const newRateAt = Date.parse('2027-01-01T00:00:00Z');
const usd = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:4});
const money = cents => usd.format(cents/100);
if($('#shots')){
 const shots=$('#shots'),seconds=$('#sec'),mode=$('#mode'),vidlab=$('#vidlab-sequence');
 function update(){
   const n=shots.valueAsNumber,s=seconds.valueAsNumber;
   const valid=n&&s&&shots.validity.valid&&seconds.validity.valid;
   const extra=(n-1)*(mode.value==='full'?s:mode.value==='tail'?4:0);
   $('.calc output').textContent=valid?money((n*s+extra)*comparisonRate):'…';
   $('#math').textContent=valid?n*s+'s generated + '+extra+'s input at $0.08/s':'Enter 1 to 100 shots of 4 to 30 whole seconds.';
   if(vidlab){
     // The first shot has no video input. Each continuation bills its source and its new footage.
     const videoRate = Date.now() < newRateAt ? 8 : 8.8;
     const initial = extra ? s : n*s;
     const linked = n*s - initial + extra;
     const total = standard*initial + videoRate*linked;
     vidlab.textContent = !valid ? '' : 'VidLab API '+money(total)+(linked
       ? ' for a '+money(standard*s)+' first shot and extensions at '+money(videoRate)+'/s ('+extra+'s input + '+(linked-extra)+'s output).'
       : ' for '+initial+'s at '+money(standard)+'/s.');
   }
   $('#meter').style.setProperty('--pct',valid?100*n*s/(n*s+extra)+'%':'0%');
 }
 $('.calc').oninput=update;mode.onchange=update;update();
 const remaining = newRateAt - Date.now();
 if (remaining > 0 && remaining < 2147483647) setTimeout(update, remaining);
 document.addEventListener('visibilitychange', update);
}
all('[data-code]').forEach(btn=>btn.onclick=()=>{
 choose(btn,'[data-code]');
 all('.code pre').forEach((p,i)=>p.hidden=i!==Number(btn.dataset.code));
});
all('[data-filter]').forEach(btn=>btn.onclick=()=>{
 choose(btn,'[data-filter]');
 all('[data-tag]').forEach(card=>card.hidden=btn.dataset.filter!=='All'&&card.dataset.tag!==btn.dataset.filter);
});
all('.recipe .copy, .code .copy').forEach(btn=>{
 const label=btn.textContent;
 btn.onclick=async()=>{
  const source=btn.closest('.recipe')?.querySelector('.prompt')||$('.code pre:not([hidden])');
  try {await navigator.clipboard.writeText(source.innerText);btn.textContent='Copied'}
  catch {const range=document.createRange();range.selectNodeContents(source);getSelection().removeAllRanges();getSelection().addRange(range);btn.textContent=document.execCommand('copy')?'Copied':'Selected. Copy manually'}
  setTimeout(()=>btn.textContent=label,1800);
 };
});

const batch = $('.cc-grid');
if (batch) {
  const fields = all('.cc-controls input');
  const bars = all('.cc-track span');
  const rows = all('[data-total]');
  function calculate(){
    const credit = Number($('#fund').value)*100;
    const fee = Math.max(80,Math.round(credit*55/1000));
    $('#fee-example').textContent = 'Buying '+money(credit)+' of credits costs '+money(credit+fee)+'.';
    const valid = fields.every(field => field.validity.valid && Number.isInteger(field.valueAsNumber));
    const [cuts, seconds, takes] = fields.map(field => field.valueAsNumber);
    const duration = cuts * seconds * takes;
    const cost = standard * duration, base = comparisonRate * duration;
    const prices = [cost,base,base,base*(credit+fee)/credit];
    rows.forEach((node,i) => {
      node.textContent = valid ? money(prices[i]) : '…';
      bars[i].style.width = valid ? (100*(i===3 ? base : prices[i])/Math.max(...prices))+'%' : '0%';
    });
    $('.cc-or').style.opacity = valid ? '1' : '0';
    $('#total').textContent = valid ? money(cost) : '…';
    $('#basis').textContent = valid ? duration.toLocaleString('en-US')+' seconds · '+money(standard*seconds*takes)+' per final clip' : 'Enter whole numbers. Use 1 to 10,000 clips, 4 to 30 seconds and 1 to 100 takes.';
    $('#unit').textContent = valid ? 'Save '+money(base-cost)+' vs fal.ai or Meta ('+(100*(1-standard/comparisonRate)).toFixed(1)+'%).' : '';
  }
  batch.addEventListener('input',calculate);
  $('#fund').addEventListener('change',calculate);
  calculate();
}
})();
