/* =========================================================
   UNDANGAN WEB HAFLAH ROJABIYAH & HAUL KH. ABU SA'ID KE-53
   Main Interactive Script (Start Music at 00:04 + Smart Nav Hide)
   ========================================================= */

let ytPlayer = null;
let isYtReady = false;
let isPlaying = false;
let pendingPlay = false;
const MUSIC_START_SECOND = 4;

// 1. Muat YouTube IFrame API secara asinkron
(function loadYouTubeAPI() {
  const tag = document.createElement('script');
  tag.src = 'https://www.youtube.com/iframe_api';
  const firstScriptTag = document.getElementsByTagName('script')[0];
  firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
})();

// Callback global yang dipanggil oleh YouTube IFrame API
window.onYouTubeIframeAPIReady = function () {
  ytPlayer = new YT.Player('yt-player', {
    height: '1',
    width: '1',
    videoId: 'ouKANRi0Fyo', // Maher Zain - Assubhu Bada
    playerVars: {
      autoplay: 0,
      controls: 0,
      start: MUSIC_START_SECOND,
      loop: 1,
      playlist: 'ouKANRi0Fyo',
      playsinline: 1,
      rel: 0
    },
    events: {
      onReady: function () {
        isYtReady = true;
        if (pendingPlay) {
          playBackgroundMusic(true);
        }
      },
      onStateChange: function (event) {
        if (event.data === YT.PlayerState.PLAYING) {
          updateAudioUI(true);
        } else if (event.data === YT.PlayerState.ENDED) {
          ytPlayer.seekTo(MUSIC_START_SECOND, true);
          ytPlayer.playVideo();
        } else if (event.data === YT.PlayerState.PAUSED) {
          updateAudioUI(false);
        }
      }
    }
  });
};

function playBackgroundMusic(forceStartAtFour = false) {
  if (isYtReady && ytPlayer && typeof ytPlayer.playVideo === 'function') {
    ytPlayer.setVolume(80);
    if (forceStartAtFour && typeof ytPlayer.seekTo === 'function') {
      ytPlayer.seekTo(MUSIC_START_SECOND, true);
    }
    ytPlayer.playVideo();
    pendingPlay = false;
  } else {
    pendingPlay = true;
  }
}

function toggleBackgroundMusic() {
  if (!isYtReady || !ytPlayer) return;
  if (isPlaying) {
    ytPlayer.pauseVideo();
  } else {
    ytPlayer.playVideo();
  }
}

