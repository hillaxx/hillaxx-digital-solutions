(function(){'use strict';
var sec=document.getElementById('services-pricing');if(!sec)return;var wrap=sec.querySelector('.wrap');if(!wrap)return;
var kids=[].slice.call(wrap.children),groups=[],cur=null,first=null;
kids.forEach(function(k){if(k.tagName==='H3'){if(k.classList.contains('service-category-title')){cur={id:k.id,el:[k]};groups.push(cur);first=first||k}else if(/optional add-ons/i.test(k.textContent)){cur={id:'service-addons',el:[k]};groups.push(cur);first=first||k}else cur=null}else if(cur)cur.el.push(k)});
if(!groups.length||!first)return;
var L={'service-websites':'Websites','service-ecommerce':'Online stores','service-booking':'Booking','service-systems':'Business systems','service-android':'Android apps','service-support':'Maintenance','service-addons':'Add-ons'};
var bar=document.createElement('div');bar.className='hxp-tabs';bar.setAttribute('role','tablist');bar.setAttribute('aria-label','Service categories');
groups.forEach(function(g){var b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.dataset.g=g.id;b.textContent=L[g.id]||g.id;bar.appendChild(b)});
first.parentNode.insertBefore(bar,first);
function show(id,scroll){if(!groups.some(function(g){return g.id===id}))id=groups[0].id;
groups.forEach(function(g){g.el.forEach(function(e){e.classList.toggle('hxp-off',g.id!==id)})});
[].forEach.call(bar.children,function(b){b.setAttribute('aria-selected',b.dataset.g===id)});
if(scroll){var t=bar.getBoundingClientRect().top+window.pageYOffset-70;window.scrollTo({top:t,behavior:'smooth'})}}
bar.addEventListener('click',function(e){var b=e.target.closest('button');if(b)show(b.dataset.g,false)});
document.addEventListener('click',function(e){var a=e.target.closest('a[href^="#service-"]');if(!a)return;var id=a.getAttribute('href').slice(1);if(groups.some(function(g){return g.id===id})){e.preventDefault();show(id,true)}});
show(/^#service-/.test(location.hash)?location.hash.slice(1):groups[0].id,false);
var SP={'service-websites':'websites','service-ecommerce':'ecommerce','service-booking':'booking','service-systems':'business-systems','service-android':'android','service-support':'maintenance'};var more=document.createElement('a');more.className='hxp-more';bar.insertAdjacentElement('afterend',more);var _s=show;show=function(id,sc){_s(id,sc);var k=SP[id];more.hidden=!k;if(k){more.href='/services/'+k+'.html';more.textContent='Read more about '+(L[id]||'this service').toLowerCase()+' \u2192'}};show(/^#service-/.test(location.hash)?location.hash.slice(1):groups[0].id,false);window.hxShowPricing=show;
})();
