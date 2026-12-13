/* Sistemas de RPG. Para adicionar um novo, crie outro objeto em SYS (veja o README). */
const sg=n=>(n>=0?'+':'')+n;
/* ===== SISTEMAS: para adicionar um novo, crie outro objeto em SYS ===== */
const A6={str:'Força',dex:'Destreza',con:'Constituição',int:'Inteligência',wis:'Sabedoria',cha:'Carisma'};
const XPD=[0,300,900,2700,6500,14000,23000,34000,48000,64000,85000,100000,120000,140000,165000,195000,225000,265000,305000,355000];
const SYS={};
SYS.dnd5e={name:'D&D 5e',cl:'Classe',max:20,attrs:A6,attrDefault:10,range:[1,30,1],scale:'score',showMod:true,
 classes:{'Bárbaro':12,'Bardo':8,'Bruxo':8,'Clérigo':8,'Druida':8,'Feiticeiro':6,'Guerreiro':10,'Ladino':8,'Mago':6,'Monge':8,'Paladino':10,'Patrulheiro':10},
 xp:n=>XPD[n-1],mod:v=>Math.floor((v-10)/2),
 calc(s,L){const hd=this.classes[s.cls]||8,m=k=>this.mod(s.attrs[k]);
  return{pv:Math.max(L,hd+(L-1)*(hd/2+1)+L*m('con')),pm:null,rows:[['Bônus de proficiência',sg(Math.ceil(L/4)+1)],['Classe de Armadura',10+m('dex')],['Iniciativa',sg(m('dex'))],['Dado de vida','d'+hd]]}}};
SYS.t20={name:'Tormenta20',cl:'Classe',max:20,attrs:A6,attrDefault:0,range:[-5,10,1],scale:'mod',
 classes:{'Arcanista':[8,2,6],'Bárbaro':[24,6,3],'Clérigo':[16,4,5],'Guerreiro':[20,5,3],'Ladino':[12,3,4]},
 xp:n=>1000*n*(n-1)/2,mod:v=>v,
 calc(s,L){const [b,p,pm]=this.classes[s.cls]||[8,2,6],a=s.attrs;
  return{pv:Math.max(1,b+a.con+(L-1)*(p+a.con)),pm:pm*L,rows:[['Defesa',10+a.dex+Math.floor(L/2)],['Bônus de treinamento',sg(Math.floor(L/2))],['PM por nível',pm]]}}};
/* Runarcana: dados da Wiki oficial (wiki.runarcana.org). Mana por nível = tabela de avanço (níveis 1 a 18). */
const RMC=[4,6,10,12,16,18,22,24,28,30,34,36,40,42,46,48,52,54],RMS=[0,0,4,6,8,9,10,13,14,15,16,17,20,21,22,23,24,25];
SYS.runarcana={...SYS.dnd5e,name:'Runarcana',
 classes:{'Acólito':8,'Arcano':6,'Atirador':8,'Bodisatva':10,'Bruto':12,'Caçador':10,'Combatente':10,'Mercurial':8,'Xamã':8},
 calc(s,L){const r=SYS.dnd5e.calc.call(this,s,L),m=a=>a[L-1]||'—';
  r.rows=[r.rows[0],r.rows[3],['Mana (classe conjuradora)',m(RMC)],['Mana (subclasse)',m(RMS)]];return r}};
/* Pathfinder 2e (Remaster): dados da Archives of Nethys. Atributos são os modificadores; PV = ancestralidade + nível × (classe + Con); 1.000 XP por nível. */
SYS.pf2e={name:'Pathfinder 2e (Remaster)',cl:'Classe',rl:'Ancestralidade',max:20,attrs:A6,attrDefault:0,range:[-5,10,1],scale:'mod',
 anc:{'Dwarf':10,'Elf':6,'Gnome':8,'Goblin':6,'Halfling':6,'Human':8,'Leshy':8,'Orc':10,'Catfolk':8,'Hobgoblin':8,'Kholo':8,'Kobold':6,'Lizardfolk':8,'Ratfolk':6,'Tengu':6,'Tripkee':6},
 classes:{'Alchemist':8,'Animist':8,'Barbarian':12,'Bard':8,'Champion':10,'Cleric':8,'Commander':8,'Druid':8,'Exemplar':10,'Fighter':10,'Guardian':12,'Gunslinger':8,'Inventor':8,'Investigator':8,'Kineticist':8,'Magus':8,'Monk':10,'Oracle':8,'Psychic':6,'Ranger':10,'Rogue':8,'Sorcerer':6,'Summoner':10,'Swashbuckler':10,'Thaumaturge':8,'Witch':6,'Wizard':6},
 xp:n=>1000*(n-1),mod:v=>v,
 calc(s,L){const c=this.classes[s.cls]||8,k=this.anc[s.race],a=k??8;
  return{pv:Math.max(1,a+L*(c+s.attrs.con)),pm:null,rows:[['Treinado',sg(L+2)],['Especialista',sg(L+4)],['Mestre',sg(L+6)],['Lendário',sg(L+8)],['PV da ancestralidade',k==null?'8 (padrão)':a],['PV por nível',c+s.attrs.con]]}}};
