/**
 * Easy default customization for your Happy New Year wish page.
 * You can edit these values directly, or use the "Customize" button
 * on the page to personalize and generate a shareable link.
 */
window.WISH_CONFIG = {
  // Leave blank to auto-pick the upcoming/current New Year (e.g., 2027 on Dec 31, 2026)
  year: '',
  greeting: 'Happy New Year',
  // Recipient name (optional, shown like "Dear Alex," and fired in the sky!)
  to: '',
  // Main wish message
  message:
    'May 2027 bring you endless happiness, good health, peace of mind, and success in everything you dream of.',
  // Rotating well wishes displayed gently below the main message
  wellWishes: [
    'May every day of 2027 be brighter, calmer, and full of little joys.',
    'Wishing you strong health, warm smiles, and people who truly care.',
    'May all your hard work turn into proud moments and big wins this year.',
    'Here is to fresh starts, brave dreams, and memories worth keeping forever.',
    'May peace stay in your heart and good luck follow every step you take.',
    'Naya saal khushiyan, sehat, tarakki aur dher saari kamyabi lekar aaye.',
  ],
  // Sender signature (optional, shown like "— Dhruv")
  from: '',
  // Default theme: 'royal-gold' | 'midnight-neon' | 'rose-gold' | 'emerald-night'
  theme: 'royal-gold',
  // Show live countdown until midnight of the target year
  showCountdown: true,
  // Show the intro "Tap to Open Your New Year Wish" overlay
  showIntro: true,
  // Auto-launch sky shots interval (lower = more fireworks)
  autoLaunchInterval: 62,
  // Show the "Customize" button (set false if sharing a locked final wish)
  showCustomizeButton: true,
};
