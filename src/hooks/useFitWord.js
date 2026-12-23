import { useLayoutEffect, useRef } from 'react';

const MAX_ZOOM = 1.4;
const PHONE = '(max-width: 768px)';

/**
 * On phones, sizes a word to fill the board: short words grow so each letter is
 * easier to tap, long ones shrink so they never run off the side.
 */
export const useFitWord = (word) => {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const el = ref.current;
    const fit = () => {
      if (!el) return;
      el.style.zoom = 1;
      if (!window.matchMedia?.(PHONE).matches) return;
      const board = el.parentElement;
      const page = board.parentElement;
      const inner = (node) => {
        const css = getComputedStyle(node);
        return parseFloat(css.paddingLeft) + parseFloat(css.paddingRight);
      };
      const room = page.clientWidth - inner(page) - inner(board) - 4;
      if (el.offsetWidth > 0) {
        el.style.zoom = Math.min(MAX_ZOOM, room / el.offsetWidth);
      }
    };

    fit();
    window.addEventListener('resize', fit);
    let active = true;
    document.fonts?.ready.then(() => active && fit());
    return () => {
      active = false;
      window.removeEventListener('resize', fit);
    };
  }, [word]);

  return ref;
};
