/* demo_db.js: a pretend database with pretend players, only for the test site (tools/site/build.py puts it in the page) and for the automatic tests.
   It answers the questions the game asks the real one, from memory and this phone. Nothing leaves the phone.
   Options in window.COTS_DEMO_SET before this runs: {uid, trophies:[[uid,name,t,ts]], profiles:{uid:{st,av}}, scores:function(day){return [[uid,name,score]]}} */
(function(){
var S=window.COTS_DEMO_SET||{},ME=S.uid||'me-demo',KEY='cots-demo-db',real=window.fetch.bind(window);
var N=['Nova','Milo','Sanne','Rayo','Kiki','Bram','Lotte','Otis','Yuna','Finn','Zoe'];
window.COTS_FB={apiKey:'demo',projectId:'demo'};
var DB={};try{DB=JSON.parse(localStorage.getItem(KEY)||'{}');}catch(e){}
function keep(){try{localStorage.setItem(KEY,JSON.stringify(DB));}catch(e){}}
function h(s){var x=2166136261;for(var i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619);}return (x>>>0)/4294967296;}
function v(x){return typeof x==='number'?{integerValue:String(Math.round(x))}:typeof x==='boolean'?{booleanValue:x}:{stringValue:String(x)};}
function F(o){var f={};for(var k in o)f[k]=v(o[k]);return f;}
function doc(p,o){return {document:{name:'projects/demo/databases/(default)/documents/'+p,fields:o}};}
/* what a fair score is for every kind of Daily */
var T={rush:30,ducks:9,gold:13,damage:60000,mapmaster:45,combo:12,sweep:60,ricochet:14,heist:12,bounty:900,route:9};
function players(day){if(S.scores)return S.scores(day);var y=COTS_DLY.today(),P=COTS_DLY.puzzle(day),mid=Date.now()%864e5/864e5,L=[];
  N.forEach(function(n,i){if(h(day+n)<.22)return;var when=h(n+day+'t');if(day===y&&when>mid+.35)return;var s=(T[P.type]||20)*(.45+h(day+n+'s')*.75+(i<3?.18:0));L.push(['demo'+i,n,P.type==='ducks'?Math.min(19,Math.round(s)):Math.round(s)]);});return L;}
function scores(day){var P=COTS_DLY.puzzle(day),A=players(day).map(function(x){return {u:x[0],f:{name:v(x[1]),score:v(x[2]),tb:v(Math.floor(h(x[0]+day)*40)),k:v(x[2]*1000+Math.floor(h(x[0]+day)*40)),type:v(P.type)}};}),m=DB['daily/'+day+'/scores/'+ME];if(m)A.push({u:ME,f:m});return A.sort(function(a,b){return b.f.k.integerValue-a.f.k.integerValue;});}
function trophies(){var now=Date.now(),A=(S.trophies||N.map(function(n,i){return ['demo'+i,n,Math.round(90+h(n+'tro')*620),now-h(n)*6e7];})).map(function(x){return {u:x[0],f:{name:v(x[1]),t:v(x[2]),h:v(Math.round(x[2]*.4)),w:v(20),l:v(18),d:v(0),ts:v(x[3])}};}),m=DB['trophies/'+ME];if(m)A.push({u:ME,f:m});return A;}
function R(o,s){return Promise.resolve(new Response(JSON.stringify(o),{status:s||200,headers:{'Content-Type':'application/json'}}));}
window.fetch=function(u,o){var a=typeof u==='string'?u:u&&u.url||'';
  if(/identitytoolkit|securetoken/.test(a))return R({idToken:'demo',refreshToken:'demo',localId:ME,expiresIn:'360000',id_token:'demo',refresh_token:'demo',user_id:ME,expires_in:'360000'});
  var i=a.indexOf('/documents');if(a.indexOf('firestore.googleapis.com')<0||i<0)return real(u,o);
  var p=decodeURIComponent(a.slice(i+10).split('?')[0]).replace(/^\//,''),b=null,m;try{b=o&&o.body?JSON.parse(o.body):null;}catch(e){}window.COTS_DEMO_N=(window.COTS_DEMO_N||0)+1;
  if((m=/^daily\/([\d-]+):runQuery$/.exec(p)))return R(scores(m[1]).slice(0,b.structuredQuery.limit||20).map(function(x){return doc('daily/'+m[1]+'/scores/'+x.u,x.f);}));
  if((m=/^daily\/([\d-]+):runAggregationQuery$/.exec(p))){var w=b.structuredAggregationQuery.structuredQuery.where,L=scores(m[1]);if(w)L=L.filter(function(x){return +x.f.k.integerValue>+w.fieldFilter.value.integerValue;});return R([{result:{aggregateFields:{n:v(L.length)}}}]);}
  if(p===':runQuery'||p===''){var q=b.structuredQuery,c=q.from[0].collectionId;if(c==='trophies'){var k=q.orderBy[0].field.fieldPath;return R(trophies().filter(function(x){return +x.f[k].integerValue>0;}).sort(function(x,y){return y.f[k].integerValue-x.f[k].integerValue;}).slice(0,q.limit).map(function(x){return doc('trophies/'+x.u,x.f);}));}return R([]);}
  if(/:runQuery$|:runAggregationQuery$/.test(p))return R([]);
  if(o&&o.method==='PATCH'){var n=b&&b.fields||{};
    if(p==='trophies/'+ME&&DB[p]){var g=function(x){return (+x.w.integerValue)+(+x.l.integerValue)+(+x.d.integerValue);},d=g(n)-g(DB[p]),e=Math.abs(n.t.integerValue-DB[p].t.integerValue);if(d<=0||e>50*d)return R({error:{code:403}},403);/* the same limits as the real rules */}
    DB[p]=Object.assign({},/mask/.test(a)?DB[p]:{},n);keep();return R({fields:DB[p]});}
  if(o&&o.method==='DELETE'){delete DB[p];keep();return R({});}
  if((m=/^profiles\/(.+)$/.exec(p))&&!DB[p]){var s=(S.profiles||{})[m[1]],ix=/^demo(\d+)$/.exec(m[1]);if(s)return R({fields:F(s)});if(ix)return R({fields:F({name:N[+ix[1]],av:JSON.stringify({r:ix[1]%2,hc:(+ix[1]%7),ec:1,cc:2}),feat:'[]',emb:'[]',ts:Date.now(),st:'{}'})});}
  return DB[p]?R({fields:DB[p]}):R({error:{code:404}},404);};
window.COTS_DEMO={db:DB,me:ME};
})();
