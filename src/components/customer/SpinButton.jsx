import React from 'react';
import './SpinButton.css';

export default function SpinButton({ onClick, disabled, spinning, label = 'SPIN THE WHEEL' }) {
  return (
    <button
      className={`spin-button ${spinning ? 'spin-button--spinning' : ''}`}
      onClick={onClick}
      disabled={disabled || spinning}
      aria-busy={spinning}
    >
      {spinning ? 'Spinning…' : label}
    </button>
  );
}
