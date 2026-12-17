(()=>{
'use strict';
try{localStorage.setItem('cots-gate-off','1')}catch{}
let previous=null,game=null,row=null,start=null,load=null,errors=0,hidden=0,active=false;
const rounds=[];
function reset(){previous=null;active=false}
function stat(){return {n:0,total:0,worst:0,slow:0,bins:new Uint32Array(502)}}
function add(m,v){if(!(v>=0))return;m.n++;m.total+=v;m.worst=Math.max(m.worst,v);if(v>50)m.slow++;m.bins[Math.min(501,Math.ceil(v))]++}
function show(m){if(!m.n)return 'No samples';let count=0,p=m.bins.findIndex(v=>(count+=v)>=m.n*.95);return m.n+' samples, mean '+(m.total/m.n).toFixed(2)+' ms, p95 '+(p===501?'>500':p)+' ms, max '+m.worst.toFixed(1)+' ms, over 50 ms '+m.slow}
addEventListener('load',()=>load=Math.round(performance.now()));
addEventListener('error',()=>errors++);
addEventListener('unhandledrejection',()=>errors++);
document.addEventListener('visibilitychange',()=>{reset();if(document.hidden)hidden++});
window.phoneQA={
 begin(){start=performance.now();reset()},
 frame(t,g){
 if(!g||g.paused||g.phase==='over'||document.hidden){reset();return}
 if(g!==game){game=g;previous=null;row={map:['canopy','orbit','glacier','caldera','crown'].includes(g.pins?.kind)?g.pins.kind:'arena',setup:start===null?'unknown':Math.round(performance.now()-start),frames:stat(),physics:stat()};rounds.push(row);if(rounds.length>10)rounds.shift()}
 active=true;if(previous!==null)add(row.frames,t-previous);previous=t
 },
 physics(ms){if(row&&active)add(row.physics,ms)},
 error(){errors++}
};
function report(){return ['CotS • Windows LAN QA • afd7484','Page load '+(load??'pending')+' ms | errors '+errors+' | background events '+hidden,...rounds.map((r,i)=>[i+1+'. '+r.map+' • setup '+r.setup+' ms', 'Frame callbacks/s '+(r.frames.total?(1000*r.frames.n/r.frames.total).toFixed(1):'pending'),show(r.frames),'Physics '+show(r.physics)].join('\n'))].join('\n\n')}
document.addEventListener('DOMContentLoaded',()=>{
 function make(tag,label,parent=document.body){let e=document.createElement(tag);e.textContent=label;parent.appendChild(e);return e}
 const b=make('button','QA report'),d=make('dialog','');
 b.style.cssText='position:fixed;top:calc(6px + env(safe-area-inset-top));right:8px;z-index:2147483647;background:#24164b;color:white;padding:10px;border:1px solid cyan;border-radius:12px';
 d.style.cssText='margin:auto;padding:16px;width:min(86vw,410px);background:#12112b;color:white;border:1px solid cyan;border-radius:16px;max-height:80vh;overflow:auto';
 make('h2','Phone test',d);make('p','Press and hold to copy, or take a screenshot. Save before closing Safari.',d);
 let area=make('textarea','',d);area.readOnly=true;area.style.cssText='width:100%;height:43vh;user-select:text;-webkit-user-select:text;font:15px monospace;background:white;color:black';
 for(let label of ['Select all','Close']){let btn=make('button',label,d);btn.style.cssText='padding:12px;margin:6px;color:white;background:#5837b0';btn.onclick=()=>{if(label==='Close')d.close();else{area.focus();area.select();area.setSelectionRange(0,area.value.length)}}}
 b.onclick=()=>{area.value=report();d.showModal()};
 setInterval(()=>{b.style.display=active?'none':'block';if(active&&d.open)d.close()},150)
});
})();