// Icons, mobile menu, page transitions and contact form
if (window.lucide) lucide.createIcons();

const menu = document.querySelector('.menu');
const links = document.getElementById('links');
menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', links.classList.toggle('open'));
});

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('a[href$=".html"]').forEach(a => {
  a.addEventListener('click', e => {
    if (still || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    document.body.classList.add('leaving');
    setTimeout(() => { location.href = a.href; }, 230);
  });
});
// Restore the page when the visitor uses the Back button
addEventListener('pageshow', () => document.body.classList.remove('leaving'));

const form = document.getElementById('contact-form');
if (form) {
  const status = document.getElementById('status');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const data = new FormData(form);
    if (form.action.includes('YOUR_FORM_ID')) {
      const body = `${data.get('message')}\n\nFrom: ${data.get('name')} (${data.get('email')})`;
      location.href = `mailto:${form.dataset.email}?subject=Portfolio enquiry&body=${encodeURIComponent(body)}`;
      status.textContent = 'Opening your email app. Press send there to deliver the message.';
      return;
    }
    status.textContent = 'Sending…';
    try {
      const res = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error();
      form.reset();
      status.textContent = 'Message sent.';
    } catch {
      status.textContent = `Message not sent. Please email ${form.dataset.email}.`;
    }
  });
}
