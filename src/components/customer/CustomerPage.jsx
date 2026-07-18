import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import SpinWheel from './SpinWheel.jsx';
import SpinButton from './SpinButton.jsx';
import WinningModal from './WinningModal.jsx';
import LoadingSpinner from '../common/LoadingSpinner.jsx';
import { getEligiblePrizes, selectWeightedPrize, isCampaignActive } from '../../utils/prizeSelection.js';
import { generateUniqueCouponCode } from '../../utils/couponGenerator.js';
import { celebrateWin } from '../../utils/confetti.js';
import { playWinChime, playLoseTone } from '../../utils/sound.js';
import * as db from '../../services/database.js';
import './CustomerPage.css';

export default function CustomerPage() {
  const { prizes, settings, isLoading, error, setPrizesLocal } = useApp();
  const [spinRequest, setSpinRequest] = useState(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [result, setResult] = useState(null); // { prize, coupon | null }
  const [spinError, setSpinError] = useState('');
  const [existingCodes, setExistingCodes] = useState(new Set());

  const eligiblePrizes = useMemo(
    () => getEligiblePrizes(prizes).sort((a, b) => a.order - b.order),
    [prizes]
  );

  const campaignActive = useMemo(() => isCampaignActive(settings), [settings]);

  async function handleSpin() {
    setSpinError('');
    if (isSpinning) return;

    const winningPrize = selectWeightedPrize(prizes);
    if (!winningPrize) {
      setSpinError('No prizes are currently available. Please check back later!');
      return;
    }

    const targetIndex = eligiblePrizes.findIndex((p) => p.id === winningPrize.id);
    if (targetIndex === -1) {
      setSpinError('Something went wrong selecting a prize. Please try again.');
      return;
    }

    setIsSpinning(true);
    setResult({ prize: winningPrize, pending: true });
    setSpinRequest({ targetIndex, requestId: Date.now() });
  }

  async function handleSpinComplete() {
    const winningPrize = result?.prize;
    setIsSpinning(false);
    if (!winningPrize) return;

    const isLoss = Boolean(winningPrize.isLosingSlice);

    if (isLoss) {
      if (settings?.soundEnabled) playLoseTone();
      setResult({ prize: winningPrize, coupon: null });
      return;
    }

    try {
      const code = generateUniqueCouponCode(settings?.couponPrefix, existingCodes);
      const coupon = {
        id: `coupon-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        code,
        prizeId: winningPrize.id,
        prizeLabel: winningPrize.label,
        createdAt: new Date().toISOString(),
        redeemed: false
      };
      const historyRecord = {
        id: `spin-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        prizeId: winningPrize.id,
        prizeLabel: winningPrize.label,
        couponCode: code,
        timestamp: new Date().toISOString()
      };

      const updatedPrizes = await db.recordSpinResult({
        prizes,
        winningPrize,
        coupon,
        historyRecord
      });

      // Sync local prize state (winnersCount) without a full refetch --
      // db.recordSpinResult() has already persisted this to the database.
      setPrizesLocal(updatedPrizes);

      setExistingCodes((prev) => new Set(prev).add(code));
      setResult({ prize: winningPrize, coupon });

      if (settings?.soundEnabled) playWinChime();
      if (settings?.confettiEnabled !== false) celebrateWin();
    } catch (err) {
      console.error('Failed to record spin result:', err);
      setSpinError('Your prize could not be saved. Please try spinning again.');
      setResult(null);
    }
  }

  function closeModal() {
    setResult(null);
  }

  function spinAgain() {
    setResult(null);
    handleSpin();
  }

  if (isLoading) return <LoadingSpinner label="Loading the wheel…" fullscreen />;

  return (
    <div className="customer-page">
      <div className="customer-page__stars" aria-hidden="true" />

      <header className="customer-page__header">
        {settings?.logoUrl && (
          <img src={settings.logoUrl} alt={`${settings.brandName} logo`} className="customer-page__logo" />
        )}
        <h1>{settings?.brandName || 'Spin & Win'}</h1>
        <p>{settings?.tagline}</p>
      </header>

      {!campaignActive ? (
        <div className="customer-page__notice">
          <p>This promotion isn't currently running. Please check back later!</p>
        </div>
      ) : eligiblePrizes.length === 0 ? (
        <div className="customer-page__notice">
          <p>All prizes have been claimed. Thanks for your interest!</p>
        </div>
      ) : (
        <>
          <SpinWheel
            prizes={eligiblePrizes}
            settings={settings}
            spinRequest={spinRequest}
            onSpinComplete={handleSpinComplete}
            size={Math.min(360, typeof window !== 'undefined' ? window.innerWidth - 48 : 340)}
          />

          <div className="customer-page__controls">
            <SpinButton onClick={handleSpin} disabled={isSpinning} spinning={isSpinning} label={settings?.buttonText} />
            {spinError && <p className="customer-page__error">{spinError}</p>}
          </div>
        </>
      )}

      {error && <p className="customer-page__error">{error}</p>}

      {result && !result.pending && (
        <WinningModal
          prize={result.prize}
          coupon={result.coupon}
          settings={settings}
          onClose={closeModal}
          onSpinAgain={spinAgain}
          canSpinAgain={eligiblePrizes.length > 0 && campaignActive}
        />
      )}

      <footer className="customer-page__footer">
        <a href="#/admin" className="customer-page__admin-link">
          Admin login
        </a>
      </footer>
    </div>
  );
}