SYS.pf2e.races=Object.keys(SYS.pf2e.anc);
SYS.pf2e.bgs=['Acolyte','Acrobat','Animal Whisperer','Artisan','Artist','Bandit','Barkeep','Barrister','Bounty Hunter','Charlatan','Cook','Criminal','Cultist','Detective','Emissary','Entertainer','Farmhand','Field Medic','Fortune Teller','Gambler','Gladiator','Guard','Herbalist','Hermit','Hunter','Laborer','Martial Disciple','Merchant','Miner','Noble','Nomad','Prisoner','Raised by Belief','Sailor','Scholar','Scout','Street Urchin','Teacher','Tinker','Warrior'];
SYS.coc={name:'Call of Cthulhu 7e',cl:'Ocupação',hideXP:true,attrs:{str:'FOR',con:'CON',siz:'TAM',dex:'DES',app:'APA',int:'INT',pow:'POD',edu:'EDU'},attrDefault:50,range:[1,99,1],
 classes:{'Antiquário':0,'Artista':0,'Detetive':0,'Dilettante':0,'Jornalista':0,'Médico':0,'Policial':0,'Professor':0,'Outra':0},
 pm0:s=>s.attrs.pow,
 prog:()=>({L:1,tag:'Investigador',pct:0,sh:'—',sub:''}),
 calc(s){const a=s.attrs,t=a.str+a.siz,[d,b]=t<65?['-2',-2]:t<85?['-1',-1]:t<125?['0',0]:t<165?['+1d4',1]:t<205?['+1d6',2]:['+2d6 ou mais',3];
  const mv=a.dex<a.siz&&a.str<a.siz?7:a.dex>a.siz&&a.str>a.siz?9:8;
  return{pv:Math.floor((a.con+a.siz)/10),pm:99,lm:'Sanidade',rows:[['Sanidade inicial',a.pow],['Pontos de magia',Math.floor(a.pow/5)],['Esquiva',Math.floor(a.dex/2)],['Movimento',mv],['Bônus de dano',d],['Corpo',b]]}}};
SYS.op1={name:'Ordem Paranormal (livro oficial)',cl:'Classe',xp0:5,xpl:'NEX (%)',addl:'Somar NEX',attrs:{agi:'Agilidade',str:'Força',int:'Intelecto',pre:'Presença',vig:'Vigor'},attrDefault:1,range:[0,10,1],
 classes:{'Combatente':[20,4,2,2,12,3],'Especialista':[16,3,3,3,16,4],'Ocultista':[12,2,4,4,20,5]},
 prog(s){const n=s.xp>=99?20:Math.min(19,Math.max(1,Math.floor(s.xp/5))),nex=n==20?99:n*5;return{L:n,tag:'NEX '+nex+'%',pct:nex,sh:nex+'%',sub:'Nível de exposição de 5% a 99%. Os atributos sobem em NEX 20%, 50%, 80% e 95%.'}},
 calc(s,L){const [a,b,c,d,e,f]=this.classes[s.cls]||[12,2,4,4,20,5],t=s.attrs,k=L-1;
  return{pv:a+t.vig+k*(b+t.vig),pm:c+t.pre+k*(d+t.pre),sn:e+k*f,lm:'PE',rows:[['Limite de PE por turno',L],['Defesa (sem equipamento)',10+t.agi]]}}};
