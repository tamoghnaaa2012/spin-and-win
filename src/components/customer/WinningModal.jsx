import React, { useState } from 'react';
import QRCode from '../common/QRCode.jsx';
import './WinningModal.css';

/**
 * Modal shown immediately after the wheel stops.
 * - Real prize: shows coupon code, QR code, copy + share actions.
 * - Losing slice: shows an encouraging "better luck next time" message.
 */
export default function WinningModal({ prize, coupon, settings, onClose, onSpinAgain, canSpinAgain }) {
  const [copied, setCopied] = useState(false);
  const isWin = Boolean(coupon);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(coupon.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Copy failed:', err);
      // Fallback for browsers without clipboard API permission
      const textarea = document.createElement('textarea');
      textarea.value = coupon.code;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  async function handleShare() {
    const shareText = `I just won "${prize.label}" on ${settings?.brandName || 'Spin & Win'}! Coupon code: ${coupon.code}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: settings?.brandName || 'Spin & Win', text: shareText });
      } catch (err) {
        if (err.name !== 'AbortError') console.error('Share failed:', err);
      }
    } else {
      // Fallback: copy the share text to the clipboard.
      try {
        await navigator.clipboard.writeText(shareText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error('Share fallback failed:', err);
      }
    }
  }

  return (
    <div className="winning-modal__backdrop" role="dialog" aria-modal="true" aria-label={isWin ? 'You won!' : 'Spin result'}>
      <div className={`winning-modal ${isWin ? 'winning-modal--win' : 'winning-modal--lose'}`}>
        <button className="winning-modal__close" onClick={onClose} aria-label="Close">
          ×
        </button>

        <div className="winning-modal__icon">{prize.icon || (isWin ? '🎉' : '🙃')}</div>

        {isWin ? (
          <>
            <h2>Congratulations!</h2>
            <p className="winning-modal__prize-label">You won: {prize.label}</p>

            <div className="winning-modal__coupon">
              <span className="winning-modal__coupon-label">Your coupon code</span>
              <span className="winning-modal__coupon-code">{coupon.code}</span>
            </div>

            <QRCode value={coupon.code} size={150} />

            <div className="winning-modal__actions">
              <button className="winning-modal__btn winning-modal__btn--primary" onClick={handleCopy}>
                {copied ? 'Copied ✓' : 'Copy code'}
              </button>
              <button className="winning-modal__btn" onClick={handleShare}>
                Share
              </button>
            </div>

            {settings?.termsText && <p className="winning-modal__terms">{settings.termsText}</p>}
          </>
        ) : (
          <>
            <h2>So close!</h2>
            <p className="winning-modal__prize-label">{prize.label || 'Better luck next time!'}</p>
            <p className="winning-modal__subtext">Thanks for playing — come back again soon.</p>
          </>
        )}

        <div className="winning-modal__footer-actions">
          {canSpinAgain && (
            <button className="winning-modal__btn winning-modal__btn--ghost" onClick={onSpinAgain}>
              Spin again
            </button>
          )}
          <button className="winning-modal__btn winning-modal__btn--ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
