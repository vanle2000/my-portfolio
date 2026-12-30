// A longer name or a narrow screen can wrap the fixed navigation onto extra lines.
const pageHeader = document.querySelector('header');
function fitHeader() {
  document.documentElement.style.setProperty('--header-height', pageHeader.offsetHeight + 'px');
}
fitHeader();
if ('ResizeObserver' in window) new ResizeObserver(fitHeader).observe(pageHeader);
else window.addEventListener('resize', fitHeader);

const links = [...document.querySelectorAll('nav a[href^="#"]')];
if (links.length) {
  const sections = links.map(a => document.getElementById(a.hash.slice(1)));
  function highlight() {
    const headerBottom = pageHeader.getBoundingClientRect().bottom;
    const top = headerBottom + 36;
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const target = document.getElementById(location.hash.slice(1));
    let current = sections.filter(s => s.getBoundingClientRect().top <= top).pop();
    if (atEnd) current = sections.includes(target) && target.getBoundingClientRect().top > top - 45 ? target : sections[sections.length - 1];
    for (const [i, anchor] of links.entries()) {
      if (current === sections[i]) {
        if (!anchor.hasAttribute('aria-current')) anchor.setAttribute('aria-current', 'location');
      } else anchor.removeAttribute('aria-current');
    }
  }
  let pending = false;
  function scheduleUpdate() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      pending = false;
      highlight();
    });
  }
  highlight();
  for (const type of ['scroll','resize','hashchange','pageshow']) window.addEventListener(type, scheduleUpdate, {passive:true});
  if ('ResizeObserver' in window) new ResizeObserver(scheduleUpdate).observe(document.querySelector('main'));
}
for (const panel of document.querySelectorAll('.citation')) {
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.textContent = 'BibTeX';
  toggle.setAttribute('aria-controls',panel.id);
  toggle.setAttribute('aria-expanded','false');
  const row = panel.previousElementSibling;
  const download = row.querySelector('.bib-file');
  if (download) panel.append(download);
  row.append(toggle);
  toggle.onclick = () => {
    panel.hidden = !panel.hidden;
    toggle.setAttribute('aria-expanded',String(!panel.hidden));
    toggle.textContent = panel.hidden ? 'BibTeX' : 'Hide BibTeX';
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

// Fictional cases with fixed, human-readable criteria. No messages leave the page.
const handoff = document.querySelector('.handoff');
if (handoff) {
  // The link from the study plan opens the examples directly.
  function revealExample() {
    if (location.hash === '#handoff') handoff.open = true;
  }
  revealExample();
  window.addEventListener('hashchange', revealExample);
  const cases = [
    {
      reply: null,
      answer: 2,
      reason: 'A receipt confirms delivery. The agent may have accepted or declined the task, but we don’t have its reply.'
    },
    {
      reply: 'I’ll move the class and notify the students.',
      answer: 0,
      reason: 'Scheduling took responsibility. To verify that the class actually moved, we’d need to check the calendar.'
    },
    {
      reply: 'I can’t take this one. Please ask the studio manager.',
      answer: 1,
      reason: 'Scheduling explicitly declined. We’d need a separate reply to know whether the studio manager took over.'
    }
  ];
  const counter = handoff.querySelector('.handoff-count');
  const next = handoff.querySelector('.handoff-next');
  const message = handoff.querySelector('.handoff-reply');
  const responses = handoff.querySelector('.handoff-choices');
  const buttons = [...responses.querySelectorAll('button')];
  const feedback = handoff.querySelector('.handoff-answer');
  const noReply = message.textContent;
  let active = 0;
  function showCase() {
    const item = cases[active];
    counter.textContent = 'Example ' + (active + 1) + ' of ' + cases.length;
    next.textContent = active === cases.length - 1 ? 'Start over' : 'Next case →';
    message.textContent = item.reply || noReply;
    message.classList.toggle('unanswered', !item.reply);
    for (const button of buttons) button.setAttribute('aria-pressed','false');
    feedback.textContent = '';
  }
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => {
      const item = cases[active];
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      const verdict = document.createElement('strong');
      verdict.textContent = index === item.answer
        ? 'That matches the guide. '
        : 'The guide says “' + buttons[item.answer].textContent + '.” ';
      feedback.replaceChildren(verdict, item.reason);
    });
  });
  next.addEventListener('click', () => {
    active = (active + 1) % cases.length;
    showCase();
  });
  next.hidden = responses.hidden = false;
  showCase();
}

// Keep the original report link functional if modal dialogs are unavailable.
for (const study of document.querySelectorAll('.study')) {
  const dialog = study.querySelector('dialog');
  if (!dialog || !dialog.showModal) continue;
  const figure = study.querySelector('.plot');
  const control = study.querySelector('button[data-figure]');
  dialog.querySelector('.plot-detail').append(figure.querySelector('svg').cloneNode(true));
  control.hidden = false;
  figure.setAttribute('aria-haspopup', 'dialog');
  figure.setAttribute('aria-controls', dialog.id);
  figure.setAttribute('aria-label', 'Enlarge figure. ' + figure.getAttribute('aria-label'));
  function expandFigure(event) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  figure.addEventListener('click', expandFigure);
  control.addEventListener('click', expandFigure);
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const b = dialog.getBoundingClientRect();
    if (event.clientX < b.left || event.clientX > b.right ||
        event.clientY < b.top || event.clientY > b.bottom) dialog.close();
  });
}

// Preserve the journal link if the publisher cannot serve its preview image.
for (const img of document.querySelectorAll('.journal-frame img')) {
  const hideImage = () => { img.hidden = true; img.parentElement.classList.add('video-link'); };
  img.addEventListener('error', hideImage, {once:true});
  if (img.complete && !img.naturalWidth) hideImage();
}
