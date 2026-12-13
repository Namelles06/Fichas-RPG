/* Fichas de RPG: telas e lógica. Depende de systems.js e store.js. */
const $=s=>document.querySelector(s),app=$('#app');
const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ===== ESTADO ===== */
let me=null,nick='',canWrite=true,sheets=[],cur=null,timer,dirty=false,tt;
const toast=(m,ms=2600)=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),ms)};
async function flush(){if(!dirty||!me)return;dirty=false;try{await Store.save(me,{nick,sheets})}catch(e){dirty=true;toast('Não foi possível salvar. Verifique a conexão.')}}
function save(){dirty=true;clearTimeout(timer);timer=setTimeout(flush,600)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
window.addEventListener('pagehide',flush);

/* ===== LOGIN ===== */
const viewMsg=(t,d='')=>{app.innerHTML=`<div class="card" style="margin-top:8vh"><h1>Fichas de RPG</h1><p>${t}</p><p class="mut">${d}</p></div>`};
const STRONG=p=>p.length>=6&&/[a-z]/.test(p)&&/[A-Z]/.test(p)&&/[0-9]/.test(p)&&/[^A-Za-z0-9]/.test(p);
const tr=m=>/Invalid login/i.test(m)?'E-mail ou senha incorretos.':/not confirmed/i.test(m)?'Confirme seu e-mail pelo link que enviamos antes de entrar.':/already registered/i.test(m)?'Já existe uma conta com esse e-mail.':/rate limit/i.test(m)?'Muitos e-mails enviados. Aguarde um pouco e tente de novo.':/offline|fetch/i.test(m)?'Sem conexão com o servidor.':m;
function viewAuth(mode='in',msg='',ok=''){
 me=null;cur=null;const up=mode=='up';
 app.innerHTML=`<div class="card" style="margin-top:8vh"><h1>Fichas de RPG</h1><p class="mut">Entre para ver, editar e evoluir seus personagens.</p>
 <div class="tabs"><button data-m="in" class="${up?'':'on'}">Entrar</button><button data-m="up" class="${up?'on':''}">Criar conta</button></div>
 <label>E-mail</label><input id="u" type="email" autocomplete="email" inputmode="email">
 ${up?'<label>Apelido</label><input id="nk" autocomplete="nickname" maxlength="30">':''}
 <label>Senha</label><input id="p" type="password" autocomplete="${up?'new-password':'current-password'}">
 ${up?'<label>Confirmar senha</label><input id="p2" type="password" autocomplete="new-password"><p class="mut">A senha precisa ter 6 ou mais caracteres, com uma letra maiúscula, uma minúscula, um número e um caractere especial (como ! @ # $ %).</p>':''}
 <p class="err" id="er">${esc(msg)}</p><p class="ok">${esc(ok)}</p>
 <button class="pri" id="go" style="width:100%">${up?'Criar conta':'Entrar'}</button>
 <p class="mut" style="margin-top:12px">${Store.mode=='nuvem'?'Suas fichas ficam salvas na nuvem e acompanham você em qualquer aparelho.':'Modo local: as contas e fichas ficam salvas só neste navegador.'}</p></div>`;
 app.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>viewAuth(b.dataset.m));
 $('#go').onclick=async()=>{
  const e=$('#u').value.trim().toLowerCase(),p=$('#p').value,go=$('#go'),err=m=>{$('#er').textContent=m;go.disabled=false};
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e))return err('Informe um e-mail válido.');
  if(!p)return err('Informe a senha.');
  go.disabled=true;
  try{
   if(up){
    const nk=$('#nk').value.trim();
    if(!nk)return err('Informe um apelido.');
    if(!STRONG(p))return err('A senha precisa ter 6 ou mais caracteres, com uma letra maiúscula, uma minúscula, um número e um caractere especial.');
    if(p!==$('#p2').value)return err('As senhas não coincidem.');
    const r=await Store.signUp(e,p,nk);
    if(r.needsConfirm)return viewAuth('in','','Enviamos um link de confirmação para o seu e-mail. Abra o link e depois entre aqui.');
   }else await Store.signIn(e,p);
   me=await Store.user();await enter();
  }catch(x){err(tr(String(x&&x.message||x)))}
 };
}
async function enter(){
 viewMsg('Carregando suas fichas…');
 try{const d=await Store.load(me);sheets=Array.isArray(d.sheets)?d.sheets:[];nick=d.nick||me.nick||''}
 catch(e){return viewMsg('Não foi possível carregar suas fichas.','Verifique a conexão e recarregue a página.')}
 sheets.forEach(x=>{if(!SYS[x.system]){x.system='dnd5e';x.cls=Object.keys(SYS.dnd5e.classes)[0]}});
 if(!nick)viewNick();else viewList();
}
async function start(){
 viewMsg('Carregando…');
 try{me=await Store.user()}catch(e){me=null}
 if(me)enter();else viewAuth('in');
}
function viewNick(){
 app.innerHTML=`<div class="card" style="margin-top:8vh"><h1>Como devemos te chamar?</h1><p class="mut">O apelido aparece no topo das suas fichas.</p><label>Apelido</label><input id="nk" maxlength="30" value="${esc(nick)}"><p class="err" id="er"></p><button class="pri" id="go" style="width:100%">Continuar</button></div>`;
 $('#go').onclick=()=>{const v=$('#nk').value.trim();if(!v){$('#er').textContent='Informe um apelido.';return}nick=v;save();viewList()};
}

