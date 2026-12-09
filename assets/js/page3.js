document.addEventListener('DOMContentLoaded', function() {
  if (!document.getElementById('baoMeshMap')) return;
  var map = L.map('baoMeshMap', {
    center: [5.5, 12.3],
    zoom: 6,
    zoomControl: false,
    attributionControl: true,
    dragging: false,
    touchZoom: false,
    scrollWheelZoom: false,
    doubleClickZoom: false,
    boxZoom: false,
    keyboard: false
  });
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    crossOrigin: true
  }).addTo(map);
  var cities = [
    {n:'Yaoundé',  lat:3.848,  lng:11.502, c:'#00D68F', s:11, primary:true},
    {n:'Douala',   lat:4.061,  lng:9.741,  c:'#F0B429', s:9},
    {n:'Bafoussam',lat:5.478,  lng:10.417, c:'#aaa', s:6},
    {n:'Garoua',   lat:9.301,  lng:13.397, c:'#aaa', s:6},
    {n:'Maroua',   lat:10.591, lng:14.316, c:'#aaa', s:6},
    {n:'Ngaoundéré',lat:7.325, lng:13.584, c:'#aaa', s:6},
    {n:'Bamenda',  lat:5.960,  lng:10.146, c:'#aaa', s:6},
    {n:'Bertoua',  lat:4.586,  lng:13.686, c:'#aaa', s:6},
    {n:'Ebolowa',  lat:2.900,  lng:11.150, c:'#aaa', s:5},
    {n:'Kribi',    lat:2.941,  lng:9.909,  c:'#aaa', s:5}
  ];
  // ── ONDES DE COUVERTURE ──
  var waveCSS = document.createElement('style');
  waveCSS.textContent = `
    @keyframes baoWave {
      0%   { r: 0; opacity: 0.7; }
      100% { r: 180; opacity: 0; }
    }
    @keyframes baoWave2 {
      0%   { r: 0; opacity: 0.5; }
      100% { r: 120; opacity: 0; }
    }
    @keyframes baoWaveSm {
      0%   { r: 0; opacity: 0.45; }
      100% { r: 80; opacity: 0; }
    }
    .bao-wave-lg { animation: baoWave 3.5s ease-out infinite; }
    .bao-wave-md { animation: baoWave 3.5s ease-out 1.1s infinite; }
    .bao-wave-sm { animation: baoWaveSm 2.8s ease-out infinite; }
    .bao-wave-sm2 { animation: baoWaveSm 2.8s ease-out 0.9s infinite; }
  `;
  document.head.appendChild(waveCSS);

  // SVG overlay pour les ondes
  var svgEl = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svgEl.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  svgEl.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:400;overflow:visible;';

  function addWaves(latlng, color, size) {
    var pt = map.latLngToContainerPoint(latlng);
    var g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    var cls1 = size === 'lg' ? 'bao-wave-lg' : 'bao-wave-sm';
    var cls2 = size === 'lg' ? 'bao-wave-md' : 'bao-wave-sm2';
    var maxR = size === 'lg' ? 180 : 80;
    [cls1, cls2].forEach(function(cls) {
      var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', pt.x);
      c.setAttribute('cy', pt.y);
      c.setAttribute('r', '0');
      c.setAttribute('fill', 'none');
      c.setAttribute('stroke', color);
      c.setAttribute('stroke-width', size === 'lg' ? '3' : '2');
      c.setAttribute('stroke-dasharray', size === 'lg' ? 'none' : 'none');
      c.style.filter = 'drop-shadow(0 0 4px ' + color + ')';
      c.classList.add(cls);
      g.appendChild(c);
    });
    svgEl.appendChild(g);
  }

  map.getContainer().appendChild(svgEl);

  // Ondes pour chaque ville
  addWaves(L.latLng(3.848, 11.502), '#0066FF', 'lg');   // Yaoundé
  addWaves(L.latLng(4.061, 9.741),  '#FF3300', 'lg');   // Douala
  addWaves(L.latLng(5.478, 10.417), '#CC00FF', 'sm');   // Bafoussam
  addWaves(L.latLng(9.301, 13.397), '#FF6600', 'sm');   // Garoua
  addWaves(L.latLng(10.591, 14.316),'#FF0066', 'sm');   // Maroua
  addWaves(L.latLng(7.325, 13.584), '#00CCFF', 'sm');   // Ngaoundéré
  addWaves(L.latLng(5.960, 10.146), '#FFCC00', 'sm');   // Bamenda

  // Recalculer les positions si la carte bouge
  map.on('move zoom', function() {
    svgEl.querySelectorAll('g').forEach(function(g, i) {
      var latlngs = [
        [3.848,11.502],[4.061,9.741],[5.478,10.417],
        [9.301,13.397],[10.591,14.316],[7.325,13.584],[5.960,10.146]
      ];
      if (latlngs[i]) {
        var pt = map.latLngToContainerPoint(L.latLng(latlngs[i][0], latlngs[i][1]));
        g.querySelectorAll('circle').forEach(function(c) {
          c.setAttribute('cx', pt.x);
          c.setAttribute('cy', pt.y);
        });
      }
    });
  });

  // ── MARQUEURS ──
  cities.forEach(function(c) {
    var icon = L.divIcon({
      className: '',
      html: '<div style="width:'+c.s+'px;height:'+c.s+'px;border-radius:50%;background:'+c.c+';border:2px solid rgba(255,255,255,.35);box-shadow:0 0 '+(c.primary?'12':'6')+'px '+c.c+';"></div>',
      iconSize: [c.s, c.s],
      iconAnchor: [c.s/2, c.s/2]
    });
    L.marker([c.lat, c.lng], {icon: icon}).addTo(map)
      .bindTooltip(c.n, {
        permanent: true,
        direction: 'right',
        className: 'bao-tip',
        offset: [c.s/2 + 3, 0]
      });
  });
});
