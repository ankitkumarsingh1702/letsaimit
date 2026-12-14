// Portfolio interactions and native header navigation, scoped to a React effect.
// Existing contact, copy, theme and disclosure behavior is preserved.
// navigate is injectable only so automated tests never launch an email app.
import { initializePhotoCollage } from './collage.js';
import { initializeRecommendations } from './recommendations.js';

export function initializePortfolio({ navigate = href => { window.location.href = href; } } = {}) {
  let active = true;
  const listeners = [];
  function listen(target, type, handler, options) {
    if (!target) return;
    target.addEventListener(type, handler, options);
    listeners.push(() => target.removeEventListener(type, handler, options));
  }
  const root = document.documentElement;
  const themeButton = document.querySelector('.theme-toggle');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  const appearanceQuery = window.matchMedia?.('(prefers-color-scheme: dark)');
  let appearanceOverride = null;
  try {
    const saved = localStorage.getItem('letsaimit-appearance');
    if (saved === 'light' || saved === 'dark') appearanceOverride = saved;
  } catch {}
  function syncTheme() {
    const dark = root.dataset.theme === 'dark';
    themeButton.setAttribute('aria-label', dark ? 'Switch to light appearance' : 'Switch to dark appearance');
    themeColor.setAttribute('content', dark ? '#241F23' : '#FAF6F0');
  }
  syncTheme();
  if (appearanceQuery) listen(appearanceQuery, 'change', event => {
    if (appearanceOverride) return;
    root.dataset.theme = event.matches ? 'dark' : 'light';
    syncTheme();
  });
  // A page restored by Back must reflect appearance changes made on the other page.
  listen(window, 'pageshow', event => {
    if (!event.persisted) return;
    try {
      const saved = localStorage.getItem('letsaimit-appearance');
      appearanceOverride = saved === 'light' || saved === 'dark' ? saved : null;
    } catch {}
    root.dataset.theme = appearanceOverride || (appearanceQuery?.matches ? 'dark' : 'light');
    syncTheme();
  });

  listen(themeButton, 'click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    appearanceOverride = root.dataset.theme;
    try { localStorage.setItem('letsaimit-appearance', root.dataset.theme); } catch {}
    syncTheme();
  });
  
  // Native disclosure navigation works without JavaScript; these add dismissal.
  const headerMenu = document.querySelector('.header-menu');
  const menuToggle = headerMenu.querySelector('summary');
  function syncMenu() {
    menuToggle.setAttribute('aria-expanded', String(headerMenu.open));
    menuToggle.setAttribute('aria-label', headerMenu.open ? 'Close navigation menu' : 'Open navigation menu');
  }
  function closeMenu(returnFocus = false) {
    headerMenu.open = false;
    syncMenu();
    if (returnFocus) menuToggle.focus();
  }
  syncMenu();
  listen(headerMenu, 'toggle', syncMenu);
  listen(headerMenu, 'click', event => {
    if (event.target.closest('a')) closeMenu();
  });
  listen(document, 'click', event => {
    if (headerMenu.open && !headerMenu.contains(event.target)) closeMenu();
  });
  listen(document, 'keydown', event => {
    if (event.key === 'Escape' && headerMenu.open) {
      event.preventDefault();
      closeMenu(true);
    }
  });

  let toastTimer;
  function notify(message) {
    if (!active) return;
    const toast = document.querySelector('#toast');
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 3200);
  }
  async function copy(text) {
    let copyTimeout;
    try {
      await Promise.race([
        navigator.clipboard.writeText(text),
        new Promise((_, reject) => { copyTimeout = setTimeout(() => reject(new Error('Clipboard unavailable')), 1000); })
      ]);
      clearTimeout(copyTimeout);
      return true;
    } catch {
      clearTimeout(copyTimeout);
      if (!active) return false;
      const previousFocus = document.activeElement;
      const input = document.createElement('textarea');
      input.value = text;
      input.style.cssText = 'position:fixed;left:-9999px;top:0';
      try {
        document.body.append(input);
        input.select();
        return document.execCommand('copy');
      } catch {
        return false;
      } finally {
        input.remove();
        previousFocus?.focus({ preventScroll: true });
      }
    }
  }
  listen(document.querySelector('.copy-email'), 'click', async (event) => {
    const button = event.currentTarget;
    const success = await copy(button.dataset.email);
    notify(success ? 'Email address copied.' : 'Copy the displayed email address.');
  });
  
  const form = document.querySelector('#contact-form');
  let composedMessage = '';
  listen(form, 'submit', (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const name = data.get('name').trim();
    const company = data.get('company').trim();
    const email = data.get('email').trim();
    const message = data.get('message').trim();
    if (!name || !message) {
      document.querySelector('#form-status').textContent = 'Please add your name and a short note.';
      return;
    }
    const subject = `Lead-to-Cash conversation${company ? ' — ' + company : ''}`;
    composedMessage = `Hi Dhiraj,\n\n${message}\n\n${name}${company ? '\n' + company : ''}\n${email}`;
    document.querySelector('#form-status').textContent = 'Your draft is ready. If your email app did not open, copy the message and email Dhiraj.';
    document.querySelector('.copy-message').hidden = false;
    navigate(`mailto:dhirajkmishra184@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(composedMessage)}`);
  });
  if (form) form.querySelector('fieldset').disabled = false;
  listen(form, 'input', () => {
    document.querySelector('.copy-message').hidden = true;
    document.querySelector('#form-status').textContent = '';
  });
  listen(document.querySelector('.copy-message'), 'click', async () => {
    const success = await copy(composedMessage);
    notify(success ? 'Message copied. Paste it into your email.' : 'Select your note above to copy it.');
  });
  
  const privacyDialog = document.querySelector('#privacy-dialog');
  listen(document.querySelector('.privacy-button'), 'click', () => privacyDialog.showModal());
  listen(document.querySelector('.dialog-close'), 'click', () => privacyDialog.close());
  listen(privacyDialog, 'click', (event) => {
    if (event.target !== privacyDialog) return;
    const rect = privacyDialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) privacyDialog.close();
  });
  
  document.querySelectorAll('details').forEach(detail => {
    listen(detail, 'toggle', () => {
      detail.querySelector('summary')?.setAttribute('aria-expanded', String(detail.open));
    });
  });

  // Match native gallery links, including results inside a closed disclosure.
  document.querySelectorAll('.career-gallery-launch[href^="#"]').forEach(link => {
    listen(link, 'click', () => {
      const target = document.getElementById(link.getAttribute('href').slice(1));
      let parent = target?.parentElement;
      while (parent) {
        if (parent.tagName === 'DETAILS') {
          parent.open = true;
          parent.querySelector('summary')?.setAttribute('aria-expanded', 'true');
        }
        parent = parent.parentElement;
      }
    });
  });
  
  // Start the image strip on the central project, as in the supplied reference.
  // It stays a native, manually scrollable region; there is no auto-rotation.
  const workStrip = document.querySelector('.work-strip');
  const workFrames = document.querySelectorAll('.strip-frame');
  function centreInitialWork() {
    if (!workStrip || workFrames.length < 2) return;
    const centre = workFrames[1];
    workStrip.scrollLeft = centre.offsetLeft - workStrip.offsetLeft + centre.offsetWidth / 2 - workStrip.clientWidth / 2;
  }
  const initialFrame = requestAnimationFrame(centreInitialWork);
  listen(window, 'load', centreInitialWork, { once: true });

  const cleanupCollage = initializePhotoCollage();
  const cleanupRecommendations = initializeRecommendations();

  return () => {
    active = false;
    listeners.forEach(remove => remove());
    clearTimeout(toastTimer);
    cancelAnimationFrame(initialFrame);
    cleanupCollage();
    cleanupRecommendations();
  };
}
