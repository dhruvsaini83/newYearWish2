/**
 * Main App Controller:
 * - Customizable wish (URL params > wish.config.js > smart defaults)
 * - Intro envelope reveal (unlocks audio + starts opening volley + sky text)
 * - Live countdown to midnight + automatic Grand Finale
 * - 4 color themes + 3D year tilt
 * - PNG greeting card export + WhatsApp/native share
 */
(function () {
  const defaults = window.WISH_CONFIG || {};
  const VALID_THEMES = ['royal-gold', 'midnight-neon', 'rose-gold', 'emerald-night'];
  const THEME_TO_CODE = {
    'royal-gold': 'g',
    'midnight-neon': 'n',
    'rose-gold': 'r',
    'emerald-night': 'e',
  };
  const CODE_TO_THEME = {
    g: 'royal-gold',
    n: 'midnight-neon',
    r: 'rose-gold',
    e: 'emerald-night',
  };
  const PRESET_MESSAGES = {
    '1': 'May {Y} bring you endless happiness, good health, peace of mind, and success in everything you dream of.',
    '2': 'Wishing you a year of bold goals, big breakthroughs, new opportunities, and proud achievements.',
    '3': 'Grateful for every moment we shared. May {Y} bring us more laughter, trips, and crazy memories!',
    '4': 'May our home always be filled with love, good health, warmth, and togetherness throughout {Y}.',
    '5': 'Naya saal aapke liye dher saari khushiyan, achi sehat, tarakki aur sukoon lekar aaye. Happy New Year!',
  };

  function expandPreset(code, year) {
    const tpl = PRESET_MESSAGES[code];
    return tpl ? tpl.replace(/\{Y\}/g, year) : null;
  }

  function findPresetCode(message, year) {
    const keys = Object.keys(PRESET_MESSAGES);
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      if (expandPreset(k, year) === message) return k;
    }
    return null;
  }

  function getDefaultYear() {
    if (defaults.year && String(defaults.year).trim() !== '') {
      return String(defaults.year).trim();
    }
    const now = new Date();
    return String(now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear());
  }

  function sanitizeTheme(value) {
    return VALID_THEMES.indexOf(value) !== -1 ? value : 'royal-gold';
  }

  function getBaseWish() {
    return {
      greeting: (defaults.greeting || 'Happy New Year').trim(),
      year: getDefaultYear(),
      to: (defaults.to || '').trim(),
      message: (
        defaults.message ||
        'Wishing you a year filled with joy, good health, endless laughter, and unforgettable memories.'
      ).trim(),
      from: (defaults.from || '').trim(),
      theme: sanitizeTheme(defaults.theme),
    };
  }

  function readWishFromUrl() {
    const base = getBaseWish();
    const params = new URLSearchParams(window.location.search);
    const getParam = function (shortKey, longKey) {
      if (params.has(shortKey)) return params.get(shortKey);
      if (params.has(longKey)) return params.get(longKey);
      return null;
    };
    const rawGreeting = getParam('g', 'greeting');
    const rawYear = getParam('y', 'year');
    const resolvedYear = rawYear !== null ? rawYear.trim() || base.year : base.year;
    const rawTo = getParam('t', 'to');
    const rawMsg = getParam('m', 'msg');
    const rawPreset = params.get('p');
    const rawFrom = getParam('f', 'from');
    const rawTheme = getParam('c', 'theme');
    const resolvedTheme =
      rawTheme !== null ? CODE_TO_THEME[rawTheme.trim()] || rawTheme.trim() : base.theme;
    const presetMsg = rawPreset !== null ? expandPreset(rawPreset.trim(), resolvedYear) : null;

    return {
      greeting: rawGreeting !== null ? rawGreeting.trim() || base.greeting : base.greeting,
      year: resolvedYear,
      to: rawTo !== null ? rawTo.trim() : base.to,
      message: rawMsg !== null ? rawMsg.trim() || base.message : presetMsg || base.message,
      from: rawFrom !== null ? rawFrom.trim() : base.from,
      theme: sanitizeTheme(resolvedTheme),
    };
  }

  let currentWish = readWishFromUrl();
  let midnightTriggered = false;
  let toastTimer = null;

  // Elements
  const introOverlay = document.getElementById('intro-overlay');
  const introBadge = document.getElementById('intro-badge');
  const introTitle = document.getElementById('intro-title');
  const btnOpenWish = document.getElementById('btn-open-wish');

  const countdownEl = document.getElementById('countdown');
  const cdDaysWrap = document.getElementById('cd-days-wrap');
  const cdDays = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMinutes = document.getElementById('cd-minutes');
  const cdSeconds = document.getElementById('cd-seconds');

  const elTo = document.getElementById('wish-to');
  const elGreeting = document.getElementById('wish-greeting');
  const elYear = document.getElementById('wish-year');
  const yearTiltWrap = document.getElementById('year-tilt-wrap');
  const elMessage = document.getElementById('wish-message');
  const elWellWish = document.getElementById('well-wish');
  const elFrom = document.getElementById('wish-from');

  const btnLaunch = document.getElementById('btn-launch');
  const btnFinale = document.getElementById('btn-finale');
  const btnSound = document.getElementById('btn-sound');
  const iconSoundOff = document.getElementById('icon-sound-off');
  const iconSoundOn = document.getElementById('icon-sound-on');
  const soundLabel = document.getElementById('sound-label');
  const btnMusic = document.getElementById('btn-music');
  const musicLabel = document.getElementById('music-label');
  const btnTheme = document.getElementById('btn-theme');
  const themePopover = document.getElementById('theme-popover');
  const btnDownload = document.getElementById('btn-download');
  const btnShare = document.getElementById('btn-share');
  const btnCustomize = document.getElementById('btn-customize');
  const toastEl = document.getElementById('toast');

  const modal = document.getElementById('customize-modal');
  const btnCloseModal = document.getElementById('btn-close-modal');
  const form = document.getElementById('customize-form');
  const inputGreeting = document.getElementById('input-greeting');
  const inputTo = document.getElementById('input-to');
  const inputYear = document.getElementById('input-year');
  const inputMessage = document.getElementById('input-message');
  const inputFrom = document.getElementById('input-from');
  const inputTheme = document.getElementById('input-theme');
  const btnReset = document.getElementById('btn-reset');
  const btnWhatsapp = document.getElementById('btn-whatsapp');
  const btnCopyLink = document.getElementById('btn-copy-link');
  const copyFeedback = document.getElementById('copy-feedback');

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.hidden = true;
    }, 2600);
  }

  function applyTheme(themeName) {
    const clean = sanitizeTheme(themeName);
    currentWish.theme = clean;
    document.documentElement.setAttribute('data-theme', clean);
    if (window.FireworksApp) window.FireworksApp.setTheme(clean);

    document.querySelectorAll('.theme-opt').forEach(function (btn) {
      btn.classList.toggle('is-selected', btn.getAttribute('data-theme-choice') === clean);
    });
  }

  function renderWish(wish) {
    elGreeting.textContent = wish.greeting;
    elYear.textContent = wish.year;
    elMessage.textContent = wish.message;

    if (wish.to) {
      elTo.textContent = 'Dear ' + wish.to + ',';
      elTo.hidden = false;
      introTitle.textContent = 'A Special New Year Wish for ' + wish.to;
    } else {
      elTo.textContent = '';
      elTo.hidden = true;
      introTitle.textContent = 'A Special Wish Awaits You';
    }

    if (wish.from) {
      elFrom.textContent = '— ' + wish.from;
      elFrom.hidden = false;
    } else {
      elFrom.textContent = '';
      elFrom.hidden = true;
    }

    introBadge.textContent = 'New Year ' + wish.year;
    applyTheme(wish.theme);
    document.title = wish.greeting + ' ' + wish.year + (wish.to ? ' | For ' + wish.to : '');
  }

  function pad2(n) {
    return String(Math.max(0, n)).padStart(2, '0');
  }

  function updateCountdown() {
    if (defaults.showCountdown === false) {
      countdownEl.hidden = true;
      return;
    }
    const targetYear = parseInt(currentWish.year, 10);
    if (isNaN(targetYear)) {
      countdownEl.hidden = true;
      return;
    }

    const target = new Date(targetYear, 0, 1, 0, 0, 0, 0).getTime();
    const diff = target - Date.now();

    if (diff <= 0) {
      countdownEl.hidden = true;
      // Trigger automatic Midnight Grand Finale if countdown just crossed zero
      if (!midnightTriggered && diff > -60000) {
        midnightTriggered = true;
        if (window.FireworksApp) {
          window.FireworksApp.triggerGrandFinale(currentWish.year, currentWish.to);
        }
        showToast('Happy New Year ' + currentWish.year + '! 🎉');
      }
      return;
    }

    countdownEl.hidden = false;
    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    if (days > 0) {
      cdDaysWrap.hidden = false;
      cdDays.textContent = pad2(days);
    } else {
      cdDaysWrap.hidden = true;
    }
    cdHours.textContent = pad2(hours);
    cdMinutes.textContent = pad2(minutes);
    cdSeconds.textContent = pad2(seconds);
  }

  function buildShareUrl(wish) {
    const url = new URL(window.location.href);
    url.search = '';
    const base = getBaseWish();
    if (wish.to) url.searchParams.set('t', wish.to);
    if (wish.from) url.searchParams.set('f', wish.from);
    if (wish.greeting !== base.greeting) url.searchParams.set('g', wish.greeting);
    if (wish.year !== base.year) url.searchParams.set('y', wish.year);
    if (wish.message !== base.message) {
      const presetCode = findPresetCode(wish.message, wish.year);
      if (presetCode) {
        url.searchParams.set('p', presetCode);
      } else {
        url.searchParams.set('m', wish.message);
      }
    }
    if (wish.theme !== base.theme) {
      url.searchParams.set('c', THEME_TO_CODE[wish.theme] || wish.theme);
    }
    return url.toString();
  }

  function getShareText(wish) {
    const prefix = wish.to ? 'Dear ' + wish.to + ', ' : '';
    const suffix = wish.from ? ' — ' + wish.from : '';
    return prefix + wish.greeting + ' ' + wish.year + '! ' + wish.message + suffix;
  }

  function syncUrl(wish) {
    if (window.history && window.history.replaceState) {
      window.history.replaceState({}, '', buildShareUrl(wish));
    }
  }

  function updateSoundUi(enabled) {
    btnSound.setAttribute('aria-pressed', String(enabled));
    btnSound.classList.toggle('is-active', enabled);
    iconSoundOff.hidden = enabled;
    iconSoundOn.hidden = !enabled;
    soundLabel.textContent = enabled ? 'SFX On' : 'SFX';
  }

  function updateMusicUi(enabled) {
    btnMusic.setAttribute('aria-pressed', String(enabled));
    btnMusic.classList.toggle('is-active', enabled);
    musicLabel.textContent = enabled ? 'Music On' : 'Music';
  }

  function populateForm(wish) {
    inputGreeting.value = wish.greeting;
    inputTo.value = wish.to;
    inputYear.value = wish.year;
    inputMessage.value = wish.message;
    inputFrom.value = wish.from;
    inputTheme.value = wish.theme;
  }

  function getFormWish() {
    const base = getBaseWish();
    return {
      greeting: inputGreeting.value.trim() || base.greeting,
      to: inputTo.value.trim(),
      year: inputYear.value.trim() || base.year,
      message: inputMessage.value.trim() || base.message,
      from: inputFrom.value.trim(),
      theme: sanitizeTheme(inputTheme.value),
    };
  }

  function openModal() {
    themePopover.hidden = true;
    btnTheme.setAttribute('aria-expanded', 'false');
    populateForm(currentWish);
    copyFeedback.textContent = '';
    modal.hidden = false;
    inputTo.focus();
  }

  function closeModal() {
    modal.hidden = true;
  }

  // Floating KartingCode badge dismiss button
  const kcBadge = document.getElementById('kc-badge');
  const kcBadgeClose = document.getElementById('kc-badge-close');
  if (kcBadge && kcBadgeClose) {
    kcBadgeClose.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      kcBadge.classList.add('is-dismissed');
    });
  }

  // Initial render
  renderWish(currentWish);
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  // Rotating well wishes strip
  const wellWishesList =
    Array.isArray(defaults.wellWishes) && defaults.wellWishes.length > 0
      ? defaults.wellWishes
      : [
          'May every day of 2027 be brighter, calmer, and full of little joys.',
          'Wishing you strong health, warm smiles, and people who truly care.',
          'May all your hard work turn into proud moments and big wins this year.',
          'Here is to fresh starts, brave dreams, and memories worth keeping forever.',
          'Naya saal khushiyan, sehat, tarakki aur dher saari kamyabi lekar aaye.',
        ];
  let wellWishIndex = 0;

  if (elWellWish) {
    elWellWish.textContent = '✨ ' + wellWishesList[0];
    window.setInterval(function () {
      elWellWish.classList.add('is-fading');
      window.setTimeout(function () {
        wellWishIndex = (wellWishIndex + 1) % wellWishesList.length;
        elWellWish.textContent = '✨ ' + wellWishesList[wellWishIndex];
        elWellWish.classList.remove('is-fading');
      }, 450);
    }, 4500);
  }

  // Quick well wish preset buttons inside Customize modal
  document.querySelectorAll('.preset-chip').forEach(function (chip) {
    chip.addEventListener('click', function () {
      const text = chip.getAttribute('data-preset') || '';
      inputMessage.value = text.replace(/2027/g, inputYear.value.trim() || currentWish.year);
      inputMessage.focus();
    });
  });

  if (defaults.showCustomizeButton === false && btnCustomize) {
    btnCustomize.hidden = true;
  }

  // Intro Reveal handling
  if (defaults.showIntro === false) {
    introOverlay.classList.add('is-hidden');
    if (window.FireworksApp) window.FireworksApp.launchVolley(4);
  } else {
    btnOpenWish.addEventListener('click', function () {
      introOverlay.classList.add('is-hidden');
      if (window.NewYearAudio) {
        window.NewYearAudio.unlock();
        window.NewYearAudio.setSfxEnabled(true);
        window.NewYearAudio.setMusicEnabled(true);
        updateSoundUi(true);
        updateMusicUi(true);
      }
      if (window.FireworksApp) {
        window.FireworksApp.launchVolley(5);
        window.setTimeout(function () {
          window.FireworksApp.launchSkyText(currentWish.to || currentWish.year);
        }, 700);
      }
    });
  }

  // Subtle 3D tilt on year text
  window.addEventListener('mousemove', function (e) {
    const rx = ((e.clientY / window.innerHeight) - 0.5) * -14;
    const ry = ((e.clientX / window.innerWidth) - 0.5) * 18;
    yearTiltWrap.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
  });

  // Controls
  btnLaunch.addEventListener('click', function () {
    if (window.FireworksApp) window.FireworksApp.launchVolley(6);
  });

  btnFinale.addEventListener('click', function () {
    if (window.FireworksApp) {
      window.FireworksApp.triggerGrandFinale(currentWish.year, currentWish.to);
    }
    showToast('Grand Finale Launched! 🎆');
  });

  btnSound.addEventListener('click', function () {
    if (!window.NewYearAudio) return;
    const next = !window.NewYearAudio.isSfxEnabled();
    window.NewYearAudio.setSfxEnabled(next);
    updateSoundUi(next);
    if (next && window.FireworksApp) window.FireworksApp.launchSkyShot();
  });

  btnMusic.addEventListener('click', function () {
    if (!window.NewYearAudio) return;
    const next = !window.NewYearAudio.isMusicEnabled();
    window.NewYearAudio.setMusicEnabled(next);
    updateMusicUi(next);
  });

  // Theme popover
  btnTheme.addEventListener('click', function (e) {
    e.stopPropagation();
    const willOpen = themePopover.hidden;
    themePopover.hidden = !willOpen;
    btnTheme.setAttribute('aria-expanded', String(willOpen));
  });

  document.querySelectorAll('.theme-opt').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const chosen = btn.getAttribute('data-theme-choice');
      applyTheme(chosen);
      syncUrl(currentWish);
      themePopover.hidden = true;
      btnTheme.setAttribute('aria-expanded', 'false');
      if (window.FireworksApp) window.FireworksApp.launchVolley(3);
    });
  });

  document.addEventListener('click', function (e) {
    if (!themePopover.hidden && !themePopover.contains(e.target) && e.target !== btnTheme) {
      themePopover.hidden = true;
      btnTheme.setAttribute('aria-expanded', 'false');
    }
  });

  // Download 9:16 PNG greeting card
  btnDownload.addEventListener('click', function () {
    if (window.CardExporter) {
      window.CardExporter.downloadGreetingCard(currentWish);
      showToast('9:16 Greeting Card downloaded!');
    }
  });

  // Share (native share sheet on mobile, WhatsApp fallback otherwise)
  btnShare.addEventListener('click', function () {
    const shareUrl = buildShareUrl(currentWish);
    const shareText = getShareText(currentWish);
    if (navigator.share) {
      navigator
        .share({
          title: currentWish.greeting + ' ' + currentWish.year,
          text: shareText,
          url: shareUrl,
        })
        .catch(function () {});
      return;
    }
    const waUrl = 'https://wa.me/?text=' + encodeURIComponent(shareText + '\n' + shareUrl);
    window.open(waUrl, '_blank', 'noopener');
  });

  // Customize modal handlers
  btnCustomize.addEventListener('click', openModal);
  btnCloseModal.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeModal();
  });

  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (!modal.hidden) closeModal();
      if (!themePopover.hidden) {
        themePopover.hidden = true;
        btnTheme.setAttribute('aria-expanded', 'false');
      }
    }
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    currentWish = getFormWish();
    renderWish(currentWish);
    syncUrl(currentWish);
    updateCountdown();
    closeModal();
    if (window.FireworksApp) {
      window.FireworksApp.launchVolley(5);
      if (currentWish.to) {
        window.setTimeout(function () {
          window.FireworksApp.launchSkyText(currentWish.to);
        }, 650);
      }
    }
  });

  btnReset.addEventListener('click', function () {
    currentWish = getBaseWish();
    populateForm(currentWish);
    renderWish(currentWish);
    if (window.history && window.history.replaceState) {
      window.history.replaceState({}, '', window.location.pathname);
    }
    updateCountdown();
    copyFeedback.textContent = 'Reset to defaults.';
  });

  btnWhatsapp.addEventListener('click', function () {
    const wish = getFormWish();
    currentWish = wish;
    renderWish(currentWish);
    const shareUrl = buildShareUrl(wish);
    const waUrl = 'https://wa.me/?text=' + encodeURIComponent(getShareText(wish) + '\n' + shareUrl);
    window.open(waUrl, '_blank', 'noopener');
  });

  btnCopyLink.addEventListener('click', function () {
    const wish = getFormWish();
    const shareUrl = buildShareUrl(wish);
    currentWish = wish;
    renderWish(currentWish);
    syncUrl(wish);

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(shareUrl)
        .then(function () {
          copyFeedback.textContent = 'Share link copied!';
        })
        .catch(function () {
          copyFeedback.textContent = 'Link updated in the address bar!';
        });
    } else {
      copyFeedback.textContent = 'Link updated in the address bar!';
    }
  });
})();
