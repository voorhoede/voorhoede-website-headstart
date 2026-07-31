const MIN_INTERVAL = 35;
const MAX_INTERVAL = 70;
const BASE_DURATION = 1000;

function initSelfTypingText(root: HTMLElement) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const text = root.dataset.text ?? '';
  const output = root.querySelector<HTMLElement>('.self-typing-text__text');
  if (!output || !text) return;

  const characters = text.split('');
  const intervalByDuration = BASE_DURATION / text.length;
  const interval = [MIN_INTERVAL, Math.round(intervalByDuration), MAX_INTERVAL].sort(
    (a, b) => a - b,
  )[1];

  root.classList.add('self-typing-text--enhanced');
  output.textContent = '';
  let index = 0;

  const timer = window.setInterval(() => {
    if (index >= characters.length) {
      window.clearInterval(timer);
      root.classList.add('self-typing-text--ended');
      return;
    }
    const character = characters[index];
    if (character) {
      output.textContent += character;
      index += 1;
    }
  }, interval);
}

document
  .querySelectorAll<HTMLElement>('[data-self-typing-text]')
  .forEach(initSelfTypingText);