/* ===== LISTA ===== */
function viewList(){
 cur=null;
 app.innerHTML=`<div class="top"><h1>Fichas de ${esc(nick||'visitante')}</h1><span style="display:flex;gap:6px"><button id="apel">Apelido</button><button id="out">Sair</button></span></div>
 ${canWrite?'':'<p class="err">Seu acesso é só de leitura. Peça ao dono do app acesso de Contribuidor para salvar fichas.</p>'}
 <button class="pri" id="new" style="width:100%;margin-bottom:12px">Nova ficha</button>
 ${sheets.length?sheets.map(s=>{const c=calc(s);const S=SYS[s.system];return`<div class="card"><div class="item" data-id="${s.id}"><div><b>${esc(s.name||'Sem nome')}</b><div class="mut">${S.name} · ${esc(s.cls)} · ${esc(s.race||'sem origem')}</div></div><div class="lv" title="Nível">${c.sh??c.L}</div></div>${S.hideXP?'':`<div class="chips" style="margin:10px 0 0">${(S.xpq||[10,50,100]).map(q=>`<button type="button" data-sid="${s.id}" data-xq="${q}">+${q} ${S.xpu||'XP'}</button>`).join('')}</div>`}</div>`}).join(''):'<p class="mut">Você ainda não tem fichas. Crie a primeira.</p>'}`;
 $('#apel').onclick=viewNick;
 $('#out').onclick=async()=>{await flush();await Store.signOut();me=null;sheets=[];nick='';viewAuth('in')};
 $('#new').onclick=()=>{if(!canWrite)return toast('Seu acesso é só de leitura.');const k=Object.keys(SYS)[0],S=SYS[k];const s={id:Date.now().toString(36),name:'Novo personagem',race:'',system:k,cls:Object.keys(S.classes)[0],xp:S.xp0||0,attrs:Object.fromEntries(Object.keys(S.attrs).map(x=>[x,S.attrDefault])),pvm:10,pmm:10,items:'',notes:''};
  init(s);sheets.unshift(s);save();viewEdit(s.id)};
 app.querySelectorAll('.item').forEach(e=>e.onclick=()=>viewEdit(e.dataset.id));
}

