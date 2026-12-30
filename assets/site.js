// On small screens, keep the CV visible and move section links into a disclosure.
// Without JavaScript the links stay in the document flow.
const menu = document.getElementById('menu');
const nav = document.getElementById('navigation');
menu.hidden = false;
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? 'Close' : 'Menu';
}
function menuIsOpen() {
  return menu.getAttribute('aria-expanded') === 'true';
}
menu.addEventListener('click', () => setMenu(!menuIsOpen()));
nav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('click', event => {
  if (menuIsOpen() && !nav.contains(event.target) && !menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuIsOpen()) {
    setMenu(false);
    menu.focus();
  }
});
document.querySelector('header').addEventListener('focusout', event => {
  if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMenu(false);
});
matchMedia('(max-width: 53rem)').addEventListener('change', () => setMenu(false));

const links = [...document.querySelectorAll('nav a[href^="#"]')];
if (links.length) {
  const sections = links.map(a => document.getElementById(a.hash.slice(1)));
  const header = document.querySelector('header');
  const motion = matchMedia('screen and (prefers-reduced-motion: no-preference) and (forced-colors: none)');
  const items = [...document.querySelectorAll('main > section:not(#projects), #projects > .study, #projects > .other')];
  let previousY = window.scrollY;
  let outgoing, restoreTimer;
  function restoreReading() {
    if (!outgoing) return;
    clearTimeout(restoreTimer);
    outgoing.classList.remove('is-exiting');
    outgoing.style.removeProperty('--exit-opacity');
    outgoing = null;
  }
  function fadeOnExit(headerBottom) {
    const delta = window.scrollY - previousY;
    previousY = window.scrollY;
    if (!motion.matches || delta < 0) return restoreReading();
    if (!delta) return;

    // Only fade the last part of the section passing behind the sticky header.
    const band = Math.min(180, (window.innerHeight - headerBottom) * 0.22);
    for (const item of items) {
      const rect = item.getBoundingClientRect();
      const remaining = rect.bottom - headerBottom;
      const range = Math.min(band, rect.height * 0.5);
      if (remaining <= 0 || remaining >= range) continue;
      if (outgoing !== item) {
        restoreReading();
        outgoing = item;
        item.classList.add('is-exiting');
      }
      const progress = 1 - remaining / range;
      item.style.setProperty('--exit-opacity', (1 - progress * progress).toFixed(3));
      clearTimeout(restoreTimer);
      restoreTimer = setTimeout(restoreReading, 180);
      return;
    }
    restoreReading();
  }
  function highlight() {
    const headerBottom = header.getBoundingClientRect().bottom;
    const top = headerBottom + 36;
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    const target = document.getElementById(location.hash.slice(1));
    let current = sections.filter(s => s.getBoundingClientRect().top <= top).pop();
    if (atEnd) current = sections.includes(target) && target.getBoundingClientRect().top > top - 45 ? target : sections[sections.length - 1];
    fadeOnExit(headerBottom);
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
  motion.addEventListener('change', scheduleUpdate);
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
