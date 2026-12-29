
(function(){
const esc=escapeText, by=id=>document.getElementById(id), fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'), human=s=>Math.floor(s/60)+' хв'+(s%60?' '+s%60+' с':'');
function build(d,minutes,place,format){
 const slots=d.plans[minutes],p=d.places.find(x=>x.id===place),f=d.formats.find(x=>x.id===format);
 if(!slots||!p||!f)throw Error('Перевірте вибрані налаштування.');
 const sequence=[f.intro,...f.moves.slice(0,slots.length-2),f.outro];
 return sequence.map((x,i)=>({title:x.title,text:x.text.replaceAll('{walk}',p.walk),seconds:slots[i]}));
}
function validate(d){
 if(!Array.isArray(d?.durations)||!Array.isArray(d.places)||!Array.isArray(d.formats))throw Error('Перевірте content/movement.json.');
 for(const m of d.durations){const p=d.plans?.[m];if(!Number.isInteger(m)||!Array.isArray(p)||p.some(s=>!Number.isInteger(s)||s<=0)||p.reduce((a,b)=>a+b,0)!==m*60)throw Error('Тривалість етапів не збігається.');}
 for(const f of d.formats)for(const p of d.places)for(const m of d.durations){const r=build(d,m,p.id,f.id);if(r.length!==d.plans[m].length||r.some(s=>typeof s.title!=='string'||typeof s.text!=='string'||s.text.includes('{walk}'))||r.reduce((a,b)=>a+b.seconds,0)!==m*60)throw Error('Перевірте етапи маршруту.')}
}
window.initMovement=function(d){
 validate(d);
 const config=by('move-constructor'),container=by('move-route');let route=null,current=0,states=[],remaining=0,clock=null,deadline=0,meta=null;
 function radios(id,name,items){by(id).innerHTML=items.map((x,i)=>'<label><input type="radio" name="'+name+'" value="'+esc(x.value)+'" '+(!i?'checked':'')+'><span>'+esc(x.label)+'</span></label>').join('')}
 radios('move-duration','move-time',d.durations.map(m=>({value:m,label:m+' хв'})));radios('move-place','move-place',d.places.map(p=>({value:p.id,label:p.name})));radios('move-format','move-format',d.formats.map(f=>({value:f.id,label:f.name})));
 const selected=name=>config.querySelector('input[name="'+name+'"]:checked').value;
 function note(){const p=d.places.find(x=>x.id===selected('move-place'));by('move-place-note').textContent=p.note}
 function updateClock(){
 const v=container.querySelector('#move-clock-value');if(v)v.textContent=fmt(remaining);
 const bar=container.querySelector('.move-meter span');if(bar&&route?.[current])bar.style.width=(100*(route[current].seconds-remaining)/route[current].seconds)+'%';
 const b=container.querySelector('[data-move="start"]');if(b){b.textContent=clock!==null?'Пауза':remaining===0?'Час етапу минув':'Запустити відлік';b.disabled=remaining===0}
 }
 function tick(){remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));if(!remaining){clearInterval(clock);clock=null;const s=by('move-timer-status');if(s)s.textContent='Час за планом минув. Можна перейти далі, повторити етап або завершити маршрут.'}updateClock()}
 function pause(show=true){if(clock!==null){remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));clearInterval(clock);clock=null;if(show){const s=by('move-timer-status');if(s)s.textContent='Відлік призупинено.'}updateClock()}}
 function start(){if(remaining<=0)return;deadline=Date.now()+remaining*1000;clock=setInterval(tick,200);const s=by('move-timer-status');if(s)s.textContent='Відлік триває. За потреби натисни паузу або зупини рух.';updateClock()}
 function render(focus=false){
 if(!route)return;const c=route[current],done=states.filter(s=>s==='completed').length,skipped=states.filter(s=>s==='skipped').length;
 const list=route.map((r,i)=>'<li class="move-step '+(i===current?'current':states[i]||'')+'" '+(i===current?'aria-current="step"':'')+'><span class="move-step-circle">'+(i+1)+'</span><div class="move-step-text"><strong>'+esc(r.title)+'</strong><small>'+human(r.seconds)+(states[i]==='completed'?' · Позначено виконаним':states[i]==='skipped'?' · Пропущено':i===current?' · Поточний етап':'')+'</small><small>'+esc(r.text)+'</small></div></li>').join('');
 const clockCard=c?'<div class="move-clock-card"><span class="move-kicker">ЕТАП '+(current+1)+' З '+route.length+'</span><h3 tabindex="-1" id="move-current-title">'+esc(c.title)+'</h3><p>'+esc(c.text)+'</p><div class="move-clock" id="move-clock-value" role="timer" aria-live="off">'+fmt(remaining)+'</div><div class="move-meter" aria-hidden="true"><span style="width:'+100*(c.seconds-remaining)/c.seconds+'%"></span></div><p id="move-timer-status" role="status">Відлік необов’язковий. Рухайся і відпочивай у власному темпі.</p><div class="move-actions"><button type="button" class="move-btn primary" data-move="start">Запустити відлік</button><button type="button" class="move-btn" data-move="reset-step">Скинути час</button></div><div class="move-actions"><button type="button" class="move-btn" data-move="complete">Позначити виконаним →</button><button type="button" class="move-btn" data-move="skip">Пропустити</button></div><div class="move-actions"><button type="button" class="move-btn" data-move="finish">Завершити маршрут зараз</button></div><p style="font-size:.86rem">Альтернатива: обери доступний рух у зручному положенні або паузу. Не потрібно виконувати рух безперервно.</p></div>':'<div class="move-clock-card"><span class="move-kicker">ПІДСУМОК МАРШРУТУ</span><h3 id="move-current-title" tabindex="-1">Перерву завершено</h3><p>Позначено етапів: '+done+'. Пропущено: '+skipped+'. Можна завершувати в будь-який момент; це не оцінка фізичного стану.</p><p>Запланована тривалість: '+meta.minutes+' хв. Фактичний час руху не вимірювався.</p><div class="move-actions"><button type="button" class="move-btn primary" data-move="repeat">Повторити маршрут</button></div></div>';
 container.innerHTML='<div class="move-card move-reveal" id="move-plan"><div class="move-route-head"><h2 id="move-plan-title" tabindex="-1">Твій маршрут</h2><div class="move-badges"><span>'+meta.minutes+' хв за планом</span><span>'+esc(meta.place.name)+'</span><span>'+esc(meta.format.name)+'</span></div></div><p>Можеш скорочувати або пропускати будь-який етап. Час у плані сумарний, а не обов’язкова тривалість руху.</p><div class="move-grid"><ol class="move-step-list">'+list+'</ol>'+clockCard+'</div><div class="move-actions"><button type="button" class="move-btn" data-move="repeat">Почати цей маршрут знову</button><button type="button" class="move-btn" data-move="change">Змінити налаштування</button></div></div>';
 if(focus)by('move-current-title')?.focus({preventScroll:true});
 }
 function generate(){pause(false);const minutes=Number(selected('move-time')),place=d.places.find(p=>p.id===selected('move-place')),format=d.formats.find(f=>f.id===selected('move-format'));meta={minutes,place,format};route=build(d,minutes,place.id,format.id);current=0;states=[];remaining=route[0].seconds;render();by('move-plan-title').focus({preventScroll:true});by('move-plan').scrollIntoView({block:'start',behavior:'auto'})}
 function step(status){pause(false);states[current]=status;current++;remaining=route[current]?.seconds||0;render(true)}
 config.addEventListener('change',e=>{if(e.target.name==='move-place')note();if(route){pause();by('move-place-note').textContent=d.places.find(x=>x.id===selected('move-place')).note+' Натисни «Скласти маршрут», щоб застосувати нові налаштування.'}});
 by('move-build').addEventListener('click',generate);
 container.addEventListener('click',e=>{const b=e.target.closest('[data-move]');if(!b||!route)return;switch(b.dataset.move){case'start':clock!==null?pause():start();break;case'reset-step':pause(false);remaining=route[current].seconds;updateClock();by('move-timer-status').textContent='Час етапу скинуто.';break;case'complete':step('completed');break;case'skip':step('skipped');break;case'finish':pause(false);current=route.length;render(true);break;case'repeat':pause(false);current=0;states=[];remaining=route[0].seconds;render(true);break;case'change':pause(false);by('move-build').focus();config.scrollIntoView({block:'start',behavior:'auto'});break}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});window.addEventListener('hashchange',()=>{if(location.hash!=='#movement')pause()});const panel=by('tab-movement');new MutationObserver(()=>{if(!panel.classList.contains('active'))pause()}).observe(panel,{attributes:true,attributeFilter:['class']});note();
};
})();