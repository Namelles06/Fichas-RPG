/* Login e armazenamento.
   - Sem configuração: modo LOCAL (localStorage), contas e fichas só neste navegador.
   - Com Supabase configurado: modo NUVEM, login por e-mail com link de confirmação e fichas na nuvem. */
const CFG=window.RPG_CONFIG||{};
const cloudCfg=!!(CFG.SUPABASE_URL&&CFG.SUPABASE_ANON_KEY);
const sb=cloudCfg&&window.supabase?window.supabase.createClient(CFG.SUPABASE_URL,CFG.SUPABASE_ANON_KEY):null;
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const hashPw=async(p,salt)=>{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+p));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')};
const lsUsers=()=>{try{return JSON.parse(ls.get('rpg_users')||'{}')}catch(e){return{}}};
const needSb=()=>{if(!sb)throw new Error('offline')};

const Store={
 mode:cloudCfg?'nuvem':'local',
 async user(){
  if(cloudCfg){needSb();const{data}=await sb.auth.getSession();const u=data.session&&data.session.user;
   return u?{id:u.id,email:u.email,nick:(u.user_metadata||{}).nick||''}:null}
  const e=ls.get('rpg_sess'),U=lsUsers();
  return e&&U[e]?{id:e,email:e,nick:U[e].nick||''}:null},
 async signUp(email,pass,nick){
  if(cloudCfg){needSb();
   const{data,error}=await sb.auth.signUp({email,password:pass,options:{data:{nick},emailRedirectTo:CFG.SITE_URL||location.origin+location.pathname}});
   if(error)throw error;return{needsConfirm:!data.session}}
  const U=lsUsers();if(U[email])throw new Error('already registered');
  const salt=crypto.randomUUID();U[email]={salt,h:await hashPw(pass,salt),nick};
  ls.set('rpg_users',JSON.stringify(U));ls.set('rpg_sess',email);return{needsConfirm:false}},
 async signIn(email,pass){
  if(cloudCfg){needSb();const{error}=await sb.auth.signInWithPassword({email,password:pass});if(error)throw error;return}
  const u=lsUsers()[email];if(!u||u.h!==await hashPw(pass,u.salt))throw new Error('Invalid login credentials');
  ls.set('rpg_sess',email)},
 async signOut(){if(cloudCfg&&sb)await sb.auth.signOut();else ls.del('rpg_sess')},
 async load(u){
  if(cloudCfg){const{data,error}=await sb.from('profiles').select('nick,sheets').eq('id',u.id).maybeSingle();
   if(error)throw error;return data||{nick:u.nick,sheets:[]}}
  try{return JSON.parse(ls.get('rpg_data_'+u.id)||'{}')}catch(e){return{}}},
 async save(u,d){
  if(cloudCfg){const{error}=await sb.from('profiles').upsert({id:u.id,nick:d.nick,sheets:d.sheets,updated_at:new Date().toISOString()});if(error)throw error;return}
  ls.set('rpg_data_'+u.id,JSON.stringify(d))}
};
