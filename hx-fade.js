/* Soft fades. Content is never hidden if this script fails or motion is reduced. */
(function(){'use strict';
if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver'in window)||!Element.prototype.animate)return;
var skip='header,nav,form,dialog,[class*="mobile"],[class*="sticky"]';
function fade(el,delay,blur){el.animate([{opacity:0,translate:'0 18px',filter:blur?'blur(10px)':'none'},{opacity:1,translate:'0 0',filter:'none'}],{duration:600,delay:delay,fill:'backwards',easing:'ease-out'})}
var o=new IntersectionObserver(function(es){var n=0;es.forEach(function(e){if(!e.isIntersecting)return;o.unobserve(e.target);fade(e.target,Math.min(n++,5)*110,e.target.tagName==='IMG')})});
/* opening screen, in order */
[].forEach.call(document.querySelectorAll('.hero h1,.hero p,.hero-actions,.hx-proof,.founder-card'),function(el,i){fade(el,i*130)});
var q='main h1,main h2,main h3,main p,main li,main article,main img,section h2,section h3,section p,section li,section article,section img,details>summary,footer>*';
[].forEach.call(document.querySelectorAll(q),function(el){
 if(el.closest(skip)||el.closest('.hero')||(el.parentElement&&el.parentElement.closest('article,li'))&&el.tagName!=='IMG')return;
 o.observe(el)});
})();
/* animated figures: the true values are already in the HTML */
(function(){if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver'in window))return;
var o=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;o.unobserve(e.target);var b=e.target,end=+b.textContent,t0;
requestAnimationFrame(function step(t){t0=t0||t;var k=Math.min(1,(t-t0)/600);b.textContent=Math.round(end*k);if(k<1)requestAnimationFrame(step)})})});
[].forEach.call(document.querySelectorAll('.hx-stats b'),function(b){o.observe(b)})})();