/* ===== EDITOR ===== */
function viewEdit(id){
 const s=cur=sheets.find(x=>x.id==id),S=SYS[s.system],r=S.range||[-99,99,1];
 app.innerHTML=`<div class="top"><button id="back">Voltar</button><button class="del" id="rm">Excluir</button></div>
 <div class="card"><div class="row"><div><label>Nome</label><input data-f="name" value="${esc(s.name)}"></div><div><label id="rcl"></label><select id="race"></select><input data-f="race" id="racet" value="${esc(s.race)}" placeholder="Digite a raça" style="display:none"></div></div>
 <div class="row"><div><label>Sistema</label><select id="sys">${Object.entries(SYS).map(([k,v])=>`<option value="${k}" ${k==s.system?'selected':''}>${v.name}</option>`).join('')}</select></div>
 <div><label id="cll"></label><select id="cls"></select></div></div></div>
 <div class="card"><label id="bgl"></label><div class="chips" id="bgc"></div><textarea data-f="bgx" id="bgx">${esc(s.bgx)}</textarea></div>
 <div class="card" id="xpc"><div class="row" style="flex-wrap:nowrap"><div class="lv" id="lv" style="flex:none"></div><div><div id="xpt" class="mut"></div><div class="bar"><i id="xpb"></i></div></div></div>
 <div class="row" style="margin-top:10px"><div><label id="xpl"></label><input type="number" min="0" id="xp" value="${s.xp}"></div></div>
 <label id="addl" style="display:block"></label><div class="chips" id="xpq"></div>
 <div class="row" style="flex-wrap:nowrap;gap:6px"><input type="number" id="addxp" placeholder="Outro valor (negativo remove)" style="margin-bottom:0"><button class="pri" id="addb">Somar</button></div>
 <details style="margin-top:12px"><summary class="mut">XP necessário por nível</summary><div class="xt" id="xtab"></div></details></div>
 <h2>Atributos</h2><div class="attrs">${Object.keys(S.attrs).map(k=>`<div><label id="al_${k}"></label><input type="number" data-a="${k}" min="${r[0]}" max="${r[1]}" step="${r[2]}" value="${s.attrs[k]}"></div>`).join('')}</div>
 <h2>Resultados</h2><div class="card"><div class="row"><div><label><span id="lp"></span> atuais <span id="mpv"></span></label><input type="number" data-f="hp" value="${s.hp}"></div><div id="pmw"><label><span id="lm"></span> atuais <span id="mpm"></span></label><input type="number" data-f="pm" value="${s.pm}"></div><div id="snw"><label><span id="ls"></span> atual <span id="msn"></span></label><input type="number" data-f="sn" value="${s.sn||0}"></div></div>
 <div class="row" id="mm"><div><label>Pontos de nível colocados em PV (o resto vai para PD)</label><input type="number" min="0" data-f="pvm" value="${s.pvm||0}"></div></div><div class="grid" id="dv"></div></div>
 <h2>Anotações</h2><div class="card"><label>Inventário</label><textarea data-f="items">${esc(s.items)}</textarea><label>História e notas</label><textarea data-f="notes">${esc(s.notes)}</textarea></div>
 <p class="mut">Tudo é salvo automaticamente.</p>`;
 $('#back').onclick=()=>viewList();
 $('#rm').onclick=function(){if(this.dataset.c){sheets=sheets.filter(x=>x.id!=s.id);save();viewList()}else{this.dataset.c=1;this.textContent='Toque de novo para excluir'}};
 $('#addb').onclick=()=>{const v=parseInt($('#addxp').value)||0;if(v){if(!canWrite)return toast('Seu acesso é só de leitura.');const r=addXP(s,v);toastXP(s,v,r);$('#xp').value=s.xp;$('#addxp').value='';sync(false)}};
 $('#sys').onchange=e=>changeSystem(e.target.value);
 $('#cls').onchange=e=>{s.cls=e.target.value;sync(true)};
 $('#race').onchange=e=>{const v=e.target.value;if(v=='__c'){s.rcust=true;s.race=''}else{s.rcust=false;s.race=v}$('#racet').value=s.race;save();sync(false);if(v=='__c')$('#racet').focus()};
 sync(false,true);
}
function levelCheck(s){const c=calc(s),pm=c.pm||0,sn=c.sn||0;let up=false;
 if(c.L>s.lv){s.hp=Math.min(c.pv,s.hp+Math.max(0,c.pv-s.mpv));s.pm=Math.min(pm,(s.pm||0)+Math.max(0,pm-s.mpm));s.sn=Math.min(sn,(s.sn||0)+Math.max(0,sn-(s.msn||0)));up=true}
 s.lv=c.L;s.mpv=c.pv;s.mpm=pm;s.msn=sn;s.hp=Math.min(s.hp,c.pv);s.pm=Math.min(s.pm||0,pm);s.sn=Math.min(s.sn||0,sn);return{c,up}}
