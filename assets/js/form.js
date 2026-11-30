/* Fútbol Premier: contact form. Works with or without the 3D world.
   Without JavaScript the form still posts to send.php. */
const form = document.getElementById('inquiry-form');
const note = document.getElementById('form-note');
const button = form.querySelector('button[type=submit]');
const fields = [...form.querySelectorAll('[data-lamp]')];

const problem = el => {
  const v = el.validity, name = el.labels[0].childNodes[0].textContent.trim().toLowerCase();
  if (v.valueMissing || !el.value.trim()) return el.tagName === 'SELECT' ? 'Please choose an option.' : `Please enter the ${name}.`;
  if (v.typeMismatch) return 'Please enter a full email address, like name@example.com.';
  if (v.badInput || v.rangeUnderflow || v.rangeOverflow || v.stepMismatch) return 'Please enter the age in years, as a whole number.';
  return el.validationMessage;
};
const show = (el, text) => {
  const out = document.getElementById(el.id + '-error');
  out.textContent = text || '';
  el.setAttribute('aria-invalid', String(!!text));
};
const bad = el => !el.value.trim() || !el.checkValidity();

form.noValidate = true;
for (const el of fields) {
  el.addEventListener('blur', () => { if (el.value.trim() && bad(el)) show(el, problem(el)); });
  el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true' && !bad(el)) show(el, ''); });
}

const say = (text, kind) => { note.textContent = text; note.className = kind; };

form.addEventListener('submit', async e => {
  e.preventDefault();
  const wrong = fields.filter(bad);
  fields.forEach(el => show(el, wrong.includes(el) ? problem(el) : ''));
  if (wrong.length) { say('', ''); wrong[0].focus(); return; }

  // the static preview has no mail server, so it must never look as if a message was sent
  if (form.dataset.preview !== undefined) {
    say('This is a design preview, so nothing was sent. On the live site this message goes to Fútbol Premier.', 'info');
    return;
  }
  button.disabled = true;
  say('Sending your inquiry.', 'info');
  try {
    const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
    const data = await res.json();
    if (data.ok) {
      form.reset();
      say('Thank you. Your inquiry was sent. Please wait for our confirmation before attending.', 'good');
      document.dispatchEvent(new Event('inquiry-sent'));
    } else {
      for (const [id, text] of Object.entries(data.errors || {})) { const el = document.getElementById(id); if (el) show(el, text); }
      say(data.message || 'Please check the fields above.', 'bad');
    }
  } catch (err) {
    say('We could not send your inquiry. Please call or WhatsApp 305-274-4440, or email info@futbolpremier.com.', 'bad');
  }
  button.disabled = false;
  note.focus();
});
