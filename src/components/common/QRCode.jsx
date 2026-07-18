import React, { useEffect, useRef, useState } from 'react';
import QRCodeLib from 'qrcode';

/**
 * Renders a QR code for the given text/URL onto a canvas.
 * Used on the winning popup so a coupon can be scanned/saved from a phone,
 * or shown to a cashier at checkout.
 */
export default function QRCode({ value, size = 160, bgColor = '#FFFFFF', fgColor = '#1B1035' }) {
  const canvasRef = useRef(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!value || !canvasRef.current) return;
    QRCodeLib.toCanvas(
      canvasRef.current,
      value,
      {
        width: size,
        margin: 1,
        color: { dark: fgColor, light: bgColor }
      },
      (err) => {
        if (err) {
          console.error('QR code generation failed:', err);
          setError('Could not generate QR code.');
        } else {
          setError('');
        }
      }
    );
  }, [value, size, bgColor, fgColor]);

  if (!value) return null;

  return (
    <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        role="img"
        aria-label={`QR code for coupon ${value}`}
        style={{ borderRadius: 12, boxShadow: '0 4px 14px rgba(0,0,0,0.25)' }}
      />
      {error && <span style={{ fontSize: 12, color: '#FF5D8F' }}>{error}</span>}
    </div>
  );
}
