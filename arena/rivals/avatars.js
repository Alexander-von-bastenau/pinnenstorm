/* avatars.js (23-12): 30 portraits besides the two Storm Children: the 15 keepers and their 15 new counterparts (girl or boy).
   Every portrait can change hair, eyes and cape. kids/m/<id>.png says which pixel is what (1 hair, 2 eyes, 3 cape, 4 lightning mark),
   so the colours stay clean. In the player's look (cots-prof, av) the field k names the portrait; without k it is a Storm Child as before.
   Old versions of the game ignore k, so nothing breaks for them. */
(function(){
'use strict';
var DIR='';try{DIR=(document.currentScript&&document.currentScript.src||'').replace(/rivals\/avatars\.js.*$/,'');}catch(e){}
/* [width, face x, y, size, hair light from, to, eye hue, cape hue, cape light, cape colour strength, eyes, mark]; height is always 440 */
var X={"astro":[333,66,170,210,0.033,0.712,216,25,0.498,1.0,[[178,263],[240,270]],[153,303]],"astro2":[286,64,142,190,0.055,0.722,221,24,0.416,0.984,[[158,229],[212,232]],[139,265]],"crown":[316,66,170,216,0.037,0.776,300,289,0.204,0.819,[[187,262],[259,277]],[163,296]],"crown2":[289,74,142,192,0.035,0.606,310,293,0.165,0.848,[[173,220],[224,229]],[155,255]],"dancer":[381,118,170,222,0.029,0.773,154,174,0.418,0.58,[[229,271],[302,265]],[209,313]],"dancer2":[349,100,164,204,0.035,0.753,144,166,0.335,0.618,[[211,257],[276,254]],[190,295]],"inventor":[367,92,170,212,0.039,0.561,209,199,0.282,0.821,[[186,241],[270,270]],[169,312]],"inventor2":[334,84,164,204,0.037,0.565,204,199,0.239,0.96,[[165,235],[250,252]],[160,299]],"jester":[372,76,170,214,0.027,0.825,331,311,0.194,0.882,[[186,252],[254,276]],[162,288]],"jester2":[341,84,172,204,0.027,0.675,317,312,0.182,0.837,[[191,272]],[163,295]],"knight":[368,116,180,214,0.067,0.653,216,229,0.275,0.889,[[230,262],[300,272]],[208,298]],"knight2":[366,120,172,204,0.073,0.604,223,228,0.265,0.948,[[231,260],[294,270]],[203,300]],"monk":[269,40,160,216,0.414,0.963,179,193,0.498,0.671,[[142,273],[232,276]],[118,294]],"monk2":[286,56,164,204,0.022,0.71,175,185,0.345,0.87,[[137,276],[209,281]],[115,294]],"pirate":[386,74,184,210,0.071,0.794,213,233,0.292,0.673,[[172,276],[247,284]],[152,313]],"pirate2":[367,86,184,202,0.088,0.757,215,231,0.286,0.649,[[176,275],[238,284]],[148,306]],"priest":[339,72,176,214,0.273,0.99,25,27,0.875,0.853,[[183,267],[254,277]],[170,301]],"priest2":[332,84,172,206,0.243,0.978,28,25,0.778,0.537,[[195,269],[253,275]],[171,301]],"punk":[343,74,172,214,0.135,0.973,23,322,0.149,0.286,[[189,263],[260,280]],[161,293]],"punk2":[345,74,166,206,0.243,0.957,23,335,0.143,0.317,[[183,257],[250,271]],[154,288]],"rider":[374,132,160,212,0.233,0.99,222,226,0.329,0.859,[[256,254],[320,268]],[230,288]],"rider2":[352,120,142,204,0.261,0.978,220,221,0.337,0.81,[[224,232],[281,242]],[197,269]],"shadow":[368,84,178,214,0.027,0.606,278,274,0.298,0.726,[[198,280]],[172,316]],"shadow2":[340,84,150,206,0.047,0.739,282,282,0.249,0.735,[[188,254]],[166,288]],"tank":[357,82,168,214,0.031,0.616,356,355,0.151,0.688,[[200,262],[272,273]],[174,295]],"tank2":[348,104,168,206,0.037,0.68,2,355,0.129,0.607,[[222,255],[286,268]],[197,290]],"wild":[410,108,184,214,0.033,0.712,23,92,0.169,0.389,[[214,274],[289,284]],[193,317]],"wild2":[385,114,168,206,0.045,0.684,26,91,0.155,0.444,[[217,257],[284,258]],[200,297]],"witch":[378,88,184,214,0.11,0.786,275,269,0.38,0.886,[[203,284],[280,293]],[181,318]],"witch2":[369,92,186,204,0.088,0.755,285,270,0.343,0.925,[[207,272],[270,287]],[179,309]]};
var IDS=Object.keys(X),H=440,CELL=112;
/* the same colours as the Storm Children: [hue, strength, darkest, lightest] for hair, hue for eyes, [hue, light] for capes */
var HAIR=[null,[230,.10,.30,.97],[232,.45,.07,.44],[352,.80,.13,.74],[44,.90,.20,.84],[142,.65,.11,.76],[196,.80,.13,.82],[322,.75,.19,.87],[274,.72,.13,.80]];
var EYE=[null,192,138,356,40,320,276,215],CAPE=[null,[352,1],[142,1],[184,1],[232,.6],[276,1],[322,1]];
var IM={},WAIT={};
function pic(src,cb){var im=IM[src];if(im===0)return;if(im){cb(im);return;}(WAIT[src]=WAIT[src]||[]).push(cb);if(WAIT[src].length>1)return;var n=new Image();
  n.onload=function(){IM[src]=n;var w=WAIT[src]||[];delete WAIT[src];w.forEach(function(f){try{f(n);}catch(e){}});};
  n.onerror=function(){delete WAIT[src];setTimeout(function(){},0);};n.src=DIR+src;}
function known(k){return typeof k==='string'&&Object.prototype.hasOwnProperty.call(X,k);}
function mk(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function hsl(r,g,b){r/=255;g/=255;b/=255;var mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,h=0,s=0,d=mx-mn;if(d){s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;}return [h,s,l];}
function rgb(h,s,l){h=((h%360)+360)%360/360;var q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;function f(t){t=(t+1)%1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p;}return [f(h+1/3)*255,f(h)*255,f(h-1/3)*255];}
function cl(v,a,b){return v<a?a:v>b?b:v;}
/* a = picture pixels, m = mask pixels (both rgba, same size) */
function paint(a,m,k,av){var P=X[k],hp=HAIR[av.hc]||null,ep=EYE[av.ec],cp=CAPE[av.cc]||null;if(av.cp&&av.cp.h!=null)cp=[av.cp.h,cl(av.cp.l||1,.5,1.15)];if(ep==null)ep=null;
  if(!hp&&ep==null&&!cp)return;
  for(var i=0;i<a.length;i+=4){var c=Math.round(m[i]/60);if(!c||c>3||a[i+3]<8)continue;var q,o;
    if(c===1){if(!hp)continue;q=hsl(a[i],a[i+1],a[i+2]);var t=cl((q[2]-P[4])/Math.max(.05,P[5]-P[4]),0,1.08);o=rgb(hp[0],hp[1]*(1-.55*cl((t-.82)/.26,0,1)),cl(hp[2]+(hp[3]-hp[2])*Math.pow(t,.92),0,.98));}
    else if(c===2){if(ep==null)continue;q=hsl(a[i],a[i+1],a[i+2]);var d=((q[0]-P[6]+540)%360)-180;o=rgb(ep+d*.3,Math.max(q[1],.6),q[2]);}
    else{if(!cp)continue;q=hsl(a[i],a[i+1],a[i+2]);var e=cl(((q[0]-P[7]+540)%360)-180,-25,25),s=q[1];if(P[9]<.35||P[8]<.14)s=Math.max(s,.55);var f=P[8]>.66?.72:P[8]<.14?1.7:1;o=rgb(cp[0]+e*.3,s,cl(q[2]*f*cp[1],0,1));}
    a[i]=o[0];a[i+1]=o[1];a[i+2]=o[2];}}
function plain(av){return !(av.hc|0)&&!(av.ec|0)&&!(av.cc|0)&&!av.cp;}
function key(av){return av.k+'.'+(av.hc|0)+'.'+(av.ec|0)+'.'+(av.cp?'g'+av.cp.h+'.'+Math.round((av.cp.l||1)*20):(av.cc|0));}
/* the whole portrait in the player's colours (kept, at most 14 at a time) */
var FULL={},FQ=[];
function full(av,cb){if(!known(av.k))return false;var ky=key(av);if(FULL[ky]){cb(FULL[ky]);return true;}
  pic('kids/'+av.k+'.webp',function(im){function out(ms){var c=FULL[ky];if(!c){c=mk(im.naturalWidth,im.naturalHeight);var x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);
      if(ms){var g=mk(c.width,c.height),y=g.getContext('2d',{willReadFrequently:true});y.imageSmoothingEnabled=false;y.drawImage(ms,0,0);var d=x.getImageData(0,0,c.width,c.height);paint(d.data,y.getImageData(0,0,c.width,c.height).data,av.k,av);x.putImageData(d,0,0);}
      FULL[ky]=c;FQ.push(ky);if(FQ.length>14)delete FULL[FQ.shift()];}cb(c);}
    if(plain(av))out(null);else pic('kids/m/'+av.k+'.png',out);});return true;}
/* Ultimate ready: eyes and lightning mark light up, like the Storm Children */
function lit(av,cb){return full(av,function(c){pic('kids/m/'+av.k+'.png',function(ms){var w=c.width,h=c.height,g=mk(w,h),y=g.getContext('2d',{willReadFrequently:true});y.imageSmoothingEnabled=false;y.drawImage(ms,0,0);
    var d=y.getImageData(0,0,w,h),a=d.data;for(var i=0;i<a.length;i+=4){var q=Math.round(a[i]/60);if(q===2){a[i]=70;a[i+1]=200;a[i+2]=255;a[i+3]=170;}else if(q===4){a[i]=190;a[i+1]=246;a[i+2]=255;a[i+3]=255;}else a[i+3]=0;}y.putImageData(d,0,0);
    var s=mk(Math.ceil(w/7),Math.ceil(h/7)),z=s.getContext('2d');z.drawImage(g,0,0,s.width,s.height);
    var o=mk(w,h),x=o.getContext('2d');x.drawImage(c,0,0);x.drawImage(g,0,0);x.globalCompositeOperation='lighter';x.imageSmoothingEnabled=true;x.globalAlpha=.9;x.drawImage(s,0,0,w,h);x.globalAlpha=.55;x.drawImage(s,-6,-6,w+12,h+12);cb(o);});});}
/* small round head for lists: from one shared sheet, so a list of 60 needs one download */
var FC={};
function face(cv,av){if(!known(av.k))return false;var n=IDS.indexOf(av.k),ky=key(av),w=cv.width,h=cv.height;
  function put(c){var x=cv.getContext('2d');x.clearRect(0,0,w,h);x.imageSmoothingEnabled=true;try{x.imageSmoothingQuality='high';}catch(e){}x.drawImage(c,0,0,CELL,CELL,0,0,w,h);}
  if(w>150)return full(av,function(c){var P=X[av.k],s=P[3]*1.16,x=cv.getContext('2d');x.clearRect(0,0,w,h);x.drawImage(c,P[1]-s*.08,P[2]-s*.115,s,s,0,0,w,h);});
  if(FC[ky]){put(FC[ky]);return true;}
  pic('rivals/faces.webp',function(im){function out(ms){var c=FC[ky];if(!c){c=mk(CELL,CELL);var x=c.getContext('2d',{willReadFrequently:true}),sx=(n%10)*CELL,sy=Math.floor(n/10)*CELL;x.drawImage(im,sx,sy,CELL,CELL,0,0,CELL,CELL);
      if(ms){var g=mk(CELL,CELL),y=g.getContext('2d',{willReadFrequently:true});y.imageSmoothingEnabled=false;y.drawImage(ms,sx,sy,CELL,CELL,0,0,CELL,CELL);var d=x.getImageData(0,0,CELL,CELL);paint(d.data,y.getImageData(0,0,CELL,CELL).data,av.k,av);x.putImageData(d,0,0);}FC[ky]=c;}put(c);}
    if(plain(av))out(null);else pic('rivals/faces_m.png',out);});return true;}
/* called by the profile (drawAvatar): 'face' = round head, 'bust' = whole portrait */
function draw(cv,av,mode){if(!av||!known(av.k))return false;if(mode==='face')return face(cv,av);
  return full(av,function(c){var w=cv.width,h=cv.height,s=Math.min(w/c.width,h/c.height),x=cv.getContext('2d');x.clearRect(0,0,w,h);x.imageSmoothingEnabled=true;try{x.imageSmoothingQuality='high';}catch(e){}x.drawImage(c,(w-c.width*s)/2,h-c.height*s,c.width*s,c.height*s);});}
function bake(av,ult,cb){return (ult?lit:full)(av,function(c){var u='';try{u=c.toDataURL('image/webp',.92);}catch(e){u=c.toDataURL();}cb(u);});}
/* match screen: the face gets the size of a Storm Child's face, whatever hat or antlers are around it */
function base(k){return 2+IDS.indexOf(k);}
function hud(b,nw){var k=IDS[b-2],P=X[k];if(!P||(nw&&Math.abs(nw-P[0])>2))return null;var s=Math.min(74/P[3],152/P[0]),w=P[0]*s;return [w,H*s,w/2-(P[1]+P[3]/2)*s+4];}
/* glow points for the match (KIDPTS is measured on a picture 320 wide) */
try{IDS.forEach(function(k,i){var P=X[k],f=320/P[0];KIDPTS[2+i]={e:P[10].map(function(e){return [e[0]*f,e[1]*f];}),t:[P[11][0]*f,P[11][1]*f]};});}catch(e){}
/* the sheet with all faces is loaded: lists can then draw a few faces per frame */
function ready(cb){pic('rivals/faces.webp',function(){pic('rivals/faces_m.png',cb);});}
window.AVA={ids:IDS,known:known,ready:ready,draw:draw,face:face,full:full,lit:lit,bake:bake,base:base,hud:hud,key:key,dir:DIR};
})();
