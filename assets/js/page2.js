/* Nav lift */
const nav=document.getElementById('nav');
window.addEventListener('scroll',()=>{nav.classList.toggle('lifted',window.scrollY>30);},{passive:true});

/* Hamburger menu */
const hamburger=document.getElementById('navHamburger');
const navLinks=document.getElementById('navLinks');
hamburger.addEventListener('click',()=>{
  const open=navLinks.classList.toggle('open');
  hamburger.classList.toggle('open',open);
  hamburger.setAttribute('aria-expanded',open);
});
navLinks.querySelectorAll('a').forEach(a=>{
  a.addEventListener('click',()=>{
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded','false');
  });
});

/* Nav CTA + hero button → scroll to form */
document.getElementById('navCtaBtn').addEventListener('click',e=>{
  e.preventDefault();
  document.getElementById('rejoindre').scrollIntoView({behavior:'smooth'});
  setTimeout(()=>document.getElementById('wlPrenom').focus(),600);
});
document.querySelectorAll('.open-modal').forEach(btn=>{
  btn.addEventListener('click',e=>{
    e.preventDefault();
    document.getElementById('rejoindre').scrollIntoView({behavior:'smooth'});
    setTimeout(()=>document.getElementById('wlPrenom').focus(),600);
  });
});

/* Waitlist form */
(function(){
  const form={
    prenom:document.getElementById('wlPrenom'),
    nom:document.getElementById('wlNom'),
    tel:document.getElementById('wlTel'),
    email:document.getElementById('wlEmail'),
    ville:document.getElementById('wlVille'),
  };
  const submitBtn=document.getElementById('wlSubmit');
  const submitTxt=document.getElementById('wlSubmitText');
  const spinner=document.getElementById('wlSpinner');
  const errorEl=document.getElementById('wlError');
  const formWrap=document.getElementById('wlFormWrap');
  const successEl=document.getElementById('wlSuccess');

  // ── DONNÉES PAYS ──
  const CITIES = {
    CM:['Yaoundé','Douala','Bafoussam','Garoua','Bamenda','Maroua','Ngaoundéré','Bertoua','Ebolowa','Kribi','Autre'],
    GA:['Libreville','Port-Gentil','Franceville','Oyem','Autre'],
    CG:['Brazzaville','Pointe-Noire','Dolisie','Autre'],
    CD:['Kinshasa','Lubumbashi','Goma','Mbuji-Mayi','Kisangani','Autre'],
    CF:['Bangui','Autre'],
    TD:["N'Djamena",'Moundou','Sarh','Autre'],
    GQ:['Malabo','Bata','Autre'],
    NG:['Lagos','Abuja','Kano','Ibadan','Port Harcourt','Autre'],
    SN:['Dakar','Thiès','Saint-Louis','Autre'],
    CI:['Abidjan','Bouaké','Korhogo','Autre'],
    GH:['Accra','Kumasi','Tamale','Autre'],
    BJ:['Cotonou','Porto-Novo','Parakou','Autre'],
    BF:['Ouagadougou','Bobo-Dioulasso','Autre'],
    ML:['Bamako','Sikasso','Autre'],
    KE:['Nairobi','Mombasa','Kisumu','Autre'],
    TZ:['Dar es Salaam','Dodoma','Arusha','Autre'],
    UG:['Kampala','Gulu','Autre'],
    RW:['Kigali','Autre'],
    ET:['Addis-Abeba','Autre'],
    MA:['Casablanca','Rabat','Marrakech','Fès','Autre'],
    DZ:['Alger','Oran','Constantine','Autre'],
    TN:['Tunis','Sfax','Sousse','Autre'],
    EG:['Le Caire','Alexandrie','Autre'],
    ZA:['Johannesburg','Le Cap','Durban','Pretoria','Autre'],
    AO:['Luanda','Huambo','Autre'],
    MZ:['Maputo','Beira','Autre'],
    FR:['Paris','Lyon','Marseille','Bordeaux','Autre'],
    BE:['Bruxelles','Liège','Anvers','Autre'],
    CA:['Montréal','Toronto','Vancouver','Ottawa','Autre'],
    US:['New York','Los Angeles','Washington DC','Atlanta','Houston','Autre'],
    GB:['Londres','Manchester','Birmingham','Autre'],
    DE:['Berlin','Munich','Francfort','Autre'],
    OTHER:['Autre']
  };

  const countryEl = document.getElementById('wlCountry');
  const dialEl    = document.getElementById('wlDialCode');
  let currentDialCode = '';

  countryEl.addEventListener('change', function() {
    const parts = this.value.split('|');
    const code  = parts[0];
    const dial  = parts[1] || '+?';
    const flag  = parts[2] || '🌍';
    currentDialCode = dial;
    dialEl.textContent = flag + ' ' + dial;

    // Mettre à jour les villes
    const villeEl = document.getElementById('wlVille');
    villeEl.innerHTML = '<option value="">— Sélectionnez votre ville —</option>';
    const cities = CITIES[code] || CITIES['OTHER'];
    cities.forEach(function(c) {
      const opt = document.createElement('option');
      opt.value = c; opt.textContent = c;
      villeEl.appendChild(opt);
    });
  });

  /* Phone: digits only */
  form.tel.addEventListener('input',()=>{
    form.tel.value=form.tel.value.replace(/\D/g,'').slice(0,15);
  });

  function showError(msg){
    errorEl.textContent=msg;
    errorEl.style.display='block';
    errorEl.scrollIntoView({behavior:'smooth',block:'nearest'});
  }
  function clearError(){errorEl.style.display='none';}

  function validate(){
    clearError();
    if(!form.prenom.value.trim()){showError('Le prénom est requis.');form.prenom.focus();return false;}
    if(!form.nom.value.trim()){showError('Le nom est requis.');form.nom.focus();return false;}
    if(!countryEl.value){showError('Veuillez sélectionner votre pays.');countryEl.focus();return false;}
    const tel=form.tel.value.trim();
    if(!tel||tel.length<6){showError('Entrez un numéro de téléphone valide.');form.tel.focus();return false;}
    if(!form.ville.value){showError('Veuillez sélectionner votre ville.');form.ville.focus();return false;}
    const profil=document.querySelector('input[name="profil"]:checked');
    if(!profil){showError('Veuillez sélectionner votre profil.');return false;}
    return true;
  }

  submitBtn.addEventListener('click',async()=>{
    if(!validate())return;
    /* Loading state */
    submitBtn.disabled=true;
    submitTxt.style.display='none';
    spinner.style.display='block';

    const profil=document.querySelector('input[name="profil"]:checked').value;
    const payload={
      prenom:form.prenom.value.trim(),
      nom:form.nom.value.trim(),
      pays:countryEl.value.split('|')[0],
      telephone:currentDialCode+form.tel.value.trim(),
      email:form.email.value.trim()||null,
      ville:form.ville.value,
      profil,
      source:'landing_v6',
      ts:new Date().toISOString()
    };

    try{
      const ENDPOINT='https://api.baobabsuper.app/api/v1/waitlist';
      const ctl=new AbortController();
      const delai=setTimeout(()=>ctl.abort(),12000); // pas de spinner sans fin si l'API ne repond pas
      const res=await fetch(ENDPOINT,{
        method:'POST',
        headers:{'Content-Type':'application/json','Accept':'application/json'},
        body:JSON.stringify(payload),
        signal:ctl.signal
      });
      clearTimeout(delai);
      const data=await res.json();
      if(!data.success){
        submitBtn.disabled=false;
        submitTxt.style.display='block';
        spinner.style.display='none';
        // Gestion rate-limit avec compte à rebours
        if(data.retry_after){
          startRetryCountdown(data.retry_after,data.message);
        } else {
          showError(data.message||'Erreur inconnue.');
        }
        return;
      }
      showSuccess(payload);
    }catch(err){
      submitBtn.disabled=false;
      submitTxt.style.display='block';
      spinner.style.display='none';
      showError('Erreur réseau. Vérifiez votre connexion et réessayez.');
    }
  });

  function showSuccess(data){
    formWrap.style.display='none';
    successEl.style.display='block';
    /* Mettre à jour le compteur social proof */
    const sp=document.querySelector('.sp-text b');
    if(sp){
      const n=parseInt(sp.textContent.replace(/\D/g,''),10)||0;
      if(n>0) sp.textContent=(n+1).toLocaleString('fr-FR')+'+';
    }
  }

  /* Compte à rebours rate-limit */
  let countdownTimer=null;
  function startRetryCountdown(seconds,baseMsg){
    if(countdownTimer)clearInterval(countdownTimer);
    submitBtn.disabled=true;
    function update(){
      const m=Math.floor(seconds/60),s=seconds%60;
      const txt=m>0?`${m}min ${String(s).padStart(2,'0')}s`:`${s}s`;
      showError(`${baseMsg} Réessayez dans ${txt}.`);
      if(seconds<=0){
        clearInterval(countdownTimer);
        submitBtn.disabled=false;
        submitTxt.style.display='block';
        spinner.style.display='none';
        clearError();
      }
      seconds--;
    }
    update();
    countdownTimer=setInterval(update,1000);
  }

  /* WhatsApp share */
  document.getElementById('shareWA').addEventListener('click',()=>{
    const msg=encodeURIComponent('Je viens de rejoindre la liste d\'attente de Baobab 🌳 — l\'app qui remplace WhatsApp, MoMo et Jumia en une seule. Bêta fermée au Cameroun. Rejoins-nous : https://baobabsuper.app');
    window.open('https://wa.me/?text='+msg,'_blank');
  });

  /* Copy link */
  document.getElementById('copyLink').addEventListener('click',async()=>{
    try{
      await navigator.clipboard.writeText('https://baobabsuper.app');
      document.getElementById('copyTxt').textContent='Lien copié !';
      setTimeout(()=>document.getElementById('copyTxt').textContent='Copier le lien',2000);
    }catch(e){
      document.getElementById('copyTxt').textContent='https://baobabsuper.app';
    }
  });
})();

