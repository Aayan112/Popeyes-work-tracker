// System customization: applied before first paint, saved per device
(function(){
var R=document.documentElement,K='wt-ui',DEF={font:'default',size:100,space:0,accent:'',density:'comfortable',anim:true,upper:false};
var FONTS={system:'system-ui,sans-serif',figtree:"'Figtree',sans-serif",montserrat:"'Montserrat',sans-serif",serif:'Georgia,serif',mono:'ui-monospace,monospace'};
var mq=matchMedia('(prefers-color-scheme:dark)');
function get(k){try{return localStorage.getItem(k)}catch(e){return null}}
function put(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}}
var P=Object.assign({},DEF);try{Object.assign(P,JSON.parse(get(K)))}catch(e){}
function lum(c){return [1,3,5].reduce(function(s,i,n){var x=parseInt(c.substr(i,2),16)/255;x=x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4);return s+x*[.2126,.7152,.0722][n]},0)}
// darken the chosen color until white text on it is readable (4.5:1)
function solid(c){while(1.05/(lum(c)+.05)<4.5)c='#'+[1,3,5].map(function(i){return ('0'+Math.floor(parseInt(c.substr(i,2),16)*.93).toString(16)).slice(-2)}).join('');return c}
function attr(n,v){v?R.setAttribute(n,v):R.removeAttribute(n)}
function apply(){
 var s=R.style,a=/^#[0-9a-f]{6}$/i.test(P.accent)?P.accent:'';
 s.setProperty('--fs',P.size/100);s.setProperty('--den',{compact:.7,spacious:1.3}[P.density]||1);
 attr('data-big',P.size>105?'1':'');
 attr('data-font',FONTS[P.font]?P.font:'');FONTS[P.font]?s.setProperty('--uf',FONTS[P.font]):s.removeProperty('--uf');
 attr('data-ls',+P.space?'1':'');s.setProperty('--ls',P.space+'em');
 attr('data-acc',a?'1':'');if(a){s.setProperty('--acc',a);s.setProperty('--solid',solid(a))}else{s.removeProperty('--acc');s.removeProperty('--solid')}
 attr('data-caps',P.upper?'1':'');
 attr('data-anim',P.anim?'':'off');
}
function theme(){return get('bambi-theme')||'system'}
function mark(){
 if(!document.getElementById('ui'))return;
 var cur={theme:theme(),font:P.font,density:P.density,anim:P.anim?'on':'off',upper:P.upper?'on':'off'};
 document.querySelectorAll('#ui [data-k]').forEach(function(b){b.setAttribute('aria-pressed',cur[b.dataset.k]===b.dataset.v)});
 ['size','space'].forEach(function(k){document.getElementById('ui_'+k).value=P[k]});
 document.getElementById('ui_sizev').textContent=P.size+'%';document.getElementById('ui_spacev').textContent=(+P.space).toFixed(2)+' em';
 document.getElementById('ui_color').value=P.accent||'#b34a00';
}
function paintTheme(){var t=theme();if(t==='system')t=mq.matches?'dark':'light';R.setAttribute('data-theme',t);var c=document.getElementById('thm');if(c)c.checked=t==='light';var m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='dark'?'#130e0a':'#f7f4f0'}
window.UI={
 set:function(k,v){if(k==='theme'){put('bambi-theme',v==='system'?null:v);paintTheme()}else{P[k]=k==='anim'||k==='upper'?v==='on':v;put(K,JSON.stringify(P));apply()}mark()},
 reset:function(){P=Object.assign({},DEF);put(K,null);put('bambi-theme',null);apply();paintTheme();if(window.setTop)setTop('split');mark();if(window.toast)toast('Defaults restored','')}
};
apply();
document.addEventListener('DOMContentLoaded',function(){mark();new MutationObserver(mark).observe(R,{attributes:true,attributeFilter:['data-theme']})});
})();