function addXP(s,v){const S=SYS[s.system],from=calc(s).tag;s.xp=Math.max(0,s.xp+v);if(S.xpmax)s.xp=Math.min(S.xpmax,s.xp);const r=levelCheck(s);r.from=from;save();return r}
function toastXP(s,v,r){const u=SYS[s.system].xpu||'XP',n=s.name||'Personagem';
 if(r.up)toast(r.from==r.c.tag?`🎉 ${n} ganhou um avanço (${r.c.sh} no total)!`:`🎉 ${n} subiu de nível: ${r.from} → ${r.c.tag}!`,4200);else toast(`${v>0?'+':''}${v} ${u} para ${n}`)}
function init(s){const S=SYS[s.system],c=calc(s);if(s.system=='runarcana')s.rv=2;s.msn=s.sn=c.sn||0;s.hp=S.hp0?S.hp0():c.pv;s.mpv=c.pv;s.mpm=c.pm||0;s.pm=S.pm0?S.pm0(s):s.mpm;s.lv=c.L}
function changeSystem(k){
 const s=cur,F=SYS[s.system],to=SYS[k];
 if(F.scale&&to.scale){if(F.scale!=to.scale)Object.keys(s.attrs).forEach(x=>s.attrs[x]=F.scale=='score'?Math.floor((s.attrs[x]-10)/2):10+2*s.attrs[x])}
 else s.attrs=Object.fromEntries(Object.keys(to.attrs).map(x=>[x,to.attrDefault]));
 if(F.prog||to.prog)s.xp=to.xp0||0;
 if(to.races&&F.races&&F.races.includes(s.race)&&!to.races.includes(s.race))s.race='';
 s.bg=(s.bg||[]).filter(x=>to.bgs&&to.bgs.includes(x));
 s.system=k;s.cls=Object.keys(to.classes)[0];init(s);save();viewEdit(s.id);
 toast('Sistema alterado para '+to.name+'. A ficha foi recalculada.');
}
/* recalcula tudo; aplica evolução automática quando o nível sobe */
function sync(fromXP,first){
 const s=cur,S=SYS[s.system],c=calc(s),pm=c.pm||0,sn=c.sn||0;
 if(!first){
  if(c.L>s.lv){s.hp=Math.min(c.pv,s.hp+Math.max(0,c.pv-s.mpv));s.pm=Math.min(pm,s.pm+Math.max(0,pm-s.mpm));s.sn=Math.min(sn,(s.sn||0)+Math.max(0,sn-(s.msn||0)));toast(`${s.name||'O personagem'} evoluiu: ${c.tag}!`)}
  s.lv=c.L;s.mpv=c.pv;s.mpm=pm;s.hp=Math.min(s.hp,c.pv);s.pm=Math.min(s.pm,pm);s.msn=sn;s.sn=Math.min(s.sn||0,sn);save();
  document.querySelector('[data-f=hp]').value=s.hp;document.querySelector('[data-f=pm]').value=s.pm;document.querySelector('[data-f=sn]').value=s.sn||0;
 }
 $('#cls').innerHTML=Object.keys(S.classes).map(k=>`<option ${k==s.cls?'selected':''}>${k}</option>`).join('');
 $('#cll').textContent=S.cl;
 {const R=S.races,sel=$('#race'),ti=$('#racet');$('#rcl').textContent=S.rl||'Raça';
  if(R){const cu=s.rcust||(s.race&&!R.includes(s.race));
   sel.innerHTML='<option value="">Escolha…</option>'+R.map(r=>`<option ${r==s.race?'selected':''}>${r}</option>`).join('')+`<option value="__c" ${cu?'selected':''}>Outra…</option>`;
   sel.style.display='';ti.style.display=cu?'':'none'}
  else{sel.style.display='none';ti.style.display=''}}
 {const B=S.bgs,n=S.bgMax||1,bg=s.bg||[];
  $('#bgl').textContent=B?(S.bgl||'Antecedente')+(n>1?` (até ${n})`:''):'Antecedentes (um por linha)';
  $('#bgc').innerHTML=B?B.map(b=>`<button type="button" data-bg="${esc(b)}" class="${bg.includes(b)?'on':''}">${esc(b)}</button>`).join(''):'';
  $('#bgx').placeholder=B?'Outro (opcional)':'Escreva os antecedentes do personagem';}
 $('#xpl').textContent=S.xpl||'XP total';$('#addl').textContent=S.addl||'Ganhar XP';
 $('#xpq').innerHTML=(S.xpq||[10,50,100]).map(q=>`<button type="button" data-xq="${q}">+${q} ${S.xpu||'XP'}</button>`).join('');
 $('#xtab').innerHTML=S.xp&&!S.prog?Array.from({length:S.max-1},(_,i)=>`<span>Nv ${i+2}: ${S.xp(i+2).toLocaleString('pt-BR')} XP</span>`).join(''):esc(S.xpinfo||'');
 Object.keys(S.attrs).forEach(k=>$('#al_'+k).textContent=S.attrs[k]);
 $('#xpc').style.display=S.hideXP?'none':'';
 $('#lv').textContent=c.tag;$('#xpt').textContent=c.sub||'';$('#xpb').style.width=(c.pct||0)+'%';
 $('#lp').textContent=c.lp||'PV';$('#lm').textContent=c.lm||'PM';
 $('#mpv').textContent='/ '+c.pv;$('#mpm').textContent='/ '+pm;
 $('#pmw').style.display=c.pm!=null?'':'none';$('#snw').style.display=c.sn!=null?'':'none';$('#ls').textContent=c.ls||'Sanidade';$('#msn').textContent='/ '+sn;$('#mm').style.display=S.manual?'':'none';
 const cells=[[(c.lp||'PV')+' máx.',c.pv]];if(c.pm!=null)cells.push([(c.lm||'PM')+' máx.',c.pm]);if(c.sn!=null)cells.push([(c.ls||'Sanidade')+' máx.',c.sn]);
 cells.push(...c.rows);
 if(S.showMod)Object.keys(S.attrs).forEach(k=>cells.push([S.attrs[k],sg(S.mod(s.attrs[k]))]));
 $('#dv').innerHTML=cells.map(([l,v])=>`<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('');
}
app.oninput=e=>{const t=e.target,s=cur;if(!s)return;
 if(t.dataset.f){s[t.dataset.f]=t.type=='number'?(+t.value||0):t.value;save();if(t.dataset.f=='pvm'||t.dataset.f=='pmm')sync(false)}
 else if(t.dataset.a){s.attrs[t.dataset.a]=+t.value||0;sync(false)}};
app.onclick=e=>{const q=e.target.closest('[data-xq]');
 if(q){if(!canWrite)return toast('Seu acesso é só de leitura.');const t=sheets.find(x=>x.id==(q.dataset.sid||(cur&&cur.id)));if(!t)return;const v=+q.dataset.xq,r=addXP(t,v);toastXP(t,v,r);
  if(cur){$('#xp').value=t.xp;sync(false)}else viewList();return}
 const b=e.target.closest('[data-bg]');if(!b||!cur)return;const s=cur,n=SYS[s.system].bgMax||1,v=b.dataset.bg;s.bg=s.bg||[];
 if(s.bg.includes(v))s.bg=s.bg.filter(x=>x!=v);else if(n==1)s.bg=[v];else if(s.bg.length<n)s.bg.push(v);else return toast('Máximo de '+n+' antecedentes.');
 save();sync(false)};
app.onchange=e=>{if(cur&&e.target.id=='xp'){cur.xp=Math.max(0,parseInt(e.target.value)||0);e.target.value=cur.xp;sync(true)}};

/* ===== INÍCIO ===== */
start();