/* Fade in on scroll */
const io=new IntersectionObserver(entries=>{
  entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');}});
},{threshold:.08,rootMargin:'0px 0px -20px 0px'});
/* Exclude hero children (already visible) */
document.querySelectorAll('.fd,.fd2,.fd3').forEach(el=>{
  if(!el.closest('.hero'))io.observe(el);
});
/* Safety fallback : si IO ne tire pas dans 1.5s (preview pane, anciens navigateurs), forcer affichage */
setTimeout(()=>{
  document.querySelectorAll('.fd,.fd2,.fd3').forEach(el=>{
    if(!el.classList.contains('in'))el.classList.add('in');
  });
},1500);

/* ── EXPLORATEUR MODULES — filtrage par catégorie + animation cascade ──── */
(function(){
  const tabs=document.querySelectorAll('.mod-tab');
  const tiles=document.querySelectorAll('.mod-tile');
  if(!tabs.length||!tiles.length)return;
  tabs.forEach(btn=>{
    btn.addEventListener('click',()=>{
      const cat=btn.dataset.cat;
      tabs.forEach(b=>{
        b.classList.toggle('active',b===btn);
        b.setAttribute('aria-selected',b===btn?'true':'false');
      });
      /* Reset animation : retire .enter, force reflow, re-applique avec stagger */
      tiles.forEach(t=>t.classList.remove('enter'));
      void document.querySelector('.mod-grid').offsetWidth;
      let visIdx=0;
      tiles.forEach(t=>{
        const show=(cat==='all'||t.dataset.cat===cat);
        t.classList.toggle('hidden',!show);
        if(show){
          /* Stagger 18 ms par tuile visible (cap à 24 pour ne pas attendre trop) */
          t.style.animationDelay=Math.min(visIdx,24)*0.018+'s';
          t.classList.add('enter');
          visIdx++;
        } else {
          t.style.animationDelay='';
        }
      });
    });
  });
})();

