(() => {
  'use strict';
  const m = () => 'mailto:' + atob('ZmxvcmU5ODE5QGdtYWlsLmNvbQ==');
  document.querySelectorAll('a.mail').forEach(a => {
    const arm = () => { a.href = m(); };
    a.addEventListener('pointerenter', arm);
    a.addEventListener('focus', arm);
    a.addEventListener('click', e => { e.preventDefault(); location.href = m(); });
  });
  document.getElementById('y').textContent = new Date().getFullYear();
})();
