const POPOVER_ID = 'glossary-popover';

function onDocumentClick(event: MouseEvent) {
  const target = (event.target as Element | null)?.closest<HTMLAnchorElement>(
    'a[data-glossary-term], a[href^="#footnote-"]',
  );
  if (!target) return;

  const href = target.getAttribute('href');
  if (!href?.startsWith('#')) return;

  const footnote = document.querySelector(href);
  const popover = document.getElementById(POPOVER_ID);
  if (!footnote || !popover) return;

  event.preventDefault();
  popover.innerHTML = footnote.innerHTML;
  try {
    (popover as HTMLElement & { showPopover?: () => void }).showPopover?.();
  } catch {
    // Unsupported browsers fall back to in-page footnote anchors.
  }
}

document.addEventListener('click', onDocumentClick);
