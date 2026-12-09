/* Menu des pages secondaires : ouverture sur téléphone, ombre au défilement. L'accueil a son propre script (page2.js). */
(function(){
  var nav=document.getElementById('nav'),b=document.getElementById('navHamburger'),l=document.getElementById('navLinks');
  if(!nav||!b||!l) return;
  function fermer(){l.classList.remove('open');b.classList.remove('open');b.setAttribute('aria-expanded','false');}
  b.addEventListener('click',function(){
    var o=l.classList.toggle('open');b.classList.toggle('open',o);b.setAttribute('aria-expanded',o?'true':'false');
  });
  l.addEventListener('click',function(e){if(e.target.closest('a')) fermer();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'){fermer();}});
  window.addEventListener('scroll',function(){nav.classList.toggle('lifted',window.scrollY>30);},{passive:true});
})();
