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
if($('.calc')){
 const shots=$('#shots'),seconds=$('#sec'),mode=$('#mode');
 function update(){
   const n=shots.valueAsNumber,s=seconds.valueAsNumber;
   const valid=n&&s&&shots.validity.valid&&seconds.validity.valid;
   const extra=(n-1)*(mode.value==='full'?s:mode.value==='tail'?4:0);
   $('output').textContent=valid?'$'+((n*s+extra)*.08).toFixed(2):'...';
   $('#math').textContent=valid?n*s+'s generated + '+extra+'s input at $0.08/s':'Enter 1 to 100 shots of 4 to 30 whole seconds.';
   $('#meter').style.setProperty('--pct',valid?100*n*s/(n*s+extra)+'%':'0%');
 }
 $('.calc').oninput=update;update();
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
