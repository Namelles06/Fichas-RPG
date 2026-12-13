/* Configuração opcional da nuvem (Supabase).
   Deixe tudo vazio para usar o MODO LOCAL (contas e fichas ficam só no navegador de cada pessoa).
   Preencha para ativar o MODO NUVEM: login com e-mail de confirmação e fichas em qualquer aparelho.
   A chave "anon" é pública por natureza; a segurança vem das regras do arquivo supabase.sql. */
window.RPG_CONFIG={
  SUPABASE_URL:'',        // exemplo: 'https://abcdxyz.supabase.co'
  SUPABASE_ANON_KEY:'',   // exemplo: 'eyJhbGciOi...'
  SITE_URL:''             // endereço do seu site, exemplo: 'https://seuusuario.github.io/fichas-rpg/' (usado no link do e-mail)
};
