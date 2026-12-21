(function () {
  'use strict';

  var EVENT_DATE = '2027-01-07';
  var $ = function (id) { return document.getElementById(id); };
  var body = document.body, intro = $('intro'), envelope = $('envelope'), openBtn = $('openBtn'),
      invite = $('invite'), audio = $('bgm'), musicBtn = $('musicBtn'), cue = $('scrollCue');
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var opened = false, resumeOnReturn = false;

  /* ----- Music: one audio element, never reloaded while browsing ----- */
  function syncMusic() {
    var on = !audio.paused;
    musicBtn.setAttribute('aria-pressed', String(on));
    musicBtn.setAttribute('aria-label', on ? 'Pause music' : 'Play music');
    musicBtn.querySelector('.music-label').textContent = on ? 'Pause' : 'Play';
  }
  function play() {
    var p = audio.play();
    if (p && p.catch) p.catch(syncMusic);
  }
  audio.addEventListener('playing', syncMusic);
  audio.addEventListener('pause', syncMusic);
  audio.addEventListener('error', function () {
    musicBtn.querySelector('.music-label').textContent = 'No audio';
    musicBtn.disabled = true;
    console.warn('Missing file: audio/wedding-song.mp3');
  });
  musicBtn.addEventListener('click', function () {
    resumeOnReturn = false;
    if (audio.paused) play(); else audio.pause();
  });
  /* pause when the guest leaves the page, resume when they come back */
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      resumeOnReturn = !audio.paused;
      audio.pause();
    } else if (resumeOnReturn) {
      play();
    }
  });

  /* ----- Opening ----- */
  function open() {
    if (opened) return;
    opened = true;
    play(); /* must run directly inside the tap so iPhone/Android allow it */
    musicBtn.hidden = false;
    intro.classList.add('opening');
    envelope.classList.add('open');
    setTimeout(function () { envelope.classList.add('rise'); }, calm ? 0 : 800);
    setTimeout(function () {
      intro.classList.add('leave');
      body.classList.remove('locked');
      invite.removeAttribute('inert');
      window.scrollTo(0, 0);
      reveal();
      petals();
    }, calm ? 100 : 2200);
    setTimeout(function () {
      intro.hidden = true;
      updateCue();
    }, calm ? 200 : 3200);
  }
  openBtn.addEventListener('click', open);
  envelope.addEventListener('click', open);

  /* ----- Scroll cue: visible on the first screen only ----- */
  function updateCue() {
    cue.classList.toggle('show', opened && intro.hidden && window.pageYOffset < 60);
  }
  window.addEventListener('scroll', updateCue, { passive: true });
  cue.addEventListener('click', function () {
    $('details').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  });

  /* ----- Reveal on scroll ----- */
  function reveal() {
    var items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ----- A few drifting petals ----- */
  function petals() {
    if (calm) return;
    var box = $('petals');
    for (var i = 0; i < 9; i++) {
      var p = document.createElement('b');
      p.style.left = (i * 11 + Math.random() * 8) + '%';
      p.style.animationDuration = (11 + Math.random() * 9) + 's';
      p.style.animationDelay = (Math.random() * 10) + 's';
      p.style.scale = 0.6 + Math.random() * 0.6;
      box.appendChild(p);
    }
  }

  /* ----- Calendar: January 2027 starts on a Friday ----- */
  (function () {
    var grid = $('calendar');
    function cell(text, cls) {
      var s = document.createElement('span');
      s.textContent = text;
      if (cls) s.className = cls;
      grid.appendChild(s);
    }
    ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].forEach(function (d) { cell(d, 'dow'); });
    var first = new Date(Date.UTC(2027, 0, 1)).getUTCDay();
    for (var b = 0; b < first; b++) cell('');
    for (var day = 1; day <= 31; day++) cell(day, day === 7 ? 'day' : '');
  })();

  /* ----- Days remaining, counted in Egypt time ----- */
  (function () {
    var today;
    try {
      today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    } catch (e) {
      today = new Date().toISOString().slice(0, 10);
    }
    var days = Math.round((Date.parse(EVENT_DATE) - Date.parse(today)) / 86400000);
    if (isNaN(days)) return;
    $('countdown').textContent =
      days > 1 ? days + ' days to go' :
      days === 1 ? 'Tomorrow is the day' :
      days === 0 ? 'Today is the day' : 'Thank you for sharing our joy';
  })();
})();
