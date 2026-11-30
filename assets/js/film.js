/* Fútbol Premier: opens a video over the page. Nothing downloads until it is opened. */
for (const btn of document.querySelectorAll('[data-video]')) {
  const box = document.getElementById(btn.dataset.video), video = box.querySelector('video');
  btn.addEventListener('click', () => { box.showModal(); video.play().catch(() => {}); });
  box.querySelector('.film-close').addEventListener('click', () => box.close());
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('close', () => video.pause());
}
