/* baobab-tree.js — l'arbre Baobab vivant du site.
 *
 * SOURCE : apps/web/public/shell/onboarding-core.jsx, `class BaoTreeCanvas` (proto de la super-app).
 * Portage en JavaScript simple (sans React), MÊMES formules, MÊME image : assets/baobab-mark.png
 * (544 x 520, le vrai logo — jamais redessiné). Mécanismes repris tels quels :
 *   - vent : la canopée est redessinée par bandes de 3 px, décalées de windDx(y, t) ;
 *   - balancement : rotation 3D légère du cadre (perspective, +-7 deg) ;
 *   - quatre icônes-modules découpées dans l'image, qui flottent et tournent doucement ;
 *   - halo (soft-light), étincelles or/vert nées sur des pixels de l'image, reflet qui balaie.
 * Écarts voulus, propres à une page web : l'animation se met en pause quand l'arbre est hors de
 * l'écran (économie de batterie), et respecte prefers-reduced-motion (une image fixe).
 */
(function () {
  'use strict';

  function BaoTree(canvas, src) {
    this.canvas = canvas;
    this.W = 544; this.H = 520; this.canopyBottom = 290;
    this.gold = []; this.green = []; this.sparkles = [];
    this.bg = '#ece9dd';
    this.tilt = { x: 0, y: 0 };
    this._raf = null;
    this.visible = true;
    this.loop = this.loop.bind(this);

    var self = this;
    var img = new Image();
    img.onload = function () {
      self.img = img;
      self.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      self.sample(img);
      self.cropIcons(img);
      self.setupCanvas();
      self.seedSparkles();
      self.watchVisibility();
      self._raf = requestAnimationFrame(self.loop);
    };
    img.src = src;
  }

  var P = BaoTree.prototype;

  P.hexToRgb = function (h) {
    h = (h || '').replace('#', '');
    if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
    var n = parseInt(h || 'ffffff', 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  };

  P.cropIcons = function (img) {
    var src = [
      { x: 138, y: 118, w1: 0.9,  w2: 1.15, ph: 0.0 },
      { x: 380, y: 118, w1: 1.05, w2: 0.95, ph: 1.7 },
      { x: 98,  y: 212, w1: 0.85, w2: 1.25, ph: 3.1 },
      { x: 432, y: 213, w1: 1.1,  w2: 0.8,  ph: 4.6 }
    ];
    var R = 34;
    this.iconList = src.map(function (s) {
      var c = document.createElement('canvas');
      c.width = R * 2; c.height = R * 2;
      c.getContext('2d').drawImage(img, s.x - R, s.y - R, R * 2, R * 2, 0, 0, R * 2, R * 2);
      return { x: s.x, y: s.y, w1: s.w1, w2: s.w2, ph: s.ph, R: R, spr: c };
    });
  };

  P.sample = function (img) {
    var off = document.createElement('canvas');
    off.width = this.W; off.height = this.H;
    var o = off.getContext('2d');
    o.drawImage(img, 0, 0, this.W, this.H);
    var data;
    try { data = o.getImageData(0, 0, this.W, this.H).data; }
    catch (e) { this.gold.push({ x: 272, y: 60 }); return; } // canvas « taché » (page ouverte en file://)
    this.bg = 'rgb(' + data[0] + ',' + data[1] + ',' + data[2] + ')';
    var zone = this.H * 0.60;
    for (var y = 4; y < zone; y += 2) {
      for (var x = 4; x < this.W; x += 2) {
        var i = (y * this.W + x) * 4;
        var r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
        if (a < 200) continue;
        if (r > 185 && g > 135 && b < 150 && (r - b) > 70) { if (Math.random() < 0.30) this.gold.push({ x: x, y: y }); }
        else if (g > 95 && g > r + 22 && g > b + 8 && (r + g + b) > 200 && (r + g + b) < 560) { if (Math.random() < 0.12) this.green.push({ x: x, y: y }); }
      }
    }
    if (this.gold.length === 0) this.gold.push({ x: 272, y: 60 });
  };

  P.setupCanvas = function () {
    var cv = this.canvas;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = this.W * dpr; cv.height = this.H * dpr;
    this.ctx = cv.getContext('2d');
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  P.randPoint = function () {
    var useGold = Math.random() < 0.80 || this.green.length === 0;
    var pool = useGold ? this.gold : this.green;
    var p = pool[(Math.random() * pool.length) | 0];
    return { x: p.x, y: p.y, gold: useGold };
  };

  P.seedSparkles = function () {
    var n = Math.max(8, Math.round(70 * 0.85));
    var now = performance.now() / 1000;
    this.sparkles = [];
    for (var k = 0; k < n; k++) {
      var p = this.randPoint();
      this.sparkles.push({ x: p.x, y: p.y, gold: p.gold, z: 0.35 + Math.random() * 0.65, t0: now - Math.random() * 1.6, dur: 0.8 + Math.random() * 1.4 });
    }
  };

  P.windDx = function (y, t, amp) {
    if (y >= this.canopyBottom) return 0;
    var f = Math.max(0, 1 - y / this.canopyBottom);
    return amp * f * (Math.sin(y * 0.045 + t * 1.1) + 0.5 * Math.sin(y * 0.09 - t * 1.45));
  };

  P.star = function (ctx, x, y, size, col, glow) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, size * 2.4);
    g.addColorStop(0, 'rgba(' + col.r + ',' + col.g + ',' + col.b + ',' + (0.85 * glow) + ')');
    g.addColorStop(1, 'rgba(' + col.r + ',' + col.g + ',' + col.b + ',0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, size * 2.4, 0, Math.PI * 2); ctx.fill();
    var L = size * 3.2;
    ctx.strokeStyle = 'rgba(' + col.r + ',' + col.g + ',' + col.b + ',' + (0.9 * glow) + ')';
    ctx.lineWidth = Math.max(0.6, size * 0.22); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - L, y); ctx.lineTo(x + L, y); ctx.moveTo(x, y - L); ctx.lineTo(x, y + L); ctx.stroke();
    if (glow > 0.55) {
      var d = L * 0.5; ctx.lineWidth = Math.max(0.5, size * 0.15);
      ctx.beginPath(); ctx.moveTo(x - d, y - d); ctx.lineTo(x + d, y + d); ctx.moveTo(x - d, y + d); ctx.lineTo(x + d, y - d); ctx.stroke();
    }
  };

  P.loop = function () {
    var ctx = this.ctx;
    if (!ctx || !this.img) { this._raf = requestAnimationFrame(this.loop); return; }
    var amp = 1.6, tw = 1, depth = 1, intensity = 0.85, iconFloat = 1;
    var gold = this.hexToRgb('#FFE49C'), greenC = this.hexToRgb('#B6F0C6');
    var now = performance.now() / 1000, t = now, K = 18;

    var want = Math.max(8, Math.round(70 * intensity));
    while (this.sparkles.length < want) { var q = this.randPoint(); this.sparkles.push({ x: q.x, y: q.y, gold: q.gold, z: 0.35 + Math.random() * 0.65, t0: now, dur: 0.8 + Math.random() * 1.4 }); }
    while (this.sparkles.length > want) this.sparkles.pop();

    var idleX = Math.sin(now * 0.5) * 0.12 + Math.cos(now * 0.33) * 0.08;
    var idleY = Math.cos(now * 0.43) * 0.14 + Math.sin(now * 0.27) * 0.06;
    this.tilt.x += (idleX - this.tilt.x) * 0.06;
    this.tilt.y += (idleY - this.tilt.y) * 0.06;
    this.canvas.style.transform =
      'perspective(1000px) rotateX(' + (this.tilt.x * 7) + 'deg) rotateY(' + (this.tilt.y * 7) + 'deg)';

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = this.bg; ctx.fillRect(0, 0, this.W, this.H);
    for (var y = 0; y < this.canopyBottom; y += 2) {
      var f = Math.max(0, 1 - y / this.canopyBottom), d = Math.pow(f, 0.6);
      var dx = this.windDx(y, t, amp) + this.tilt.y * depth * K * d;
      var dy = this.tilt.x * depth * K * 0.55 * d;
      ctx.drawImage(this.img, 0, y, this.W, 3, dx, y + dy, this.W, 3);
    }
    ctx.drawImage(this.img, 0, this.canopyBottom, this.W, this.H - this.canopyBottom, 0, this.canopyBottom, this.W, this.H - this.canopyBottom);

    if (this.iconList) {
      for (var n = 0; n < this.iconList.length; n++) {
        var ic = this.iconList[n];
        var fi = Math.max(0, 1 - ic.y / this.canopyBottom), dd = Math.pow(fi, 0.6);
        var baseDx = this.windDx(ic.y, t, amp) + this.tilt.y * depth * K * dd;
        var baseDy = this.tilt.x * depth * K * 0.55 * dd;
        var A = 4.2 * iconFloat;
        var fx = A * Math.sin(t * ic.w1 + ic.ph), fy = A * 0.85 * Math.cos(t * ic.w2 + ic.ph * 1.3);
        var rot = 0.05 * iconFloat * Math.sin(t * (ic.w1 * 0.8) + ic.ph);
        var cx = ic.x + baseDx + fx, cy = ic.y + baseDy + fy;
        var drawR = ic.R * 1.12;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
        ctx.beginPath(); ctx.arc(0, 0, drawR, 0, Math.PI * 2); ctx.clip();
        ctx.drawImage(ic.spr, -drawR, -drawR, drawR * 2, drawR * 2);
        ctx.restore();
      }
    }

    var hx = this.W * 0.5 - this.tilt.y * depth * 70, hy = this.canopyBottom * 0.42 - this.tilt.x * depth * 50;
    ctx.globalCompositeOperation = 'soft-light';
    var sh = ctx.createRadialGradient(hx, hy, 20, hx, hy, 340);
    sh.addColorStop(0, 'rgba(255,248,225,0.55)'); sh.addColorStop(0.5, 'rgba(255,248,225,0)'); sh.addColorStop(1, 'rgba(15,45,32,0.40)');
    ctx.fillStyle = sh; ctx.fillRect(0, 0, this.W, this.canopyBottom + 30);
    ctx.globalCompositeOperation = 'source-over';

    ctx.globalCompositeOperation = 'lighter';
    for (var k = 0; k < this.sparkles.length; k++) {
      var s = this.sparkles[k];
      var life = (now - s.t0) / s.dur;
      if (life >= 1) { var p = this.randPoint(); s.x = p.x; s.y = p.y; s.gold = p.gold; s.z = 0.35 + Math.random() * 0.65; s.t0 = now; s.dur = 0.8 + Math.random() * 1.4; life = 0; }
      var glow = Math.pow(Math.sin(Math.PI * Math.min(life * tw, 1)), 1.3);
      if (glow <= 0.02) continue;
      var col = s.gold ? gold : greenC, z = (s.z == null ? 0.6 : s.z), depthScale = 0.7 + z * 0.6;
      var size = ((s.gold ? 3.2 : 2.4) + (s.gold ? 6.5 : 4) * glow) * depthScale;
      var fH = Math.max(0, 1 - s.y / this.canopyBottom), dH = Math.pow(fH, 0.6);
      var sdx = this.windDx(s.y, t, amp) + this.tilt.y * depth * (18 * dH + 7 * z);
      var sdy = this.tilt.x * depth * (18 * 0.55 * dH + 5 * z);
      this.star(ctx, s.x + sdx, s.y + sdy, size, col, glow * intensity);
    }

    var sweepX = ((now * 0.16) % 1.6 - 0.3) * this.W, bandW = 130;
    var lg = ctx.createLinearGradient(sweepX - bandW, 0, sweepX + bandW, 0);
    var a = 0.05 * intensity;
    lg.addColorStop(0, 'rgba(255,235,175,0)'); lg.addColorStop(0.5, 'rgba(255,235,175,' + a + ')'); lg.addColorStop(1, 'rgba(255,235,175,0)');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, this.W, this.canopyBottom);
    ctx.globalCompositeOperation = 'source-over';

    this._raf = null;
    if (!this.reducedMotion && this.visible) this._raf = requestAnimationFrame(this.loop);
  };

  // Pause hors écran, reprise au retour (écart voulu par rapport au proto : page web longue).
  P.watchVisibility = function () {
    if (!('IntersectionObserver' in window)) return;
    var self = this;
    new IntersectionObserver(function (entries) {
      self.visible = entries[0].isIntersecting;
      if (self.visible && !self._raf && !self.reducedMotion) self._raf = requestAnimationFrame(self.loop);
    }).observe(this.canvas);
  };

  function start() {
    var cv = document.getElementById('heroTree');
    if (cv && !cv._baoTree) cv._baoTree = new BaoTree(cv, 'assets/baobab-mark.png');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
