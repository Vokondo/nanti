// =====================================================================
//  Services page: each service section has its own accordion,
//  with one point open at a time.
// =====================================================================

document.querySelectorAll('.svc-items').forEach(list => {
  const items = [...list.querySelectorAll('.svc-item')];
  items.forEach(it => {
    it.querySelector('.svc-q').addEventListener('click', () => {
      const wasOpen = it.classList.contains('is-open');
      items.forEach(other => {
        const on = other === it && !wasOpen;
        other.classList.toggle('is-open', on);
        other.querySelector('.svc-q').setAttribute('aria-expanded', on);
      });
    });
  });
});
