class AppMobileMenu extends HTMLElement {
  #toggle: HTMLButtonElement | null = null;
  #panel: HTMLElement | null = null;
  #iconOpen: HTMLElement | null = null;
  #iconClose: HTMLElement | null = null;
  #labelOpen: HTMLElement | null = null;
  #labelClose: HTMLElement | null = null;
  #open = false;

  connectedCallback() {
    this.#toggle = this.querySelector('[data-mobile-menu-toggle]');
    this.#panel = this.querySelector('[data-mobile-menu-panel]');
    this.#iconOpen = this.querySelector('[data-icon-open]');
    this.#iconClose = this.querySelector('[data-icon-close]');
    this.#labelOpen = this.querySelector('[data-label-open]');
    this.#labelClose = this.querySelector('[data-label-close]');
    this.#toggle?.addEventListener('click', this.#onToggle);
  }

  disconnectedCallback() {
    this.#toggle?.removeEventListener('click', this.#onToggle);
    document.body.classList.remove('scroll-lock');
  }

  #onToggle = () => {
    this.#open = !this.#open;
    this.#panel?.toggleAttribute('hidden', !this.#open);
    this.#toggle?.setAttribute('aria-expanded', String(this.#open));
    this.#toggle?.classList.toggle('app-mobile-menu__button--open', !this.#open);
    this.#toggle?.classList.toggle('app-mobile-menu__button--close', this.#open);
    this.#iconOpen?.toggleAttribute('hidden', this.#open);
    this.#iconClose?.toggleAttribute('hidden', !this.#open);
    this.#labelOpen?.toggleAttribute('hidden', this.#open);
    this.#labelClose?.toggleAttribute('hidden', !this.#open);
    document.body.classList.toggle('scroll-lock', this.#open);
    this.#toggle?.focus();
  };
}

if (!customElements.get('app-mobile-menu')) {
  customElements.define('app-mobile-menu', AppMobileMenu);
}
