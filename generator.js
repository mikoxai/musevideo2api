(() => {
  const get = id => document.getElementById(id);
  const scene = get('scene'), duration = get('duration'), ratio = get('ratio');
  const ideas = {
    film: [scene.defaultValue, 5, '16:9'],
    ad: ['A cold can of blood orange soda stands on coral tiles. Push in as a hand opens it. A sharp click, a hiss, then a bead of condensation slides over the label.', 6, '1:1'],
    short: ['Vertical phone footage. A barista pours a tiny milk heart into an espresso. Pull back to reveal a line of miniature cups stretching down the counter. Cups clink in rhythm.', 7, '9:16'],
    story: ['A hotel clerk looks up from the guest book and whispers, “You checked out yesterday.” The camera slides to an empty mirror. A brass bell rings once. No music.', 8, '16:9']
  };
  function update() {
    const prompt = scene.value.trim();
    const input = {prompt, duration: Number(duration.value), aspect_ratio: ratio.value, resolution: '720p'};
    get('quote').textContent = '$' + (input.duration * 3 / 100).toFixed(2);
    get('payload').textContent = JSON.stringify({model: 'muse-video-2', input}, null, 2);
    get('continue').disabled = get('download').disabled = !prompt;
    document.querySelectorAll('[data-idea]').forEach(button => {
      button.setAttribute('aria-pressed', String(prompt === ideas[button.dataset.idea][0]));
    });
  }
  function useIdea(id) {
    const [prompt, seconds, format] = ideas[id];
    scene.value = prompt;
    duration.value = seconds;
    ratio.value = format;
    update();
  }
  document.querySelectorAll('[data-idea]').forEach(button => {
    button.onclick = () => useIdea(button.dataset.idea);
  });
  get('surprise').onclick = () => {
    const others = Object.keys(ideas).filter(k => ideas[k][0] !== scene.value);
    useIdea(others[Math.floor(Math.random() * others.length)]);
  };
  get('composer').oninput = get('composer').onchange = update;
  get('download').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([get('payload').textContent], {type: 'application/json'}));
    a.download = 'muse-video-2.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const dialog = get('handoff');
  get('back').onclick = () => dialog.close();
  get('composer').onsubmit = async event => {
    event.preventDefault();
    const prompt = scene.value.trim();
    if (!prompt) return;
    const choices = duration.value + ' seconds, ' + ratio.value + ' (' + get('quote').textContent + ')';
    let copied = false;
    try {
      await navigator.clipboard.writeText(prompt);
      copied = true;
    } catch {}
    get('transfer').value = prompt;
    get('transfer').hidden = get('manual').hidden = copied;
    get('next-title').textContent = copied ? 'Prompt copied' : 'Copy your prompt';
    get('chosen').textContent = choices;
    dialog.showModal();
    if (!copied) {
      get('transfer').focus();
      get('transfer').select();
    } else get('open-vidlab').focus();
  };
  const starter = location.hash.slice(1);
  if (Object.hasOwn(ideas, starter)) useIdea(starter);
  addEventListener('pageshow', update);
  update();
})();
