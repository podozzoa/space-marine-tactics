const G=require('./engine.js');let sd=1;const R=()=>(sd=(sd*1103515245+12345)&0x7fffffff)/0x7fffffff,pick=a=>a[(R()*a.length)|0];
function acts(p,id,u){const foes=p.units.filter(f=>f.side==='foe'&&f.hp>0),S=G.SQUAD[id];
 if(id==='A')return [0,1,2,3].filter(d=>foes.some(f=>{const[dx,dy]=G.DIR[d];for(let i=1;i<=4;i++)if(f.x===u.x+dx*i&&f.y===u.y+dy*i)return 1})).map(dir=>({dir}));
 return foes.filter(f=>{const d=G.man(f,u);return d>=S.min&&d<=S.max&&(id==='B'||f.atk)}).map(f=>({at:{x:f.x,y:f.y}}))}
function randOrder(p,id){const u=G.get(p,id);if(!u||u.hp<=0||p.over)return null;const m=pick(G.options(p,id));const a=acts(p,id,m);return{move:m,act:a.length&&R()<.85?pick(a):null}}
const val=s=>s.homes.reduce((a,h)=>a+(h.hp?12+h.hp*8:0),0)+s.units.reduce((a,u)=>a+(u.hp<=0?0:u.side==='us'?6+u.hp*3:-4-u.hp*3),0)+(s.over?(s.over.win?20:-200):0);
// 사람처럼 이미 보이는 정보만 써서 계획
function honest(n){return s=>{let best=null,bv=-1e9;for(let i=0;i<n;i++){const c=G.clone(s);const pl={};for(const id of['A','C','B']){const t=s.turn+G.lead(s,id);if(t>G.LAST||G.get(s,id).hp<=0)continue;const p=G.look(c,t);pl[id]=i?randOrder(p,id):null;G.setPlan(c,id,t,pl[id])}
 const e=G.clone(c);for(let k=0;k<4&&!e.over;k++)G.step(e,true);const v=val(e)-(e.units.filter(u=>u.side==='foe'&&u.hp>0&&u.atk).length?0:0);if(v>bv){bv=v;best=pl}}
 for(const id in best)G.setPlan(s,id,s.turn+G.lead(s,id),best[id])}}
const random=s=>{for(const id of['A','B','C']){const t=s.turn+G.lead(s,id);if(G.canEdit(s,id,t))G.setPlan(s,id,t,randOrder(G.look(s,t),id))}};
function play(b,lag,seed){const s=G.create({lag,seed});while(!s.over){b(s);G.step(s)}return s}
function rep(nm,b,lag,n){let w=0,h=0,k=0,d=0,ff=0,l=0,full=0;for(let i=1;i<=n;i++){const s=play(b,lag,i),u=s.homes.filter(h=>h.hp).length;w+=s.over.win;h+=u;full+=u===5;k+=s.stats.kills;d+=s.stats.delayed;ff+=s.stats.ff;l+=3-s.units.filter(u=>u.side==='us'&&u.hp>0).length}
 console.log((lag?'LAG  ':'NOLAG'),nm.padEnd(12),'win',(w/n*100).toFixed(0)+'%','homes',(h/n).toFixed(2),'perfect',(full/n*100).toFixed(0)+'%','kills',(k/n).toFixed(1),'delay',(d/n).toFixed(1),'foe-on-foe',(ff/n).toFixed(2),'squads lost',(l/n).toFixed(2))}
module.exports={honest,random,play};
// 플레이테스트 전장이 두 방식에서 비슷하게 어려운지 본다. node bots.js maps
function maps(){const P=require('./playtest.js');for(const seed of[...P.MAPS,P.EXTRA])for(const lag of[true,false]){const f=(b,n)=>{let w=0,h=0;for(let i=0;i<n;i++){const s=play(b,lag,seed);w+=s.over.win;h+=s.homes.filter(x=>x.hp).length}return `${(100*w/n).toFixed(0)}% ${(h/n).toFixed(1)}/5`};console.log(`전장 ${seed}`,P.kind(lag),'| random',f(random,300),'| honest20',f(honest(20),60),'| honest150',f(honest(150),10))}}
if(require.main===module&&process.argv[2]==='maps')maps();
else if(require.main===module)for(const lag of[true,false]){rep('nothing',()=>{},lag,300);rep('random',random,lag,300);rep('honest20',honest(20),lag,100);rep('honest150',honest(150),lag,60)}
