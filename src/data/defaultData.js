// Default seed data. This is only used the very first time the app runs
// (when no prizes/settings exist yet in the database). Feel free to edit
// these defaults, or just change everything from the Admin Panel afterwards.

export const DEFAULT_PRIZES = [
  {
    id: 'prize-1',
    label: '10% Off',
    icon: '🎉',
    color: '#FF5D8F',
    probability: 30,
    maxWinners: 0, // 0 = unlimited
    winnersCount: 0,
    enabled: true,
    order: 0
  },
  {
    id: 'prize-2',
    label: 'Free Shipping',
    icon: '🚚',
    color: '#FFB627',
    probability: 25,
    maxWinners: 0,
    winnersCount: 0,
    enabled: true,
    order: 1
  },
  {
    id: 'prize-3',
    label: '20% Off',
    icon: '🔥',
    color: '#34E4B8',
    probability: 15,
    maxWinners: 100,
    winnersCount: 0,
    enabled: true,
    order: 2
  },
  {
    id: 'prize-4',
    label: 'Try Again',
    icon: '🙃',
    color: '#8B7BD8',
    probability: 15,
    maxWinners: 0,
    winnersCount: 0,
    enabled: true,
    order: 3,
    // A "losing" slice: no coupon is generated and no confetti plays when
    // this slice is landed on. Set to false (or omit) for real prizes.
    isLosingSlice: true
  },
  {
    id: 'prize-5',
    label: 'Free Gift',
    icon: '🎁',
    color: '#FF8A5B',
    probability: 10,
    maxWinners: 25,
    winnersCount: 0,
    enabled: true,
    order: 4
  },
  {
    id: 'prize-6',
    label: '50% Off',
    icon: '💎',
    color: '#5BC0FF',
    probability: 5,
    maxWinners: 5,
    winnersCount: 0,
    enabled: true,
    order: 5
  }
];

export const DEFAULT_SETTINGS = {
  brandName: 'Spin & Win',
  tagline: 'Give it a spin — a reward is waiting!',
  logoUrl: '',
  primaryColor: '#FFB627',
  secondaryColor: '#FF5D8F',
  wheelBorderColor: '#1B1035',
  pointerColor: '#FFB627',
  buttonText: 'SPIN THE WHEEL',
  soundEnabled: true,
  confettiEnabled: true,
  spinDurationSeconds: 5,
  termsText: 'One spin per customer. Coupons valid for 30 days from the date issued.',
  campaignStart: '',
  campaignEnd: '',
  couponPrefix: 'WIN',
  requireContactInfo: false
};