/* ── LIVE STATS — fetch /api/v1/waitlist/stats ───────────────────────────
   Stratégie :
   1. Afficher skeleton immédiatement
   2. Fetch l'API (timeout 4s)
   3. Animer le compteur de 0 → total (easeOut, 1.2s)
   4. Refresh silencieux toutes les 60s (pas de re-animation)
   5. Fallback sur la valeur statique si l'API est indisponible
──────────────────────────────────────────────────────────────────────── */
(function(){
  const STATS_URL  = 'https://api.baobabsuper.app/api/v1/waitlist/stats';
  const FALLBACK   = 0;       // aucune valeur de repli : sans API, le compteur est masqué
  const REFRESH_MS = 60_000;  // refresh silencieux toutes les 60s

  const spCount    = document.getElementById('spCount');
  const statEl     = document.getElementById('statInscrits');
  const spLive     = document.getElementById('spLive');
  /* Big Live Counter (nouvelle section impact) */
  const lcNumber   = document.getElementById('lcNumber');
  const lcFillCM   = document.getElementById('lcFillCM');
  const lcFillAF   = document.getElementById('lcFillAF');
  const lcPctCM    = document.getElementById('lcPctCM');
  const lcPctAF    = document.getElementById('lcPctAF');
  const TARGET_CM  = 9_500_000;       // 9,5M MAU Cameroun M18
  const TARGET_AF  = 1_400_000_000;   // 1,4 Md habitants Afrique adressables

  function updateLiveTargets(total){
    if(!lcFillCM||!lcFillAF) return;
    const pctCM = (total / TARGET_CM) * 100;
    const pctAF = (total / TARGET_AF) * 100;
    lcFillCM.style.width = Math.min(100, Math.max(0.05, pctCM)).toFixed(3) + '%';
    lcFillAF.style.width = Math.min(100, Math.max(0.02, pctAF)).toFixed(4) + '%';
    if(lcPctCM) lcPctCM.textContent = (pctCM < 0.01 ? '<0,01' : pctCM.toFixed(2).replace('.', ',')) + '%';
    if(lcPctAF) lcPctAF.textContent = (pctAF < 0.0001 ? '<0,0001' : pctAF.toFixed(4).replace('.', ',')) + '%';
  }

  /* ── Formatteur francophone ───────────────────────────────────────────── */
  function fmt(n){
    return n.toLocaleString('fr-FR');
  }

  /* ── Compteur animé easeOut (requestAnimationFrame) ─────────────────── */
  function animateCount(el, from, to, duration, suffix=''){
    if(from===to){el.textContent=fmt(to)+suffix;return;}
    const start = performance.now();
    function tick(now){
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutCubic : décélération naturelle
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(from + (to - from) * ease);
      el.textContent = fmt(current) + suffix;
      if(progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ── Mise à jour silencieuse (sans re-animation) ─────────────────────── */
  function updateSilent(total){
    const current = parseInt((spCount.textContent||'0').replace(/\s/g,''), 10)||0;
    if(total !== current){
      if(spCount) spCount.textContent = fmt(total) + '+';
      if(statEl)  statEl.textContent  = fmt(total);
      if(lcNumber) lcNumber.textContent = fmt(total);
    }
    updateLiveTargets(total);
  }

  /* ── Premier chargement — avec animation ─────────────────────────────── */
  let firstLoad = true;

  async function fetchStats(animate){
    const controller = new AbortController();
    const timeout = setTimeout(()=>controller.abort(), 4000);

    try{
      const res  = await fetch(STATS_URL, {signal: controller.signal,
                                            headers: {'Accept': 'application/json'}});
      clearTimeout(timeout);
      if(!res.ok) throw new Error('HTTP '+res.status);
      const data = await res.json();
      const total = data.total || FALLBACK;
      if(!(total>0)) throw new Error('compteur vide');
      document.querySelectorAll('.wl-off').forEach(function(n){n.classList.remove('wl-off');});

      if(animate){
        // Lever le skeleton
        if(spCount) spCount.classList.remove('loading');
        if(statEl){ statEl.classList.remove('loading'); statEl.style.position=''; }
        // Animer depuis 0 → total (1.2s) sur le hero
        if(spCount) animateCount(spCount, 0, total, 1200, '+');
        // Stats bar : animer depuis la valeur précédente (si présente)
        if(statEl){
          const prev = parseInt(statEl.textContent.replace(/\s/g,''), 10)||0;
          animateCount(statEl, prev||0, total, 1200);
        }
        // Big Live Counter — animation impact 1.8s (chiffre fort)
        if(lcNumber) animateCount(lcNumber, 0, total, 1800);
        // Barres de progression : retard léger pour laisser le chiffre dominer
        setTimeout(()=>updateLiveTargets(total), 350);
        // Afficher le badge "live"
        if(spLive) spLive.classList.add('visible');
      } else {
        updateSilent(total);
      }

    }catch(err){
      clearTimeout(timeout);
      /* Pas d'API ou compteur vide : on ne montre AUCUN chiffre (règle « rien de factice »). */
      document.querySelectorAll('.livecount-section,.hero-social-proof').forEach(function(n){n.classList.add('wl-off');});
      if(spCount) spCount.classList.remove('loading');
    }finally{
      firstLoad = false;
    }
  }

  /* ── Init ─────────────────────────────────────────────────────────────── */
  // Mettre le skeleton sur statInscrits dès le départ (si présent)
  if(statEl) statEl.classList.add('loading');

  // Fetch immédiat avec animation
  fetchStats(true);

  // Refresh silencieux toutes les 60s
  setInterval(()=>fetchStats(false), REFRESH_MS);
})();


/* ── CARTE BAO MESH — cycle automatique ── */
const baoLayers=[
  {num:'①',name:'Micro-Mesh P2P',tech:'BLE 5.0 · LoRa Mesh · LoRaWAN · WiFi Direct · IoT',range:'40m – 8km',color:'#ff5577',bg:'rgba(255,85,119,.08)'},
  {num:'②',name:'Backhaul terrestre',tech:'WiFi HaLow · LTE-M · NB-IoT · IoT industriel',range:'1 – 15km',color:'#ffaa33',bg:'rgba(255,170,51,.08)'},
  {num:'③',name:'TVWS rural',tech:'WhizRange | WhizMesh · CAMPOST ×374 bureaux relais',range:'10 – 100km',color:'#88dd55',bg:'rgba(136,221,85,.08)'},
  {num:'④',name:'LAPS — Ballons captifs',tech:'Hélium · Altitude 300–500m · Fibre optique au sol',range:'130km² / ballon',color:'#00d4ff',bg:'rgba(0,212,255,.08)'},
  {num:'⑤',name:'HAPS · Cloud souverain',tech:'Drones solaires 20km · DC Yaoundé · DC Douala · ANTIC PKI',range:'Nationale',color:'#cc77ff',bg:'rgba(204,119,255,.08)'},
];
let baoIdx=0, baoPaused=false, baoTimer=null, baoProgTimer=null;
const BAO_DURATION=4500; // ms par couche

function baoSetLayer(idx){
  baoIdx=idx;
  const L=baoLayers[idx];
  // Couches SVG
  for(let i=0;i<5;i++){
    const g=document.getElementById('baoL'+i);
    if(g){g.classList.toggle('bao-active',i===idx);}
  }
  // Indicateur courant
  const cur=document.getElementById('baoCur');
  if(cur){cur.style.borderColor=L.color;cur.style.background=L.bg;}
  const el=(id,txt)=>{const e=document.getElementById(id);if(e)e.textContent=txt;};
  el('baoCurNum',L.num);el('baoCurName',L.name);el('baoCurTech',L.tech);el('baoCurRange',L.range);
  const rng=document.getElementById('baoCurRange');
  if(rng){rng.style.background=L.bg.replace('.08','.22');rng.style.color=L.color;}
  const num=document.getElementById('baoCurNum');
  if(num)num.style.color=L.color;
  // Points
  document.querySelectorAll('.bao-dot').forEach((d,i)=>{
    d.classList.toggle('active',i===idx);
    d.style.background=i===idx?baoLayers[i].color:'rgba(255,255,255,.2)';
  });
  // Barre de progression — reset
  const fill=document.getElementById('baoProgFill');
  if(fill){
    fill.style.transition='none';
    fill.style.width='0%';
    fill.style.background=L.color;
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      fill.style.transition=`width ${BAO_DURATION}ms linear`;
      fill.style.width='100%';
    }));
  }
}

