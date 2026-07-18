import React, { useEffect, useRef, useState, useMemo } from 'react';
import './SpinWheel.css';

/**
 * Canvas-based spin wheel.
 *
 * Drawing strategy: the wheel face is drawn ONCE onto a <canvas> as a static
 * image. Spinning is then done by CSS-rotating the canvas element itself
 * (GPU accelerated, smooth on mobile) rather than re-drawing every frame.
 *
 * Segment 0 is always centered at the top (12 o'clock / pointer position)
 * when rotation = 0deg, which keeps the rotation math in this component and
 * the winning-index math in utils/prizeSelection.js in agreement.
 *
 * Props:
 *  - prizes: ordered array of ELIGIBLE prizes to render as segments
 *  - settings: branding settings (border/pointer color etc.)
 *  - spinRequest: { targetIndex, requestId } | null -- bump requestId with a
 *    new targetIndex to trigger a spin animation toward that segment
 *  - onSpinComplete: called once the CSS rotation transition finishes
 *  - size: wheel diameter in px
 */
export default function SpinWheel({ prizes, settings, spinRequest, onSpinComplete, size = 340 }) {
  const canvasRef = useRef(null);
  const wrapperRef = useRef(null);
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const lastRequestId = useRef(null);

  const segmentAngle = 360 / Math.max(prizes.length, 1);
  const spinDuration = settings?.spinDurationSeconds || 5;

  // --- Draw the static wheel face whenever prizes/size change ---
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prizes.length === 0) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, size, size);

    const cx = size / 2;
    const cy = size / 2;
    const radius = size / 2 - 6;
    const segRad = (segmentAngle * Math.PI) / 180;

    prizes.forEach((prize, i) => {
      const startAngle = -Math.PI / 2 - segRad / 2 + i * segRad;
      const endAngle = startAngle + segRad;

      // Segment wedge
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = prize.color || '#8B7BD8';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.stroke();

      // Label (icon + text), rotated to read outward along the segment center
      const midAngle = startAngle + segRad / 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(midAngle);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#1B1035';

      const labelRadius = radius - 18;
      if (prize.icon) {
        ctx.font = `${Math.max(size * 0.055, 16)}px sans-serif`;
        ctx.fillText(prize.icon, labelRadius, -6);
      }
      ctx.font = `700 ${Math.max(size * 0.032, 10)}px 'Baloo 2', sans-serif`;
      const label = truncateLabel(ctx, prize.label, radius * 0.62);
      ctx.fillText(label, labelRadius, 14);
      ctx.restore();
    });

    // Outer rim
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.lineWidth = 8;
    ctx.strokeStyle = settings?.wheelBorderColor || '#1B1035';
    ctx.stroke();
  }, [prizes, size, segmentAngle, settings?.wheelBorderColor]);

  // --- Trigger a spin when a new spinRequest arrives ---
  useEffect(() => {
    if (!spinRequest || spinRequest.requestId === lastRequestId.current) return;
    if (prizes.length === 0) return;

    lastRequestId.current = spinRequest.requestId;
    const { targetIndex } = spinRequest;

    // Angle (clockwise from top) of the target segment's center.
    const targetCenterAngle = targetIndex * segmentAngle;

    // Small randomized offset within the segment so it doesn't always land
    // dead-center (feels more natural), while staying safely inside the slice.
    const maxJitter = segmentAngle * 0.32;
    const jitter = (Math.random() * 2 - 1) * maxJitter;

    const fullSpins = 6; // purely visual -- number of full rotations before landing
    const currentMod = ((rotation % 360) + 360) % 360;
    // Degrees needed so that (rotation + delta) lands target center at top (0deg).
    const neededMod = ((360 - targetCenterAngle - jitter) % 360 + 360) % 360;
    let delta = neededMod - currentMod;
    if (delta < 0) delta += 360;

    setIsSpinning(true);
    setRotation((prev) => prev + fullSpins * 360 + delta);
  }, [spinRequest, prizes.length, rotation, segmentAngle]);

  function handleTransitionEnd(e) {
    if (e.target !== wrapperRef.current) return;
    if (!isSpinning) return;
    setIsSpinning(false);
    onSpinComplete?.();
  }

  const wrapperStyle = useMemo(
    () => ({
      width: size,
      height: size,
      transform: `rotate(${rotation}deg)`,
      transitionDuration: `${spinDuration}s`
    }),
    [rotation, size, spinDuration]
  );

  return (
    <div className="spin-wheel" style={{ width: size, height: size }}>
      <div
        className="spin-wheel__pointer"
        style={{ borderTopColor: settings?.pointerColor || '#FFB627' }}
        aria-hidden="true"
      />
      <div
        ref={wrapperRef}
        className={`spin-wheel__rotor ${isSpinning ? 'spin-wheel__rotor--spinning' : ''}`}
        style={wrapperStyle}
        onTransitionEnd={handleTransitionEnd}
      >
        <canvas ref={canvasRef} role="img" aria-label="Prize wheel" />
      </div>
      <div className="spin-wheel__hub" aria-hidden="true" />
    </div>
  );
}

function truncateLabel(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let truncated = text;
  while (truncated.length > 1 && ctx.measureText(`${truncated}…`).width > maxWidth) {
    truncated = truncated.slice(0, -1);
  }
  return `${truncated}…`;
}
