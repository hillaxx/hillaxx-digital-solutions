/* HILLAXX premium interactions. Optional: the site works without this file. */
(function(){'use strict';
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(hover: hover) and (pointer: fine)').matches;
if(calm)return;
var cards='.card,.hxp-card,.hxrs-card,.market-card,.project-card,.stack-card,.stat-card';
if(fine){
 document.addEventListener('pointermove',function(e){var c=e.target.closest&&e.target.closest(cards);if(!c)return;var r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')},{passive:true});
 [].forEach.call(document.querySelectorAll('.hero-actions .btn'),function(b){
  b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();b.style.translate=(e.clientX-r.left-r.width/2)*.08+'px '+(e.clientY-r.top-r.height/2)*.18+'px'});
  b.addEventListener('pointerleave',function(){b.style.translate=''})});
}
document.addEventListener('click',function(e){if(!e.target.closest('[data-portfolio-filter]'))return;requestAnimationFrame(function(){[].forEach.call(document.querySelectorAll('[data-portfolio-category]:not([hidden])'),function(c){c.classList.remove('hx-swap');void c.offsetWidth;c.classList.add('hx-swap')})})});
if(!('IntersectionObserver'in window))return;
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var t=e.target;io.unobserve(t);
 if(t.tagName==='IMG'){t.classList.add('hx-mask');return}
 var end=+t.textContent,s=performance.now();(function step(n){var p=Math.max(0,Math.min((n-s)/600,1));t.textContent=Math.round(end*p);if(p<1)requestAnimationFrame(step)})(s)})},{threshold:.2});
[].forEach.call(document.querySelectorAll('.project-card img,.hx-stats b'),function(el){if(el.tagName==='IMG'||/^\d+$/.test(el.textContent))io.observe(el)});
})();