function baoNext(){baoSetLayer((baoIdx+1)%5);}
function baoJump(i){baoSetLayer(i);baoRestart();}

function baoRestart(){
  clearInterval(baoTimer);
  if(!baoPaused) baoTimer=setInterval(baoNext,BAO_DURATION);
}

function baoTogglePause(){
  baoPaused=!baoPaused;
  const btn=document.getElementById('baoPauseBtn');
  if(baoPaused){
    clearInterval(baoTimer);
    const fill=document.getElementById('baoProgFill');
    if(fill){fill.style.transition='none';}
    if(btn)btn.textContent='▶ Jouer';
  } else {
    if(btn)btn.textContent='⏸ Pause';
    baoNext();
    baoRestart();
  }
}

// Démarrage
baoSetLayer(0);
baoTimer=setInterval(baoNext,BAO_DURATION);


/* ── BAO MESH MAP ── */
const BM_LAYERS = [
  {num:'①', name:'Micro-Mesh P2P',         tech:'BLE 5.0 · LoRa Mesh · LoRaWAN · WiFi Direct · IoT',   range:'40m – 8km',          color:'#ff5577', bg:'rgba(255,85,119,.1)'},
  {num:'②', name:'Backhaul terrestre',      tech:'WiFi HaLow · LTE-M · NB-IoT · IoT industriel',        range:'1 – 15km',            color:'#ffaa33', bg:'rgba(255,170,51,.1)'},
  {num:'③', name:'TVWS rural',              tech:'WhizRange | WhizMesh · CAMPOST ×374 bureaux',          range:'10 – 100km',          color:'#88dd55', bg:'rgba(136,221,85,.1)'},
  {num:'④', name:'LAPS — Ballons captifs',  tech:'Hélium · Altitude 300–500m · Fibre optique au sol',   range:'130km² / ballon',     color:'#00d4ff', bg:'rgba(0,212,255,.1)'},
  {num:'⑤', name:'HAPS · Cloud souverain', tech:'Drones 20km · DC Yaoundé · DC Douala · ANTIC PKI',    range:'Couverture nationale', color:'#cc77ff', bg:'rgba(204,119,255,.1)'},
];
let bmIdx = 0, bmPaused = false, bmTimer = null;
const BM_DUR = 8000;

