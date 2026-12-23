const links = [...document.querySelectorAll('nav a[href^="#"]')];
if (links.length) {
  const sections = links.map(a => document.getElementById(a.hash.slice(1)));
  const header = document.querySelector('header');
  function highlight() {
    const top = header.getBoundingClientRect().bottom + 36;
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const target = document.getElementById(location.hash.slice(1));
    let current = sections.filter(s => s.getBoundingClientRect().top <= top).pop();
    if (atEnd) current = sections.includes(target) && target.getBoundingClientRect().top > top - 45 ? target : sections[sections.length - 1];
    for (const [i, anchor] of links.entries()) {
      if (current === sections[i]) anchor.setAttribute('aria-current', 'location');
      else anchor.removeAttribute('aria-current');
    }
  }
  highlight();
  for (const type of ['scroll','resize','hashchange','pageshow']) window.addEventListener(type, highlight, {passive:true});
  document.querySelectorAll('details').forEach(d => d.addEventListener('toggle', highlight));
}
for (const panel of document.querySelectorAll('.citation')) {
  const toggle = document.createElement('button');
  toggle.textContent = '[BibTeX]';
  toggle.setAttribute('aria-controls',panel.id);
  toggle.setAttribute('aria-expanded','false');
  const row = panel.previousElementSibling;
  row.append(toggle);
  toggle.onclick = () => {
    panel.hidden = !panel.hidden;
    toggle.setAttribute('aria-expanded',String(!panel.hidden));
    toggle.textContent = panel.hidden ? '[BibTeX]' : '[Hide BibTeX]';
  };
  const button = panel.querySelector('button');
  const code = panel.querySelector('pre');
  let reset;
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = 'Citation copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = 'Citation selected. Use your device’s copy command.';
    }
    clearTimeout(reset);
    reset = setTimeout(() => {button.textContent = 'Copy citation'}, 3500);
  };
}