SYS.gurps={name:'GURPS',cl:'Modelo',xpl:'Pontos totais',addl:'Ganhar pontos',attrs:{st:'ST (Força)',dx:'DX (Destreza)',iq:'IQ (Inteligência)',ht:'HT (Vitalidade)'},attrDefault:10,range:[1,30,1],
 classes:{'Livre':0},
 spent:s=>(s.attrs.st-10)*10+(s.attrs.dx-10)*20+(s.attrs.iq-10)*20+(s.attrs.ht-10)*10,
 prog(s){const sp=this.spent(s);return{L:1,tag:s.xp+' pts',pct:s.xp?Math.min(100,Math.max(0,sp/s.xp*100)):0,sh:s.xp,sub:`${sp} de ${s.xp} pontos gastos em atributos · ${s.xp-sp} livres`}},
 calc(s){const a=s.attrs,bs=(a.ht+a.dx)/4;
  return{pv:a.st,pm:a.ht,lm:'PF',rows:[['Vontade',a.iq],['Percepção',a.iq],['Velocidade básica',bs],['Deslocamento básico',Math.floor(bs)],['Carga básica',Math.round(a.st*a.st/5)+' lb']]}}};
const SWR=['Novato','Experiente','Veterano','Heroico','Lendário'];
SYS.sw={name:'Savage Worlds',cl:'Antecedente arcano',attrs:{agi:'Agilidade',sma:'Astúcia',spi:'Espírito',str:'Força',vig:'Vigor'},attrDefault:4,range:[4,12,2],
 classes:{'Nenhum':0,'Magia':0,'Milagres':0,'Poderes psíquicos':0,'Super poderes':0,'Ciência maluca':0},
 prog(s){const a=Math.floor(s.xp/5),r=s.xp%5;return{L:1+a,tag:SWR[Math.min(4,Math.floor(a/4))],pct:r*20,sh:a,sub:`${s.xp} XP · ${a} avanços · faltam ${5-r} XP para o próximo`}},
 calc(s){return{pv:3,pm:null,lp:'Ferimentos',rows:[['Avanços',Math.floor(s.xp/5)],['Passo',6],['Resistência',2+Math.floor(s.attrs.vig/2)]]}}};
SYS.deadlands={...SYS.sw,name:'Deadlands (Savage Worlds)',classes:{'Nenhum':0,'Abençoado':0,'Trapaceiro (Huckster)':0,'Cientista louco':0,'Xamã':0}};
SYS.avatar={name:'Avatar Legends',cl:'Playbook',hp0:()=>0,xpl:'Marcas de crescimento',addl:'Marcar crescimento',attrs:{cri:'Criatividade',foc:'Foco',har:'Harmonia',pai:'Paixão'},attrDefault:0,range:[-1,3,1],
 classes:{'The Adamant':0,'The Bold':0,'The Guardian':0,'The Hammer':0,'The Icon':0,'The Idealist':0,'The Pillar':0,'The Prodigy':0,'The Rogue':0,'The Foundling':0},
 prog(s){const a=Math.floor(s.xp/3),r=s.xp%3;return{L:1+a,tag:'Avanço '+a,pct:r*33.4,sh:a,sub:`${s.xp} marcas · faltam ${3-r} para o próximo avanço`}},
 calc(s){return{pv:5,pm:null,lp:'Fadiga',rows:[['Avanços',Math.floor(s.xp/3)],['Condições possíveis',5]]}}};
