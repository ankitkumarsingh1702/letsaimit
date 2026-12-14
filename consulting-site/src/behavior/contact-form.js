import { submitContact } from './contact-submit.js';

const controllers = new WeakMap();
const keys = ['name', 'company', 'email', 'message'];
const unavailableMessage = 'Message not sent. Please use email below.';
const failureMessage = 'We couldn’t confirm your message. Your details are still here; please retry.';

export function initializeContactForm({ form = document.querySelector('#contact-form'), submit = submitContact } = {}) {
  if (!form) return () => {};
  controllers.get(form)?.();

  const fieldset = form.querySelector('fieldset');
  const button = form.querySelector('[type="submit"]');
  const status = form.querySelector('#form-status');
  const fields = Object.fromEntries(keys.map(key => [key, form.elements.namedItem(key)]));
  const buttonText = button?.textContent;
  const buttonDisabled = button?.disabled;
  const initialBusy = form.getAttribute('aria-busy');
  let active = true, pending = false, revision = 0;

  const restoreButton = () => {
    if (button) {
      button.disabled = buttonDisabled;
      button.textContent = buttonText;
    }
    if (initialBusy === null) form.removeAttribute('aria-busy');
    else form.setAttribute('aria-busy', initialBusy);
  };
  const onEdit = event => {
    if (!keys.some(key => fields[key] === event.target)) return;
    event.target.setCustomValidity('');
    revision += 1;
    if (!pending && status) status.textContent = '';
  };
  const onSubmit = async event => {
    event.preventDefault();
    if (!active || pending) return;

    const original = Object.fromEntries(keys.map(key => [key, fields[key].value]));
    const payload = Object.fromEntries(keys.map(key => [key, original[key].trim()]));
    for (const key of ['name', 'email', 'message']) {
      fields[key].setCustomValidity(payload[key] ? '' : 'Please complete this field.');
    }
    if (!form.reportValidity()) return;

    const submittedRevision = revision;
    pending = true;
    form.setAttribute('aria-busy', 'true');
    if (button) {
      button.disabled = true;
      button.textContent = 'Sending…';
    }
    if (status) status.textContent = '';
    try {
      const result = await submit(payload);
      if (!active) return;
      if (result?.status === 'sent') {
        const unchanged = revision === submittedRevision && keys.every(key => fields[key].value === original[key]);
        if (unchanged) form.reset();
        if (status) status.textContent = unchanged ? 'Message received. The admin team can now respond by email.' : 'Message received. Your new edits have been kept.';
      } else if (status) {
        status.textContent = result?.status === 'not-configured' ? unavailableMessage
          : result?.limited ? 'Please wait a few minutes before sending again. Your message is still here.' : failureMessage;
        if (fields[result?.field]) fields[result.field].focus();
      }
    } catch {
      if (active && status) status.textContent = failureMessage;
    } finally {
      if (active) {
        pending = false;
        restoreButton();
      }
    }
  };
  const cleanup = () => {
    if (!active) return;
    active = false;
    form.removeEventListener('submit', onSubmit);
    form.removeEventListener('input', onEdit);
    form.removeEventListener('change', onEdit);
    restoreButton();
    Object.values(fields).forEach(field => field.setCustomValidity(''));
    if (fieldset) fieldset.disabled = true;
    controllers.delete(form);
  };

  form.addEventListener('submit', onSubmit);
  form.addEventListener('input', onEdit);
  form.addEventListener('change', onEdit);
  controllers.set(form, cleanup);
  if (fieldset) fieldset.disabled = false;
  return cleanup;
}
