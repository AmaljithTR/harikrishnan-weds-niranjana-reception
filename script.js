(function () {
  'use strict';
  var C = window.INVITE;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var names = C.groom.short + ' & ' + C.bride.short;

  /* ---------- cover twinkles ---------- */
  (function () {
    var box = document.getElementById('twinkles'), n = innerWidth < 600 ? 26 : 48;
    for (var i = 0; i < n; i++) {
      var e = document.createElement('i'), sz = 3 + Math.random() * 9;
      e.style.cssText = 'left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (Math.random() * 100).toFixed(1) + '%;--s:' + sz.toFixed(1) + 'px;--t:' + (2 + Math.random() * 3).toFixed(1) + 's;--d:' + (Math.random() * 4).toFixed(1) + 's';
      box.appendChild(e);
    }
  })();

  /* ---------- text ---------- */
  $('#spGroom').textContent = C.groom.short;
  $('#spBride').textContent = C.bride.short;
  var d = new Date(C.date), tz = { timeZone: 'Asia/Kolkata' };
  var fmt = function (o) { return new Intl.DateTimeFormat('en-IN', Object.assign({}, tz, o)).format(d); };
  $('#hDay').textContent = fmt({ weekday: 'long' });
  $('#hNum').textContent = fmt({ day: '2-digit' });
  $('#hMonth').textContent = fmt({ month: 'long' }) + ' ' + fmt({ year: 'numeric' });
  $('#hTime').textContent = C.timeLabel;
  $('#hTag').innerHTML = C.tagline.map(esc).join('<br>');
  $('#dDate').textContent = C.dateLabel;
  $('#dTime').textContent = C.timeLabel;
  $('#dVenue').textContent = C.venueName;
  if (C.venuePlace) $('#dPlace').textContent = C.venuePlace; else $('#dPlace').hidden = true;
  $('#dir').href = C.mapLink;
  $('#fBless').textContent = C.blessing;
  $('#fTag').textContent = C.hashtag;
  $('#fNames').textContent = names;

  /* hero names: letter-by-letter entrance */
  (function () {
    var h = $('#heroNames'), i = 0;
    h.setAttribute('aria-label', names);
    function line(txt, amp) {
      var l = document.createElement('span'); l.className = 'ln'; l.setAttribute('aria-hidden', 'true');
      if (amp) { var a = document.createElement('span'); a.className = 'amp ch'; a.style.setProperty('--i', i++); a.textContent = '&'; l.appendChild(a); }
      txt.split('').forEach(function (c) { var s = document.createElement('span'); s.className = 'ch'; s.style.setProperty('--i', i++); s.textContent = c; l.appendChild(s); });
      h.appendChild(l);
    }
    line(C.groom.short, false); line(C.bride.short, true);
  })();

  /* ---------- moments: photos hanging from a fairy-light string ---------- */
  (function () {
    var box = $('#strings'), list = C.moments || [];
    if (!list.length) { $('#moments').hidden = true; return; }
    var tilt = [-2.6, 2.2, 2.4, -2];
    box.innerHTML = list.map(function (src, i) {
      return '<button type="button" class="pol reveal" data-i="' + i + '" style="--tilt:' + tilt[i % 4] + 'deg;--sd:' + (i * .7).toFixed(1) + 's;transition-delay:' + (i * .15).toFixed(2) + 's" aria-label="Open photo ' + (i + 1) + '">' +
        '<span class="pol-in"><i class="pin"></i><span class="mat"><img src="' + esc(src) + '" alt="' + esc(names) + ', photo ' + (i + 1) + '" loading="lazy" decoding="async"></span></span></button>';
    }).join('');
    var lb = $('#lightbox'), lbImg = $('img', lb), cur = 0;
    function show(i) { cur = (i + list.length) % list.length; lbImg.src = list[cur]; lb.hidden = false; }
    box.addEventListener('click', function (e) { var b = e.target.closest('.pol'); if (b) show(+b.dataset.i); });
    $('.prev', lb).onclick = function (e) { e.stopPropagation(); show(cur - 1); };
    $('.next', lb).onclick = function (e) { e.stopPropagation(); show(cur + 1); };
    lb.onclick = function (e) { if (e.target === lb || e.target.classList.contains('lb-close')) lb.hidden = true; };
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') lb.hidden = true;
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
  })();

  /* ---------- share ---------- */
  var shareBtn = $('#share');
  shareBtn.addEventListener('click', function () {
    var url = location.href.split('#')[0];
    var data = { title: names + ' | Wedding Reception', text: 'You’re warmly invited to the wedding reception of ' + names + ' on ' + C.dateLabel + ', ' + C.timeLabel + '.', url: url };
    function flash(t) { shareBtn.textContent = t; setTimeout(function () { shareBtn.textContent = 'Share Invitation'; }, 2500); }
    if (navigator.share) { navigator.share(data).catch(function () {}); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { flash('Link copied'); }, function () { flash(url); });
    } else { flash(url); }
  });

  /* ---------- contact ---------- */
  var ct = C.contact || {};
  if (ct.phone) {
    $('#cName').textContent = ct.name || 'Enquiries';
    $('#cNum').textContent = ct.display || ct.phone;
    $('#cCall').href = 'tel:' + ct.phone;
    $('#cWa').href = 'https://wa.me/' + (ct.whatsapp || String(ct.phone).replace(/\D/g, ''));
  } else { $('#contact').hidden = true; }

  /* ---------- scroll reveal ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: .15, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });

  /* ---------- animated lights: bokeh, gold confetti glints, open burst ---------- */
  var fx = $('#fx'), g = fx.getContext('2d'), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
  var cols = ['217,191,140', '255,244,214', '238,214,170', '150,170,255'];
  var orbs = [], glints = [], sparks = [], stars = [], running = true, t0 = performance.now();
  function size() { W = innerWidth; H = innerHeight; fx.width = W * dpr; fx.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function mkOrb(init) { return { x: Math.random() * W, y: init ? Math.random() * H : H + 60, r: 6 + Math.random() * 26, vy: .1 + Math.random() * .32, ph: Math.random() * 6.28, sp: .5 + Math.random() * 1.3, sw: 8 + Math.random() * 28, c: cols[Math.random() * cols.length | 0], a: .1 + Math.random() * .22 }; }
  function mkGlint(init) { return { x: Math.random() * W, y: init ? Math.random() * H : -20, w: 3 + Math.random() * 4, h: 6 + Math.random() * 8, vy: .5 + Math.random() * 1.1, rot: Math.random() * 6.28, vr: (Math.random() - .5) * .08, ph: Math.random() * 6.28, c: Math.random() < .7 ? '217,191,140' : '255,244,214' }; }
  function init() { size(); orbs = []; glints = []; var n = W < 600 ? 20 : 36, k = W < 600 ? 7 : 12; stars = []; for (var i = 0; i < n; i++) orbs.push(mkOrb(true)); for (i = 0; i < (W < 600 ? 10 : 18); i++) stars.push({ x: Math.random() * W, y: Math.random() * H * .9, s: 4 + Math.random() * 7, ph: Math.random() * 6.28, sp: 1 + Math.random() * 2 }); for (i = 0; i < k; i++) glints.push(mkGlint(true)); }
  function burst() {
    for (var i = 0; i < 110; i++) {
      var a = Math.random() * 6.28, s = 2 + Math.random() * 7;
      sparks.push({ x: W / 2, y: H * .5, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, life: 1, dec: .008 + Math.random() * .012, r: 1 + Math.random() * 2.6, c: cols[Math.random() * 3 | 0] });
    }
  }
  function frame(now) {
    if (!running) return;
    var t = (now - t0) / 1000;
    g.clearRect(0, 0, W, H);
    orbs.forEach(function (o) {
      o.y -= o.vy; if (o.y < -60) Object.assign(o, mkOrb(false));
      var x = o.x + Math.sin(t * .3 + o.ph) * o.sw, al = o.a * (.55 + .45 * Math.sin(t * o.sp + o.ph));
      var gr = g.createRadialGradient(x, o.y, 0, x, o.y, o.r);
      gr.addColorStop(0, 'rgba(' + o.c + ',' + al + ')'); gr.addColorStop(.6, 'rgba(' + o.c + ',' + al * .45 + ')'); gr.addColorStop(1, 'rgba(' + o.c + ',0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, o.y, o.r, 0, 6.283); g.fill();
    });
    glints.forEach(function (p) {
      p.y += p.vy; p.rot += p.vr; if (p.y > H + 20) Object.assign(p, mkGlint(false));
      var x = p.x + Math.sin(t * .8 + p.ph) * 14, flick = .35 + .65 * Math.abs(Math.cos(t * 2 + p.ph));
      g.save(); g.translate(x, p.y); g.rotate(p.rot); g.fillStyle = 'rgba(' + p.c + ',' + (.55 * flick) + ')'; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore();
    });
    stars.forEach(function (s) {
      var k = Math.max(0, Math.sin(t * s.sp + s.ph)); if (k < .05) return;
      var r = s.s * k; g.fillStyle = 'rgba(255,240,200,' + (.85 * k) + ')'; g.beginPath();
      g.moveTo(s.x, s.y - r); g.quadraticCurveTo(s.x, s.y, s.x + r, s.y); g.quadraticCurveTo(s.x, s.y, s.x, s.y + r); g.quadraticCurveTo(s.x, s.y, s.x - r, s.y); g.quadraticCurveTo(s.x, s.y, s.x, s.y - r); g.fill();
    });
    for (var i = sparks.length - 1; i >= 0; i--) {
      var s = sparks[i]; s.x += s.vx; s.y += s.vy; s.vy += .1; s.vx *= .985; s.life -= s.dec;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      g.fillStyle = 'rgba(' + s.c + ',' + s.life + ')'; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 6.283); g.fill();
    }
    requestAnimationFrame(frame);
  }
  init();
  addEventListener('resize', function () { size(); });
  document.addEventListener('visibilitychange', function () { if (document.hidden) running = false; else if (!reduce && !running) { running = true; requestAnimationFrame(frame); } });
  if (reduce) { running = true; frame(performance.now()); running = false; } else requestAnimationFrame(frame);


  /* ---------- draped fairy lights ---------- */
  (function () {
    var NS = 'http://www.w3.org/2000/svg';
    function lights(host) {
      var N = Math.max(14, Math.round(innerWidth / 34)), W = N * 40, o = '', svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('viewBox', '0 0 ' + W + ' 70'); svg.setAttribute('preserveAspectRatio', 'xMidYMin slice'); svg.setAttribute('class', 'fairy'); svg.setAttribute('aria-hidden', 'true');
      o += '<path d="M0 4Q' + (W / 2) + ' 40 ' + W + ' 4" stroke="rgba(217,191,140,.45)" stroke-width="1" fill="none"/>';
      for (var i = 0; i < N; i++) {
        var t = (i + .5) / N, x = W * t, y = 4 + 72 * t * (1 - t) * 1.0 + 3;
        o += '<g class="bulb" style="animation-delay:' + ((i * 0.37) % 3).toFixed(2) + 's"><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="9" fill="url(#fg)"/><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="2.4" fill="#fff4d6"/></g>';
      }
      svg.innerHTML = '<defs><radialGradient id="fg"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".95"/><stop offset=".35" stop-color="#e2bc6a" stop-opacity=".45"/><stop offset="1" stop-color="#e2bc6a" stop-opacity="0"/></radialGradient></defs>' + o;
      host.insertBefore(svg, host.firstChild);
    }
    lights($('#hero')); lights($('#splash'));
  })();

  /* ---------- music (simple play / pause) ---------- */
  var audio = null, soundBtn = $('#soundBtn'), soundLabel = $('span', soundBtn), playing = false, hiddenPause = false;
  function setSound(on) { playing = on; soundLabel.textContent = on ? 'Sound on' : 'Sound off'; soundBtn.setAttribute('aria-pressed', String(on)); }
  function playMusic() { audio.volume = .6; var p = audio.play(); if (p && p.then) p.then(function () { setSound(true); }).catch(function () { setSound(false); }); }
  function pauseMusic() { audio.pause(); setSound(false); }
  if (C.music) {
    audio = new Audio(C.music); audio.loop = true; audio.preload = 'auto'; audio.setAttribute('playsinline', '');
    soundBtn.addEventListener('click', function () { playing ? pauseMusic() : playMusic(); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && playing) { pauseMusic(); hiddenPause = true; }
      else if (!document.hidden && hiddenPause) { playMusic(); hiddenPause = false; }
    });
  }

  /* ---------- open invitation ---------- */
  $('#openBtn').addEventListener('click', function () {
    var sp = $('#splash');
    if (sp.classList.contains('opening')) return;
    sp.classList.add('opening');
    if (!reduce) burst();
    if (audio) { soundBtn.hidden = false; playMusic(); }
    setTimeout(function () { sp.classList.add('gone'); document.body.classList.remove('locked'); document.body.classList.add('opened'); }, 450);
    setTimeout(function () { sp.style.display = 'none'; }, 2200);
  });
  if (location.hash === '#open') $('#openBtn').click();
})();
