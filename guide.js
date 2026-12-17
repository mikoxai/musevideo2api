const $ = q => document.querySelector(q);
const all = q => [...document.querySelectorAll(q)];
function choose(button,group) {
  all(group).forEach(el => el.setAttribute('aria-pressed',String(el===button)));
}
const video=$('video');
if (video) {
  const play=$('#play'), credit=$('#credit'), caption=$('.caption p');
  function prepare(btn) {
    play.hidden=credit.hidden=false;
    video.controls=false;
    video.setAttribute('aria-label',btn.dataset.title);
    play.setAttribute('aria-label','Play '+btn.dataset.title);
    $('#credit strong').textContent=btn.dataset.title;
    $('#credit small').textContent=btn===all('[data-src]')[0]?'Directed by Henry Daubrez':'Meta / Muse Video 2';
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
  prepare($('[data-src]'));
  play.onclick=start;
  video.onplay=showControls;
  video.onerror=()=>{showControls();caption.textContent='This clip could not load. Watch it on Meta using the link here.'};
  all('[data-src]').forEach(btn=>btn.onclick=()=>{
    if(video.src!==btn.dataset.src) {
      video.pause();
      choose(btn,'[data-src]');
      video.poster=btn.dataset.poster;
      video.src=btn.dataset.src;
      prepare(btn);
    }
    start();
  });
}
if($('#shots')){
 const shots=$('#shots'),seconds=$('#sec'),mode=$('#mode');
 function update(){
   const n=shots.valueAsNumber,s=seconds.valueAsNumber;
   const valid=n&&s&&shots.validity.valid&&seconds.validity.valid;
   const extra=(n-1)*(mode.value==='full'?s:mode.value==='tail'?4:0);
   $('.calc output').textContent=valid?'$'+((n*s+extra)*.08).toFixed(2):'...';
   $('#math').textContent=valid?n*s+'s generated + '+extra+'s input at $0.08/s':'Enter 1 to 100 shots of 4 to 30 whole seconds.';
   $('#meter').style.setProperty('--pct',valid?100*n*s/(n*s+extra)+'%':'0%');
 }
 $('.calc').oninput=update;mode.onchange=update;update();
}
all('[data-code]').forEach(btn=>btn.onclick=()=>{
 choose(btn,'[data-code]');
 all('pre').forEach((p,i)=>p.hidden=i!==Number(btn.dataset.code));
});
all('[data-filter]').forEach(btn=>btn.onclick=()=>{
 choose(btn,'[data-filter]');
 all('[data-tag]').forEach(card=>card.hidden=btn.dataset.filter!=='All'&&card.dataset.tag!==btn.dataset.filter);
});
all('.copy').forEach(btn=>{
 const label=btn.textContent;
 btn.onclick=async()=>{
  const source=btn.closest('.recipe')?.querySelector('.prompt')||$('pre:not([hidden])');
  try {await navigator.clipboard.writeText(source.innerText);btn.textContent='Copied'}
  catch {const range=document.createRange();range.selectNodeContents(source);getSelection().removeAllRanges();getSelection().addRange(range);btn.textContent=document.execCommand('copy')?'Copied':'Selected. Copy manually'}
  setTimeout(()=>btn.textContent=label,1800);
 };
});

const batch = $('.cc-grid');
if (batch) {
  const fields = all('.cc-controls input');
  const usd = new Intl.NumberFormat('en-US', {style:'currency',currency:'USD',minimumFractionDigits:2,maximumFractionDigits:4});
  const money = cents => usd.format(cents/100);
  const bars = all('.cc-track span');
  const rows = all('[data-total]');
  function calculate(){
    const credit = Number($('#fund').value)*100;
    const fee = Math.max(80,Math.round(credit*55/1000));
    $('#fee-example').textContent = 'Buying '+money(credit)+' of credits costs '+money(credit+fee)+'.';
    const valid = fields.every(field => field.validity.valid && Number.isInteger(field.valueAsNumber));
    const [cuts, seconds, takes] = fields.map(field => field.valueAsNumber);
    const duration = cuts * seconds * takes;
    const cost = 844 * duration / 100, base = 8 * duration;
    const prices = [cost,base,base,base*(credit+fee)/credit];
    rows.forEach((node,i) => {
      node.textContent = valid ? money(prices[i]) : '…';
      bars[i].style.width = valid ? (100*(i===3 ? base : prices[i])/Math.max(...prices))+'%' : '0%';
    });
    $('.cc-or').style.opacity = valid ? '1' : '0';
    $('#total').textContent = valid ? money(cost) : '…';
    $('#basis').textContent = valid ? duration.toLocaleString('en-US')+' seconds · '+money(844*seconds*takes/100)+' per final clip' : 'Enter whole numbers. Use 1 to 10,000 clips, 4 to 30 seconds and 1 to 100 takes.';
    $('#unit').textContent = valid ? 'The same batch costs '+money(base)+' on fal.ai or Meta.' : '';
  }
  batch.addEventListener('input',calculate);
  $('#fund').addEventListener('change',calculate);
  calculate();
}