function updateAudioUI(playingState) {
  isPlaying = playingState;
  const audioBtn = document.getElementById('audio-toggle-btn');
  const audioLabel = document.getElementById('audio-label');
  if (!audioBtn || !audioLabel) return;

  if (playingState) {
    audioBtn.classList.add('playing');
    audioLabel.textContent = 'Jeda';
  } else {
    audioBtn.classList.remove('playing');
    audioLabel.textContent = 'Putar';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // 2. Baca Parameter Nama Tamu (?to=Nama+Tamu)
  const params = new URLSearchParams(window.location.search);
  const rawGuest = params.get('to');
  const guestNameEl = document.getElementById('guest-name');

  if (rawGuest && rawGuest.trim() !== '' && guestNameEl) {
    guestNameEl.textContent = rawGuest.trim();
  }

  // 3. Tombol Buka Undangan (Animasi Menghilang / Fade-Out)
  const openBtn = document.getElementById('open-invitation-btn');
  const coverOverlay = document.getElementById('cover-overlay');
  const audioFab = document.getElementById('audio-toggle-btn');
  const bottomNav = document.getElementById('bottom-nav');

  if (openBtn && coverOverlay) {
    openBtn.addEventListener('click', () => {
      coverOverlay.classList.add('opened');
      document.body.classList.remove('locked');
      if (audioFab) audioFab.classList.remove('hidden');
      if (bottomNav) bottomNav.classList.remove('hidden');

      playBackgroundMusic(true);
      triggerInitialReveals();
    });
  }

  if (audioFab) {
    audioFab.addEventListener('click', toggleBackgroundMusic);
  }

  // 4. Hitung Mundur ke Acara Puncak (5 Januari 2027, 20:00 WIB / UTC+7)
  const targetTimestamp = new Date('2027-01-05T20:00:00+07:00').getTime();
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minutesEl = document.getElementById('cd-minutes');
  const secondsEl = document.getElementById('cd-seconds');

  function updateCountdown() {
    const now = Date.now();
    const diff = targetTimestamp - now;

    if (diff <= 0) {
      if (daysEl) daysEl.textContent = '00';
      if (hoursEl) hoursEl.textContent = '00';
      if (minutesEl) minutesEl.textContent = '00';
      if (secondsEl) secondsEl.textContent = '00';
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    if (daysEl) daysEl.textContent = String(days).padStart(2, '0');
    if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
    if (minutesEl) minutesEl.textContent = String(minutes).padStart(2, '0');
    if (secondsEl) secondsEl.textContent = String(seconds).padStart(2, '0');
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  // 5. Tombol Simpan ke Google Calendar
  const calBtn = document.getElementById('btn-save-calendar');
  if (calBtn) {
    const title = encodeURIComponent("Haflah Rojabiyah, Haul KH. Abu Sa'id Ke-53 & Akhirussanah PP. Assa'idiyah");
    const details = encodeURIComponent("Acara Puncak & Mau'idzoh Hasanah oleh KH. Abdur Rouf Maimoen (Sarang, Rembang).");
    const location = encodeURIComponent("Pondok Pesantren Assa'idiyah Senggang, Mulyasari, Ciklapa, Kec. Kedungreja, Kab. Cilacap, Jawa Tengah 53263");
    const dates = '20270105T130000Z/20270105T170000Z';
    calBtn.href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}&location=${location}`;
  }

  // 6. Tab Rundown Interaktif (Sabtu - Selasa)
  const dayTabs = document.querySelectorAll('.day-tab');
  const dayPanels = document.querySelectorAll('.day-panel');

  dayTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const selectedDay = tab.getAttribute('data-day');

      dayTabs.forEach((btn) => {
        btn.classList.remove('active');
        btn.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      dayPanels.forEach((panel) => {
        if (panel.id === `panel-${selectedDay}`) {
          panel.classList.add('active');
          panel.hidden = false;
        } else {
          panel.classList.remove('active');
          panel.hidden = true;
        }
      });
    });
  });

  // 7. Generator & Salin Tautan Tamu
  const guestInput = document.getElementById('custom-guest-input');
  const copyBtn = document.getElementById('copy-link-btn');
  const copyStatus = document.getElementById('copy-status');

  if (copyBtn && guestInput) {
    copyBtn.addEventListener('click', async () => {
      const baseUrl = window.location.origin + window.location.pathname;
      const guestVal = guestInput.value.trim();
      const shareUrl = guestVal
        ? `${baseUrl}?to=${encodeURIComponent(guestVal)}`
        : baseUrl;

      try {
        await navigator.clipboard.writeText(shareUrl);
        if (copyStatus) {
          copyStatus.textContent = `Tautan berhasil disalin: ${shareUrl}`;
        }
      } catch {
        if (copyStatus) {
          copyStatus.textContent = `Salin manual tautan ini: ${shareUrl}`;
        }
      }
    });
  }

  // 8. Scroll Reveal & Active Bottom Nav + Sembunyikan Nav Hanya Saat Mencapai Dasar Footer
  const revealElements = document.querySelectorAll('.reveal');
  const sections = document.querySelectorAll('header[id], section[id]');
  const navLinks = document.querySelectorAll('.nav-link');
  const footerEl = document.getElementById('sec-footer');

  function triggerInitialReveals() {
    revealElements.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight - 40) {
        el.classList.add('visible');
      }
    });
  }

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    },
    { threshold: 0.12 }
  );

  revealElements.forEach((el) => revealObserver.observe(el));

  window.addEventListener(
    'scroll',
    () => {
      if (document.body.classList.contains('locked')) return;

      let currentId = 'sec-beranda';
      sections.forEach((sec) => {
        const top = sec.offsetTop - 160;
        if (window.scrollY >= top) {
          currentId = sec.id;
        }
      });

      navLinks.forEach((link) => {
        link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
      });

      // Sembunyikan bottom-nav hanya ketika footer sudah masuk lebih dari 180px ke layar
      if (footerEl && bottomNav) {
        const footerRect = footerEl.getBoundingClientRect();
        const isDeepInFooter = footerRect.top < window.innerHeight - 180;
        if (isDeepInFooter) {
          bottomNav.classList.add('hidden');
        } else {
          bottomNav.classList.remove('hidden');
        }
      }
    },
    { passive: true }
  );
});