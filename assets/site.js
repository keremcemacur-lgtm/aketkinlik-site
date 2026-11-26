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
  var osText = (android ? 'Google Play\'de' : 'App Store\'da') + ' · Ücretsiz';
  document.querySelectorAll('[data-os-label]').forEach(function (n) { n.textContent = osText; });
  if (mainS) mainS.textContent = osText;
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
    var end = document.getElementById('indir');
    if (end) new IntersectionObserver(function (e) {
      if (e[0].isIntersecting) { sticky.classList.remove('show'); sticky.setAttribute('aria-hidden', 'true'); }
      else if (main.getBoundingClientRect().top < 0 && mobile.matches) { sticky.classList.add('show'); sticky.setAttribute('aria-hidden', 'false'); }
    }, { threshold: 0.35 }).observe(end);
    // alttaki kapanış bölümünde zaten büyük rozetler var: bar yine kalsın (kaybolmasın)
  }

  // Cihaza göre uygun mağaza önce gelsin
  if (ios || android) {
    document.querySelectorAll('[data-stores]').forEach(function (box) {
      var mine = box.querySelector('[data-store="' + (ios ? 'ios' : 'android') + '"]');
      if (mine) { box.insertBefore(mine, box.firstChild); mine.classList.add('prefer'); }
    });
  }

  // Kaydırınca beliren öğeler. Sınıf yalnızca gözlemci kurulunca eklenir; JS yüklenmezse ya da
  // IntersectionObserver hiç tetiklenmezse içerik görünür kalır (2 sn sonra yine görünür yapılır).
  var els = [].slice.call(document.querySelectorAll('.reveal'));
  if (!reduce && 'IntersectionObserver' in window && els.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) {
      var sib = el.parentElement ? [].indexOf.call(el.parentElement.children, el) : 0;
      el.style.transitionDelay = Math.min(sib, 5) * 70 + 'ms';
      io.observe(el);
    });
    requestAnimationFrame(function () { document.documentElement.classList.add('reveal-on'); });
    setTimeout(function () {
      els.forEach(function (el) { el.classList.add('in'); });
    }, 2000);
  }

  // Fotoğraf bandı: kesintisiz döngü için her satırı kopyala
  if (!reduce) {
    document.querySelectorAll('.band-track').forEach(function (track) {
      var clone = track.firstElementChild.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.querySelectorAll('img').forEach(function (i) { i.alt = ''; });
      track.appendChild(clone);
    });
  }

  // Fotoğraf bandı görselleri: hero çizildikten sonra (load + kısa bekleme) yüklenir; ilk boyamayı yavaşlatmaz.
  var loadBand = function () {
    document.querySelectorAll('img[data-src]').forEach(function (i) { i.src = i.getAttribute('data-src'); i.removeAttribute('data-src'); });
  };
  var later = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 300); })(loadBand); };
  if (document.readyState === 'complete') setTimeout(later, 600); else window.addEventListener('load', function () { setTimeout(later, 600); });

  // Telefondaki deste: kartlar sırayla değişir. Animasyonlar ilk boyamadan sonra başlar.
  var startHeroMotion = function () {
    if (!reduce) document.documentElement.classList.add('anim-on');
    var cards = [].slice.call(document.querySelectorAll('.deck-card'));
    var cat = document.getElementById('deck-cat');
    var idx = 0;
    if (cards.length) {
      cards[0].classList.add('on');
      cards.forEach(function (c) {
        var img = c.querySelector('img[data-src]');
        if (img) { img.src = img.getAttribute('data-src'); img.removeAttribute('data-src'); }
      });
      if (!reduce) {
        setInterval(function () {
          if (document.hidden) return;
          var cur = cards[idx];
          cur.classList.remove('on'); cur.classList.add('out');
          setTimeout(function () { cur.classList.remove('out'); }, 900);
          idx = (idx + 1) % cards.length;
          cards[idx].classList.add('on');
          if (cat) cat.textContent = cards[idx].getAttribute('data-cat');
        }, 2800);
      }
    }
  };
  var laterHero = function () { setTimeout(startHeroMotion, 400); };
  if (document.readyState === 'complete') laterHero();
  else window.addEventListener('load', laterHero);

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