SYS.dnd5e.races=['Anão','Draconato','Elfo','Gnomo','Halfling','Humano','Meio-elfo','Meio-orc','Tiefling'];
SYS.t20.races=['Humano','Anão','Dahllan','Elfo','Goblin','Lefou','Minotauro','Qareen','Golem','Hynne','Kliren','Medusa','Osteon','Sereia/Tritão','Sílfide','Suraggel (Aggelus)','Suraggel (Sulfure)','Trog'];
SYS.runarcana.races=['Humano','Antroplantae','Chireanos','Construto','Meio-Dragão','Minotauro','Troll','Vastaya','Yordle','Runinata'];SYS.runarcana.rl='Origem';
SYS.sw.races=['Androide','Aquariano','Avion','Anão','Elfo','Meio-elfo','Meio-gente','Humano','Rakashano','Sauriano'];
SYS.deadlands.races=['Humano'];
SYS.avatar.races=['Nômade do Ar','Tribo da Água','Reino da Terra','Nação do Fogo','Sem dobra'];SYS.avatar.rl='Nação';
SYS.coc.rl='Origem';SYS.op1.rl='Nacionalidade';SYS.gurps.rl='Raça / origem';
/* Antecedentes: bgs = lista de escolha; bgMax = quantos podem ser marcados (padrão 1). Sem bgs, vira campo de texto livre. */
SYS.dnd5e.bgs=['Acólito','Artesão de guilda','Artista','Charlatão','Criminoso','Eremita','Forasteiro','Herói do povo','Marinheiro','Nobre','Órfão','Sábio','Soldado'];
SYS.t20.bgl='Origem';SYS.t20.bgs=['Acólito','Amigo dos Animais','Amnésico','Aristocrata','Artesão','Artista','Assistente de Laboratório','Batedor','Capanga','Charlatão','Circense','Criminoso','Curandeiro','Eremita','Escravo','Estudioso','Fazendeiro','Forasteiro','Gladiador','Guarda','Herdeiro','Herói Camponês','Marujo','Mateiro','Membro de Guilda','Mercador','Minerador','Nômade','Pivete','Refugiado','Seguidor','Selvagem','Soldado','Taverneiro','Trabalhador'];
SYS.runarcana.bgl='Passado';SYS.runarcana.bgs=['Andarilho','Apostador','Aristocrata','Artesão','Artista','Charlatão','Criação','Criminoso','Desconhecido','Estudioso','Exilado','Forasteiro','Gladiador','Herói Local','Inventor','Investigador','Marujo','Mercenário','Órfão','Pirata','Religioso','Soldado'];
SYS.op1.bgl='Origem';SYS.op1.bgs=['Acadêmico','Agente de Saúde','Amnésico','Artista','Atleta','Chef','Criminoso','Cultista Arrependido','Desgarrado','Engenheiro','Executivo','Investigador','Lutador','Magnata','Mercenário','Militar','Operário','Policial','Religioso','Servidor Público','Teórico da Conspiração','T.I.','Trabalhador Rural','Trambiqueiro','Universitário','Vítima',
 'Amigo dos Animais','Astronauta','Chef do Outro Lado','Colegial','Cosplayer','Diplomata','Experimento','Explorador','Fanático por Criaturas','Fotógrafo','Inventor Paranormal','Jovem Místico','Legista do Turno da Noite','Mateiro','Mergulhador','Motorista','Nerd Entusiasta','Profetizado','Psicólogo','Repórter Investigativo'];
SYS.avatar.bgs=['Military (Militar)','Monastic (Monástico)','Outlaw (Fora da lei)','Privileged (Privilegiado)','Urban (Urbano)','Wilderness (Região selvagem)'];SYS.avatar.bgMax=2;
/* XP rápido: xpq = botões de soma; xpu = unidade; xpmax = teto; xpinfo = explicação para sistemas sem tabela de níveis */
SYS.dnd5e.xpq=[50,100,250,500,1000];SYS.t20.xpq=[100,250,500,1000];SYS.runarcana.xpq=[50,100,250,500,1000];SYS.pf2e.xpq=[100,250,500,1000];
SYS.sw.xpq=SYS.deadlands.xpq=[1,2,3,5];SYS.gurps.xpq=[1,2,3,5];SYS.gurps.xpu='pts';SYS.avatar.xpq=[1,2,3];SYS.avatar.xpu='marcas';
SYS.op1.xpq=[5,10];SYS.op1.xpu='% NEX';SYS.op1.xpmax=99;
SYS.sw.xpinfo=SYS.deadlands.xpinfo='5 XP = 1 avanço. A cada 4 avanços muda o posto: Novato (0 a 3), Experiente (4 a 7), Veterano (8 a 11), Heroico (12 a 15) e Lendário (16 ou mais).';
SYS.avatar.xpinfo='3 marcas de crescimento = 1 avanço.';
SYS.op1.xpinfo='O NEX vai de 5% a 99%, em passos de 5%. Cada passo recalcula PV, PE e Sanidade.';
SYS.gurps.xpinfo='Pontos totais menos os gastos em atributos = pontos livres para vantagens e perícias.';
const prog=s=>{const S=SYS[s.system];if(S.prog)return S.prog(s);let n=1;for(let i=1;i<=S.max;i++)if(s.xp>=S.xp(i))n=i;const lo=S.xp(n),hi=n<S.max?S.xp(n+1):null;
 return{L:n,tag:'Nv '+n,pct:hi?(s.xp-lo)/(hi-lo)*100:100,sub:hi?`${s.xp} / ${hi} XP para o nível ${n+1}`:`${s.xp} XP · nível máximo`}};
const calc=s=>{const p=prog(s);return{...p,...SYS[s.system].calc(s,p.L)}};
