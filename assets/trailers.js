/* Trailer clips: lazy-load, autoplay muted when visible, pause control, no autoplay if reduced motion is set. No third-party code. */
(function(){
  var vids=[].slice.call(document.querySelectorAll('video.trailer'));
  if(!vids.length) return;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  vids.forEach(function(v){
    v.muted=true;
    var wrap=v.parentNode;
    var btn=document.createElement('button');
    btn.type='button';btn.className='trailer-toggle';
    var label=v.getAttribute('data-label')||'gameplay clip';
    function sync(){var playing=!v.paused;btn.textContent=playing?'Pause':'Play';btn.setAttribute('aria-label',(playing?'Pause ':'Play ')+label);}
    btn.addEventListener('click',function(){if(v.paused){v.play();}else{v.pause();}});
    v.addEventListener('play',sync);v.addEventListener('pause',sync);
    if(reduce){v.setAttribute('controls','');return;}
    v.removeAttribute('controls');
    wrap.appendChild(btn);sync();
    if(!('IntersectionObserver' in window)){v.setAttribute('controls','');btn.remove();return;}
    var io=new IntersectionObserver(function(es){es.forEach(function(e){
      if(e.isIntersecting){var p=v.play();if(p&&p.catch){p.catch(function(){v.setAttribute('controls','');btn.remove();});}}
      else{v.pause();}
    });},{threshold:0.4});
    io.observe(v);
  });
})();
