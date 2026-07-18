import confetti from 'canvas-confetti';

/**
 * Fires a celebratory confetti burst from both bottom corners of the screen.
 * Called when a customer wins a real prize (not on "Try Again" outcomes).
 */
export function celebrateWin() {
  const colors = ['#FFB627', '#FF5D8F', '#34E4B8', '#F5F3FF'];
  const duration = 1500;
  const end = Date.now() + duration;

  (function frame() {
    confetti({
      particleCount: 4,
      angle: 60,
      spread: 65,
      origin: { x: 0, y: 0.8 },
      colors
    });
    confetti({
      particleCount: 4,
      angle: 120,
      spread: 65,
      origin: { x: 1, y: 0.8 },
      colors
    });
    if (Date.now() < end) requestAnimationFrame(frame);
  })();

  // A bigger celebratory burst from the center, slightly delayed.
  setTimeout(() => {
    confetti({
      particleCount: 120,
      spread: 100,
      origin: { y: 0.6 },
      colors
    });
  }, 250);
}
