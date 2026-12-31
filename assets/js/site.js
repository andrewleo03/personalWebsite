/* Shared interactions. The site has no analytics, CDN requests or external API calls. */
(() => {
  'use strict';
  const root = document.documentElement;
  const $ = (sel, parent = document) => parent.querySelector(sel);
  const all = (sel, parent = document) => Array.from(parent.querySelectorAll(sel));
  $('[data-year]').textContent = new Date().getFullYear();

  // A real photo replaces the 1-pixel JPEG without leaving an empty frame.
  const portrait = $('#portrait');
  if (portrait) {
    const display = () => { portrait.hidden = portrait.naturalWidth <= 1; };
    portrait.addEventListener('load', display);
    portrait.addEventListener('error', () => { portrait.hidden = true; });
    if (portrait.complete) display();
  }

  const theme = $('.theme');
  function setTheme() {
    const dark = root.dataset.theme === 'dark';
    const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
    theme.setAttribute('aria-label', label);
    theme.title = label;
    $('meta[name="theme-color"]').content = dark ? '#0b1424' : '#fbfcff';
    document.dispatchEvent(new Event('site-theme'));
  }
  theme.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('al-theme', root.dataset.theme); } catch (err) { /* Storage is optional. */ }
    setTheme();
  });
  setTheme();

  const menu = $('#menu'), toggle = $('.hamburger'), header = $('.masthead');
  const links = all('a', menu);
  function changeMenu(open, restore = false) {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    if (open) links[0].focus({ preventScroll:true });
    else if (restore) toggle.focus({ preventScroll:true });
  }
  toggle.addEventListener('click', () => changeMenu(!menu.classList.contains('open')));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) changeMenu(false, true);
  });
  document.addEventListener('pointerdown', e => {
    if (!header.contains(e.target)) changeMenu(false);
  });
  document.addEventListener('focusin', e => {
    if (!header.contains(e.target)) changeMenu(false);
  });
  header.addEventListener('click', e => { if (e.target.closest('a')) changeMenu(false); });
  window.matchMedia('(max-width:940px)').addEventListener?.('change', () => changeMenu(false));

  // Track reading position, including a contact section shorter than one screen.
  if ($('#about')) {
    const sections = links.map(link => document.getElementById(link.hash.slice(1)));
    let queued = false;
    function selectSection() {
      queued = false;
      let active = 0;
      const threshold = header.offsetHeight + window.innerHeight * .22;
      sections.forEach((section, i) => {
        if (section.getBoundingClientRect().top <= threshold) active = i;
      });
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3) active = links.length-1;
      links.forEach((link,i) => {
        if (i === active) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
    }
    function onScroll() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(selectSection);
    }
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('resize',onScroll);
    window.addEventListener('load',onScroll);
    selectSection();
  }

  const cite = $('#cite'), citeLink = $('[data-cite]');
  if (cite?.showModal && citeLink) {
    citeLink.setAttribute('aria-haspopup','dialog');
    citeLink.addEventListener('click', event => {
      if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
      event.preventDefault();
      cite.showModal();
    });
    cite.addEventListener('click', event => {
      if (event.target !== cite) return;
      const r = cite.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) cite.close();
    });
  }

  const notices = new Map();
  function notify(message, button) {
    const notice = $('.notice',button.closest('dialog') || document.body);
    notice.textContent = message;
    clearTimeout(notices.get(notice));
    notices.set(notice,setTimeout(() => { notice.textContent = ''; },2600));
  }
  all('[data-copy]').forEach(button => {
    let timer;
    button.addEventListener('click',async () => {
      const target = document.getElementById(button.dataset.copy);
      const value = target.textContent.trim();
      let success = false;
      try {
        await navigator.clipboard.writeText(value);
        success = true;
      } catch (err) {
        // File previews and some embedded browsers cannot access the clipboard.
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(target);
        selection.removeAllRanges();
        selection.addRange(range);
        try { success = document.execCommand('copy'); } catch (err) { /* Keep selected. */ }
        if (success) selection.removeAllRanges();
      }
      if (success) {
        button.classList.add('copied');
        clearTimeout(timer);
        timer = setTimeout(() => button.classList.remove('copied'),2100);
        notify(target.id === 'contact-email' ? 'Email copied' : 'BibTeX copied',button);
      } else {
        notify('Text selected. Use your device’s Copy command.',button);
      }
    });
  });

  const demo = $('.explainer');
  if (demo) {
    const buttons = all('[data-mode]',demo);
    function activate(mode) {
      demo.dataset.phase = mode;
      buttons.forEach(button => {
        const chosen = button.dataset.mode === mode;
        button.setAttribute('aria-pressed',String(chosen));
        document.getElementById(button.dataset.mode).hidden = !chosen;
      });
    }
    buttons.forEach(button => button.addEventListener('click',() => activate(button.dataset.mode)));
    activate('comp');
  }

  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const once = new IntersectionObserver(entries => {
      for (const {target,isIntersecting} of entries) {
        if (!isIntersecting) continue;
        target.classList.add('reveal-once');
        once.unobserve(target);
      }
    },{rootMargin:'0px 0px 5px 0px'});
    all('.topics article,.feature,.project-list article,.academic>div,.findings,.reach').forEach(el => {
      if (el.getBoundingClientRect().top >= innerHeight) once.observe(el);
    });
  }
})();
