'use strict';
// Dados de exemplo do protótipo. Futuramente poderão vir de uma API.
const activities = [
 {id:'geografia',title:'Trabalho de Geografia',subject:'Geografia',teacher:'Carlos Mendes',type:'Trabalho',points:100,date:'11/09/2026',urgent:true,description:'Relatório sobre mudanças climáticas – mínimo de 2 páginas, com fontes e conclusão.',criteria:['Argumentação e conteúdo — 40 pts','Fontes e referências — 25 pts','Organização — 20 pts','Ortografia — 15 pts'],weight:'20% da média'},
 {id:'quimica',title:'Lista de Exercícios – Química',subject:'Química',teacher:'Helena Costa',type:'Lista',points:60,date:'13/09/2026'},
 {id:'redacao',title:'Redação – ENEM Tema Livre',subject:'Português',teacher:'Ana Carvalho',type:'Redação',points:100,grade:86,done:true},
 {id:'biologia',title:'Projeto de Biologia',subject:'Biologia',teacher:'Rafael Lima',type:'Projeto',points:120,date:'19/09/2026'},
 {id:'fisica',title:'Exercícios de Física',subject:'Física',teacher:'Marina Ribeiro',type:'Exercícios',points:50,date:'22/09/2026'}
];
const storageKey='educa-demo-concluidas-v1';
let completed=[];
try { const saved=JSON.parse(localStorage.getItem(storageKey)||'[]'); if(Array.isArray(saved)) completed=saved.filter(id=>activities.some(a=>a.id===id&&!a.done)); } catch { /* A tela funciona mesmo sem armazenamento disponível. */ }
let filter='todas';
function isDone(a){return a.done||completed.includes(a.id);}
function renderActivities(){
 const list=document.querySelector('#activity-list'); if(!list)return;
 const openIds=[...list.querySelectorAll('details[open]')].map(d=>d.dataset.id);
 const initial=!list.dataset.ready;
 list.innerHTML=activities.filter(a=>filter==='todas'||(filter==='concluidas'?isDone(a):!isDone(a))).map(a=>`<details class="task ${a.urgent&&!isDone(a)?'urgent':''}" data-id="${a.id}" ${openIds.includes(a.id)||(initial&&a.urgent)?'open':''}>
 <summary><span class="symbol ${isDone(a)?'green':''}" aria-hidden="true">${isDone(a)?'✓':'▤'}</span><span class="task-name"><strong>${a.title}</strong>${a.urgent&&!isDone(a)?'<span class="badge">Urgente</span>':''}<small>${a.subject} · Prof. ${a.teacher} · ${a.type}</small></span><span class="score ${a.done?'corrected':''}"><strong>${a.done?a.grade+'/'+a.points:a.points+' pts'}</strong><small>${a.done?'Corrigida':isDone(a)?'Concluída neste navegador':'Entrega '+a.date}</small></span></summary>
 <div class="task-body"><p>${a.description|| (a.done?'Atividade corrigida. Nota demonstrativa: 86 de 100 pontos.':'As instruções detalhadas desta atividade ainda não foram disponibilizadas no protótipo.')}</p><div class="task-grid"><div><p class="criteria-heading">Critérios de avaliação</p><ul class="criteria">${(a.criteria||['Critérios não informados']).map(c=>`<li>${a.criteria?'✓ ':''}${c}</li>`).join('')}</ul></div><div class="submission"><div class="value-row"><span>Valor</span><strong>${a.points} pontos</strong></div><div class="value-row"><span>Peso</span><strong>${a.weight||'Não informado'}</strong></div>${!a.done?`<form data-submit="${a.id}"><label class="file-label" for="arquivo-${a.id}">Arquivo da atividade (simulação)</label><input id="arquivo-${a.id}" type="file" required><button class="primary" type="submit">Simular envio de atividade</button><p role="status" class="upload-status"></p></form>`:'<p>Correção concluída.</p>'}</div></div>${!a.done?`<button type="button" class="text-button" data-complete="${a.id}">${isDone(a)?'Marcar como pendente':'Marcar como concluída'}</button>`:''}</div></details>`).join('')||'<p>Nenhuma atividade neste filtro.</p>';
 list.dataset.ready='true';
 const count=activities.filter(isDone).length;
 document.querySelector('#pendentes').textContent=activities.length-count;
 document.querySelector('#concluidas').textContent=count;
}
document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{
 filter=button.dataset.filter;
 document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 renderActivities();
 document.querySelector('#feedback').textContent=`${document.querySelectorAll('#activity-list details').length} atividades exibidas.`;
}));
document.querySelector('#activity-list')?.addEventListener('click',event=>{
 const button=event.target.closest('[data-complete]');if(!button)return;
 const id=button.dataset.complete;
 completed=completed.includes(id)?completed.filter(x=>x!==id):[...completed,id];
 let persisted=true;try{localStorage.setItem(storageKey,JSON.stringify(completed));}catch{persisted=false;}
 renderActivities();
 (document.querySelector(`[data-complete="${id}"]`)||document.querySelector('[data-filter][aria-pressed="true"]')).focus();
 document.querySelector('#feedback').textContent=persisted?'Marcação atualizada neste navegador. Isso não envia arquivos nem altera notas.':'Marcação atualizada apenas nesta sessão; armazenamento indisponível.';
});
document.querySelector('#activity-list')?.addEventListener('submit',event=>{
 event.preventDefault();
 const form=event.target;const file=form.querySelector('input').files[0];if(!file)return;
 form.querySelector('.upload-status').textContent=`Arquivo selecionado: ${file.name}. Simulação concluída; nenhum arquivo foi enviado à escola.`;
});
renderActivities();
const subjects={mat:['Matemática','Sala 12','Prof. Andrade'],fis:['Física','Lab 02','Profa. Ribeiro'],por:['Português','Sala 08','Profa. Carvalho'],his:['História','Sala 15','Prof. Mendes'],ing:['Inglês','Sala 04','Profa. Lima'],qui:['Química','Lab 01','Profa. Costa'],bio:['Biologia','Sala 10','Prof. Lima'],geo:['Geografia','Sala 06','Prof. Mendes']};
const week=[['por','mat','geo','qui','bio'],['mat','fis','por','his','ing'],['bio','qui','mat','geo','por'],['his','por','fis','ing','mat'],['geo','bio','qui','por','ing']];
const days=['Segunda-feira','Terça-feira','Quarta-feira','Quinta-feira','Sexta-feira'];
const times=[['07:30','08:20'],['08:20','09:10'],['09:30','10:20'],['10:20','11:10'],['11:10','12:00']];
function renderSchedule(day){
 const schedule=document.querySelector('#schedule');if(!schedule)return;
 document.querySelector('#schedule-label').textContent=days[day]+' · 5 aulas · 07:30–12:00';
 schedule.innerHTML=week[day].map((key,i)=>{
 const [name,room,teacher]=subjects[key];const current=day===1&&i===1;
 const item=`<li class="lesson ${current?'current':''}" style="--dot:${['#5040e9','#00a6c7','#8961fa','#eb9300','#00a87b'][i]}"><time>${times[i][0]}</time><div class="lesson-content"><div class="lesson-box"><h3>${name}${current?'<span class="status-tag">● AGORA (exemplo)</span>':day===1&&i===0?'<span class="status-tag">Concluída</span>':''}</h3><p>${times[i].join(' – ')} &nbsp; · &nbsp; ${room} &nbsp; · &nbsp; ${teacher}</p></div></div></li>`;
 return (i===2?'<li class="lesson break"><time>09:10</time><div class="lesson-content"><div class="lesson-box">Intervalo — 09:10 às 09:30</div></div></li>':'')+item;
 }).join('');
}
document.querySelectorAll('[data-day]').forEach(button=>button.addEventListener('click',()=>{
 document.querySelectorAll('[data-day]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 renderSchedule(Number(button.dataset.day));
}));
renderSchedule(1);
