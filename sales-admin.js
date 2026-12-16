(function(){'use strict';
var box=document.getElementById('salesTab');if(!box)return;var leads=[],cfg={};
function h(t,p,kids){var e=document.createElement(t);for(var k in p||{})e[k]=p[k];(kids||[]).forEach(function(c){e.append(c)});return e}
function pick(label,opts){var s=h('select',{ariaLabel:label},[h('option',{value:'',textContent:label})]);opts.forEach(function(o){s.append(h('option',{value:o,textContent:o}))});s.onchange=draw;return s}
var msg=h('p'),stats=h('p'),list=h('div'),q=h('input',{type:'search',placeholder:'Search leads',ariaLabel:'Search leads'}),
 svc=pick('All services',['Website','E-commerce','Booking system','Business system','Android app','Maintenance']),
 pri=pick('All priorities',['ready','qualified','interested','exploring']),st=pick('All statuses',['new','contacted','follow_up','converted','lost']),
 min=h('input',{type:'number',placeholder:'Min score',ariaLabel:'Minimum score',min:0,max:100}),since=h('input',{type:'date',ariaLabel:'Active since'}),settings=h('details');
[q,min,since].forEach(function(i){i.oninput=draw});
box.append(h('h2',{textContent:'Sales intelligence'}),msg,stats,h('div',{},[q,svc,pri,st,min,since]),list,settings);
function reminder(l){if(l.status!=='new'&&l.status!=='follow_up')return '';var s=(l.signals||[]).join(' ');
 if(/Quotation/.test(s))return 'Quotation requested: send it';if(/Consultation/.test(s))return 'Consultation requested: arrange it';
 if(l.status==='follow_up')return 'Follow-up due';return l.score>=61?'Qualified and not contacted':''}
function draw(){var t=q.value.toLowerCase();
 var c=function(f){return leads.filter(f).length};
 stats.textContent='Total '+leads.length+' · Interested '+c(function(l){return l.classification==='interested'})+' · Qualified '+c(function(l){return l.classification==='qualified'})+' · Ready '+c(function(l){return l.classification==='ready'})+' · Awaiting follow-up '+c(reminder)+' · Converted '+c(function(l){return l.status==='converted'})+' · Lost '+c(function(l){return l.status==='lost'});
 var rows=leads.filter(function(l){return (!t||JSON.stringify(l).toLowerCase().includes(t))&&(!svc.value||(l.services||[]).includes(svc.value))&&(!pri.value||l.classification===pri.value)&&(!st.value||l.status===st.value)&&(!min.value||l.score>=+min.value)&&(!since.value||l.last_interaction.slice(0,10)>=since.value)});
 list.replaceChildren.apply(list,rows.length?rows.map(card):[h('p',{textContent:'No leads to show.'})])}
function card(l){var notes=h('textarea',{value:l.notes||'',ariaLabel:'Internal notes',maxLength:4000});
 function save(p){sb.from('ai_leads').update(p).eq('id',l.id).then(function(r){if(r.error){msg.textContent='Not saved: '+r.error.message;return}Object.assign(l,p);msg.textContent='Saved.';draw()})}
 var d=h('details',{},[h('summary',{textContent:l.score+'/100 '+l.classification+' · '+(l.name||l.email||l.phone||'Anonymous visitor')+' · '+(l.services||[]).join(', ')+' · '+l.status})]);
 var r=reminder(l);if(r)d.append(h('p',{textContent:'Next: '+r}));
 [['Business',l.business_name],['Email',l.email],['Phone',l.phone],['Country',l.country],['Budget',l.budget],['Timeline',l.timeline],['Summary',l.summary],['Requirements',l.description],['Created',new Date(l.created_at).toLocaleString()],['Last activity',new Date(l.last_interaction).toLocaleString()],['Email alert',l.email_status],['WhatsApp alert',l.whatsapp_status],['Alert error',l.last_error]].forEach(function(x){if(x[1])d.append(h('p',{},[h('b',{textContent:x[0]+': '}),x[1]]))});
 d.append(h('b',{textContent:'Why this is a lead'}),h('ul',{},(l.signals||[]).concat(l.evidence||[]).map(function(s){return h('li',{textContent:s})})),notes);
 [['Save notes'],['Contacted','contacted'],['Needs follow-up','follow_up'],['Converted','converted'],['Lost','lost']].forEach(function(b){d.append(h('button',{type:'button',className:'btn',textContent:b[0],onclick:function(){save(b[1]?{status:b[1],notes:notes.value}:{notes:notes.value})}}))});
 return d}
function form(){var f={email_to:h('input',{type:'email',value:cfg.email_to||''}),whatsapp_to:h('input',{type:'tel',value:cfg.whatsapp_to||''}),min_score:h('input',{type:'number',min:61,max:100,value:cfg.min_score||61}),email_enabled:h('input',{type:'checkbox',checked:cfg.email_enabled!==false}),whatsapp_enabled:h('input',{type:'checkbox',checked:cfg.whatsapp_enabled!==false})};
 var names={email_to:'Alert email',whatsapp_to:'Alert WhatsApp number (+254…)',min_score:'Minimum score for alerts',email_enabled:'Email alerts on',whatsapp_enabled:'WhatsApp alerts on'};
 settings.replaceChildren(h('summary',{textContent:'Notification settings'}));for(var k in f)settings.append(h('label',{},[names[k]+' ',f[k]]));
 settings.append(h('button',{type:'button',className:'btn',textContent:'Save settings',onclick:function(){sb.from('ai_lead_settings').update({email_to:f.email_to.value||null,whatsapp_to:f.whatsapp_to.value||null,min_score:+f.min_score.value,email_enabled:f.email_enabled.checked,whatsapp_enabled:f.whatsapp_enabled.checked}).eq('id',1).then(function(r){msg.textContent=r.error?'Not saved: '+r.error.message:'Settings saved.'})}}))}
function load(){msg.textContent='Loading…';Promise.all([sb.from('ai_leads').select('*').order('last_interaction',{ascending:false}).limit(500),sb.from('ai_lead_settings').select('*').eq('id',1).maybeSingle()]).then(function(r){if(r[0].error){msg.textContent='Could not load leads. Run the migration SQL, then sign in as admin.';return}msg.textContent='';leads=r[0].data||[];cfg=r[1].data||{};form();draw()})}
document.querySelectorAll('[data-tab]').forEach(function(b){b.addEventListener('click',function(){var on=b.dataset.tab==='salesTab';box.classList.toggle('hidden',!on);if(on)load()})});
})();
