/* Maps the site's /api/* calls onto Supabase (free) so everything runs from GitHub Pages. */
(()=>{
const C=window.MAHFUZ||{},_f=window.fetch.bind(window),B=()=>String(C.url||'').replace(/\/$/,'');
const R=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{'content-type':'application/json'}});
async function sb(path,o={}){
 const h={apikey:C.key,'content-type':'application/json'};if(o.tok)h.authorization='Bearer '+o.tok;if(o.prefer)h.prefer=o.prefer;
 const r=await _f(B()+path,{method:o.method||'GET',headers:h,body:o.body!==undefined?JSON.stringify(o.body):undefined});
 const t=await r.text();let d=null;try{d=t?JSON.parse(t):null}catch{d=t}
 if(!r.ok)throw{status:r.status,d};return d}
const tokOf=o=>((o.headers&&(o.headers.authorization||o.headers.Authorization))||'').replace('Bearer ','').trim();
const cl=(s,n)=>String(s??'').replace(/[\u0000-\u001f<>]/g,' ').replace(/\s+/g,' ').trim().slice(0,n);
const SOC=['instagram','tiktok','facebook','telegram','whatsapp','support'],SET='/rest/v1/settings?id=eq.1&select=social,moderate';
window.fetch=async(u,o={})=>{
 if(typeof u!=='string'||!u.startsWith('/api/'))return _f(u,o);
 if(!C.url||!C.key)return R({error:'Backend not set up yet. Fill config.js.'},503);
 const p=u.slice(5).split('/'),m=(o.method||'GET').toUpperCase(),b=o.body?JSON.parse(o.body):{},tok=tokOf(o);
 try{
  if(p[0]==='settings'){const s=(await sb(SET))[0]||{};return R({social:s.social||{}})}
  if(p[0]==='view'){await sb('/rest/v1/rpc/inc_views',{method:'POST',body:{}});return R({ok:1})}
  if(p[0]==='comments'&&m==='GET'){
   const a=await sb('/rest/v1/comments?status=eq.approved&order=created_at.desc&select=id,name,rating,msg,reply,created_at'),n=a.length;
   return R({items:a.map(c=>({...c,date:c.created_at})),count:n,avg:n?+(a.reduce((s,x)=>s+x.rating,0)/n).toFixed(1):0})}
  if(p[0]==='comments'&&m==='POST'){
   if(b.website)return R({ok:1,status:'approved'});
   let lt=0;try{lt=+localStorage.mfc||0}catch{}
   if(Date.now()-lt<20000)return R({error:'Slow down a little and try again.'},429);
   const name=cl(b.name,40),msg=cl(b.msg,500),rating=Math.round(+b.rating);
   if(!name||msg.length<2||!(rating>=1&&rating<=5))return R({error:'Add your name, a message and a rating.'},400);
   await sb('/rest/v1/comments',{method:'POST',body:{name,msg,rating},prefer:'return=minimal'});
   try{localStorage.mfc=Date.now()}catch{}
   const s=(await sb(SET))[0]||{};return R({ok:1,status:s.moderate?'pending':'approved'})}
  if(p[0]==='login'){
   const r=await _f(B()+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:C.key,'content-type':'application/json'},body:JSON.stringify({email:C.adminEmail,password:b.password})});
   const d=await r.json().catch(()=>({}));return r.ok&&d.access_token?R({token:d.access_token}):R({error:'Wrong password.'},401)}
  if(p[0]==='admin'){
   if(!tok)return R({error:'Unauthorized'},401);
   if(p[1]==='data'){
    const[c,s,v]=await Promise.all([sb('/rest/v1/comments?order=created_at.desc&select=*',{tok}),sb(SET,{tok}),sb('/rest/v1/stats?id=eq.1&select=views',{tok})]);
    return R({comments:c.map(x=>({...x,date:x.created_at})),views:Number(v[0]?.views||0),settings:s[0]||{social:{},moderate:false}})}
   if(p[1]==='settings'&&m==='PUT'){
    const social={};for(const k of SOC){const v=String(b.social?.[k]??'').trim();if(v&&!/^https?:\/\/[^\s"'<>]+$/.test(v))return R({error:k+': use a full https:// link'},400);social[k]=v}
    const r=await sb('/rest/v1/settings?id=eq.1',{method:'PATCH',tok,body:{social,moderate:!!b.moderate},prefer:'return=representation'});return R(r[0]||{social,moderate:!!b.moderate})}
   if(p[1]==='comments'&&p[2]){
    const q='/rest/v1/comments?id=eq.'+encodeURIComponent(p[2]);
    if(m==='DELETE'){await sb(q,{method:'DELETE',tok});return R({ok:1})}
    if(m==='PATCH'){const up={};if(['approved','pending','hidden'].includes(b.status))up.status=b.status;if(typeof b.reply==='string')up.reply=cl(b.reply,500);
     const r=await sb(q,{method:'PATCH',tok,body:up,prefer:'return=representation'});return r&&r[0]?R(r[0]):R({error:'Not found'},404)}}
  }
 }catch(e){const s=(e&&(e.status===401||e.status===403))?401:500;return R({error:s===401?'Unauthorized':'Server error'},s)}
 return R({error:'Not found'},404)};
})();