function bmShow(idx) {
  bmIdx = idx;
  const L = BM_LAYERS[idx];
  // Couches SVG
  for (let i = 0; i < 5; i++) {
    const g = document.getElementById('bmL' + i);
    if (g) g.style.opacity = (i === idx) ? '1' : '0';
  }
  // Card
  const card = document.getElementById('bmCard');
  if (card) { card.style.borderColor = L.color; card.style.background = L.bg; }
  ['bmNum','bmName','bmTech','bmRange'].forEach((id, i) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = [L.num, L.name, L.tech, L.range][i];
  });
  const rng = document.getElementById('bmRange');
  if (rng) { rng.style.color = L.color; rng.style.background = L.bg.replace('.1)', '.25)'); }
  const num = document.getElementById('bmNum');
  if (num) num.style.color = L.color;
  // Dots
  document.querySelectorAll('.bm-dot').forEach((d, i) => {
    d.style.background = (i === idx) ? L.color : 'rgba(255,255,255,.2)';
    d.style.transform   = (i === idx) ? 'scale(1.4)' : 'scale(1)';
  });
  // Progress bar
  const prog = document.getElementById('bmProg');
  if (prog) {
    prog.style.background  = L.color;
    prog.style.transition  = 'none';
    prog.style.width       = '0%';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      prog.style.transition = 'width ' + BM_DUR + 'ms linear';
      prog.style.width      = '100%';
    }));
  }
}

