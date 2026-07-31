/**
 * Smooth-scroll the page when the down control is activated.
 */
function initScrollTo(root: HTMLElement) {
  if (root.dataset.scrollTo !== 'down') return;

  const activate = () => {
    window.scrollBy({
      top: Math.max(window.innerHeight * 0.75, 320),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    });
  };

  root.setAttribute('role', 'button');
  root.setAttribute('tabindex', '0');
  root.setAttribute('aria-label', 'Scroll down');
  root.addEventListener('click', activate);
  root.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      activate();
    }
  });
}

document.querySelectorAll<HTMLElement>('[data-scroll-to]').forEach(initScrollTo);
