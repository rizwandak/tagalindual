import { useEffect } from 'react';
import Lenis from 'lenis';

/**
 * Mengaktifkan smooth scrolling Lenis di halaman peta belajar (/) & guidebook.
 * Tidak dipasang di halaman kuis agar gesture drag-and-drop sentuh tidak terganggu.
 */
export function useLenisScroll(enabled = true) {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [enabled]);
}
