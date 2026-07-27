import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

// jsdom lacks these browser APIs used by framer-motion / Lenis / Leaflet
window.matchMedia =
  window.matchMedia ||
  ((query) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  }));

global.IntersectionObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

global.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

window.scrollTo = vi.fn();