function bmNext()  { bmShow((bmIdx + 1) % 5); }
function bmJump(i) { bmShow(i); bmRestart(); }

function bmToggle() {
  bmPaused = !bmPaused;
  const btn = document.getElementById('bmPause');
  if (bmPaused) {
    clearInterval(bmTimer);
    const p = document.getElementById('bmProg');
    if (p) p.style.transition = 'none';
    if (btn) btn.textContent = '▶';
  } else {
    if (btn) btn.textContent = '⏸';
    bmNext(); bmRestart();
  }
}

function bmRestart() {
  clearInterval(bmTimer);
  if (!bmPaused) bmTimer = setInterval(bmNext, BM_DUR);
}

// Init
document.addEventListener('DOMContentLoaded', () => {
  bmShow(0);
  bmTimer = setInterval(bmNext, BM_DUR);
});

/* 3D tilt + cursor spotlight on glass cards */
document.querySelectorAll('.gc').forEach(card=>{
  card.addEventListener('mousemove',e=>{
    const r=card.getBoundingClientRect();
    const px=(e.clientX-r.left)/r.width;
    const py=(e.clientY-r.top)/r.height;
    card.style.setProperty('--tilt-x',((py-.5)*-7).toFixed(2)+'deg');
    card.style.setProperty('--tilt-y',((px-.5)*7).toFixed(2)+'deg');
    card.style.setProperty('--mx',(px*100).toFixed(1)+'%');
    card.style.setProperty('--my',(py*100).toFixed(1)+'%');
    card.style.setProperty('--spot-op','.4');
  });
  card.addEventListener('mouseleave',()=>{
    card.style.setProperty('--tilt-x','0deg');
    card.style.setProperty('--tilt-y','0deg');
    card.style.setProperty('--spot-op','0');
  });
});
