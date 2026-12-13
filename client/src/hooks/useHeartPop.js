import { useRef, useEffect, useCallback } from 'react';
import { animate, createScope, cleanInlineStyles } from 'animejs';

/**
 * Animates a clicked wishlist heart element with a brief scale pop.
 * Cleans up all active scopes on unmount via scope.revert().
 */
export const useHeartPop = () => {
  const activeScopesRef = useRef(new Set());

  useEffect(() => {
    const scopes = activeScopesRef.current;
    return () => {
      scopes.forEach((scope) => {
        try {
          scope.revert();
        } catch {
          // Ignore cleanup errors
        }
      });
      scopes.clear();
    };
  }, []);

  const triggerHeartPop = useCallback((buttonOrIconEl) => {
    if (!buttonOrIconEl || typeof window === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const target = buttonOrIconEl.querySelector?.('svg') || buttonOrIconEl;
    if (!target) return;

    let scope = null;
    try {
      scope = createScope().add(() => {
        animate(target, {
          scale: [1, 1.38, 0.9, 1.12, 1],
          duration: 380,
          ease: 'outQuad',
          onComplete: (self) => {
            cleanInlineStyles(self);
            if (scope) activeScopesRef.current.delete(scope);
          }
        });
      });
      activeScopesRef.current.add(scope);
    } catch {
      // Keep heart visible if animation fails
    }
  }, []);

  return { triggerHeartPop };
};
