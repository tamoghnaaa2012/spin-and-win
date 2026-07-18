// ============================================================================
// Prize selection business logic.
// Pure functions, no side effects -- easy to unit test and reuse from either
// the customer wheel or an admin "test spin" tool.
// ============================================================================

/**
 * Returns only the prizes that are currently eligible to be won:
 *  - enabled === true
 *  - not exhausted (maxWinners is 0/unlimited, OR winnersCount < maxWinners)
 * This is how "automatically remove exhausted prizes" is implemented: rather
 * than mutating stored data, exhausted/disabled prizes are simply filtered
 * out of every wheel render and every selection round in real time.
 */
export function getEligiblePrizes(prizes) {
  return (prizes || [])
    .filter((p) => p.enabled)
    .filter((p) => !p.maxWinners || p.maxWinners <= 0 || p.winnersCount < p.maxWinners)
    .filter((p) => Number(p.probability) > 0);
}

/**
 * Weighted-random selection among eligible prizes.
 * Each prize's `probability` field is treated as a relative weight (they do
 * not need to sum to 100 -- they are normalized automatically).
 *
 * Returns the selected prize object, or null if no prize is eligible.
 */
export function selectWeightedPrize(prizes) {
  const eligible = getEligiblePrizes(prizes);
  if (eligible.length === 0) return null;

  const totalWeight = eligible.reduce((sum, p) => sum + Number(p.probability), 0);
  if (totalWeight <= 0) return null;

  let roll = Math.random() * totalWeight;
  for (const prize of eligible) {
    roll -= Number(prize.probability);
    if (roll <= 0) return prize;
  }
  // Floating point safety net: fall back to the last eligible prize.
  return eligible[eligible.length - 1];
}

/**
 * Given the full (ordered) prize list and the winning prize, compute the
 * canvas wheel index needed to point the wheel at that prize. The wheel only
 * ever renders eligible prizes, so index is calculated against that subset,
 * matching what SpinWheel.jsx draws.
 */
export function getPrizeWheelIndex(prizes, winningPrize) {
  const eligible = getEligiblePrizes(prizes).sort((a, b) => a.order - b.order);
  return eligible.findIndex((p) => p.id === winningPrize.id);
}

/**
 * Checks whether "now" falls within an optional campaign date window.
 * If start/end are blank, that side of the window is considered open-ended.
 */
export function isCampaignActive(settings, now = new Date()) {
  if (!settings) return true;
  const start = settings.campaignStart ? new Date(settings.campaignStart) : null;
  const end = settings.campaignEnd ? new Date(settings.campaignEnd) : null;
  if (start && now < start) return false;
  if (end && now > end) return false;
  return true;
}
