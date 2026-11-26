// AKetkinlik tanıtım sitesi: küçük, bağımlılıksız etkileşimler.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ua = navigator.userAgent;
  var ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var android = /android/i.test(ua);

  // Başlık çubuğu: kaydırınca cam efekti
  var top = document.getElementById('top');
  var onScroll = function () { top.classList.toggle('scrolled', window.scrollY > 12); };
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  // Cihaza göre ana indirme düğmesi ve sticky bar
  var IOS = 'https://apps.apple.com/tr/app/id6825077803', PLAY = 'https://play.google.com/store/apps/details?id=com.aketkinlik.app';
  var main = document.getElementById('cta-main'), mainS = document.getElementById('cta-main-s');
  var target = android ? PLAY : IOS;
  document.querySelectorAll('[data-os-link]').forEach(function (a) { a.href = target; });
  if (mainS) mainS.textContent = (android ? 'Google Play\'de' : 'App Store\'da') + ' · Ücretsiz';
  var sticky = document.getElementById('sticky');
  if (sticky && main && 'IntersectionObserver' in window) {
    var mobile = window.matchMedia('(max-width: 1023px)');
    var so = new IntersectionObserver(function (e) {
      var show = mobile.matches && !e[0].isIntersecting && e[0].boundingClientRect.top < 0;
      sticky.classList.toggle('show', show);
      sticky.setAttribute('aria-hidden', show ? 'false' : 'true');
      document.getElementById('sticky-btn').tabIndex = show ? 0 : -1;
      document.body.classList.toggle('has-sticky', mobile.matches);
    }, { threshold: 0 });
    so.observe(main);
    // alttaki kapanış bölümünde zaten büyük rozetler var: bar yine kalsın (kaybolmasın)
  }

  // Lansman satırı: gerçek tarih uygulamanın kullandığı ayardan okunur (events_launch_at); okunamazsa satır hiç gösterilmez.
  (function () {
    var box = document.getElementById('launch'); if (!box) return;
    var hide = function () { box.hidden = true; };
    var SB = 'https://uuowaqhrezlbafevoqfp.supabase.co', KEY = 'sb_publishable_ewHHCznhVpGxwj-Xr_j-pg_12LwJp1x';
    var DAYS = ['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
    var MON = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
    var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    fetch(SB + '/rest/v1/app_config?select=value&key=eq.events_launch_at', { headers: { apikey: KEY } })
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        var t = rows && rows[0] && new Date(rows[0].value).getTime();
        if (!t || !isFinite(t) || t < Date.UTC(2026, 0, 1) || t > Date.UTC(2031, 0, 1) || t <= Date.now()) { hide(); return; }
        var d = new Date(t + 3 * 3600e3); // Europe/Istanbul = UTC+3
        document.getElementById('launch-when').textContent = d.getUTCDate() + ' ' + MON[d.getUTCMonth()] + ' ' + DAYS[d.getUTCDay()] + ' ' + p2(d.getUTCHours()) + ':' + p2(d.getUTCMinutes()) + '\'da';
        var c = document.getElementById('launch-count');
        var tick = function () {
          var ms = t - Date.now();
          if (ms <= 0) { box.hidden = true; clearInterval(iv); return; }
          var s = Math.floor(ms / 1000), dd = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), ss = s % 60;
          c.textContent = (dd ? dd + ' gün ' : '') + p2(h) + ':' + p2(m) + ':' + p2(ss);
        };
        var iv = reduce ? null : setInterval(tick, 1000);
        tick(); if (reduce && c) c.textContent = c.textContent.replace(/:\d\d$/, '');
        box.classList.remove('pending');
      }).catch(hide);
  })();

  // Cihaza göre uygun mağaza önce gelsin
  if (ios || android) {
    document.querySelectorAll('[data-stores]').forEach(function (box) {
      var mine = box.querySelector('[data-store="' + (ios ? 'ios' : 'android') + '"]');
      if (mine) { box.insertBefore(mine, box.firstChild); mine.classList.add('prefer'); }
    });
  }

  // Kaydırınca beliren öğeler
  var els = [].slice.call(document.querySelectorAll('.reveal'));
  if (reduce || !('IntersectionObserver' in window)) {
    els.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el, i) {
      // aynı kapsayıcıdaki kardeşlere hafif gecikme
      var sib = el.parentElement ? [].indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = Math.min(sib, 5) * 70 + 'ms';
      io.observe(el);
    });
  }

  // Kayan şerit: kesintisiz döngü için satırı kopyala
  var track = document.querySelector('.strip-track');
  if (track && !reduce) {
    var clone = track.firstElementChild.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    track.appendChild(clone);
  }

  // Fareyle hafif 3B eğim (yalnızca ince imleçli cihazlar)
  var tilt = document.getElementById('tilt');
  if (tilt && !reduce && window.matchMedia('(pointer: fine)').matches) {
    var stage = tilt.parentElement;
    stage.parentElement.addEventListener('mousemove', function (ev) {
      var r = stage.getBoundingClientRect();
      var x = (ev.clientX - (r.left + r.width / 2)) / r.width;
      var y = (ev.clientY - (r.top + r.height / 2)) / r.height;
      tilt.style.transform = 'rotateX(' + (8 - y * 10).toFixed(2) + 'deg) rotateY(' + (-16 + x * 18).toFixed(2) + 'deg) rotateZ(2deg)';
    });
    stage.parentElement.addEventListener('mouseleave', function () { tilt.style.transform = ''; });
  }

  // Arka planda süzülen kıvılcımlar
  var cv = document.getElementById('sparks');
  if (cv && !reduce && cv.getContext) {
    var ctx = cv.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2), W = 0, H = 0, pts = [], running = true;
    var size = function () {
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(60, W * H / 16000)); pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.6 + .4, s: Math.random() * .35 + .1, a: Math.random() * Math.PI * 2 });
    };
    size(); window.addEventListener('resize', size);
    var draw;
    new IntersectionObserver(function (e) { running = e[0].isIntersecting; if (running && draw) requestAnimationFrame(draw); }).observe(cv);
    draw = function () {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i]; p.y -= p.s; p.a += .02; if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W; }
        ctx.globalAlpha = .35 + Math.sin(p.a) * .25;
        ctx.fillStyle = i % 3 ? '#F39200' : '#FFD9A0';
        ctx.beginPath(); ctx.arc(p.x + Math.sin(p.a) * 6, p.y, p.r, 0, 6.283); ctx.fill();
      }
      requestAnimationFrame(draw);
    };
    var go = function () { requestAnimationFrame(draw); };
    if (document.readyState === 'complete') setTimeout(go, 400); else window.addEventListener('load', function () { setTimeout(go, 400); });
  }
})();
