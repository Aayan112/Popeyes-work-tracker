(function(){
var q=function(s){return document.querySelectorAll(s)},n=0;
window.goRate=function(){tab(3);var d=$('rt').closest('details');d.open=true;setTimeout(function(){d.scrollIntoView();$('nrr').focus()},100)};
var od=dedFor;dedFor=function(cs,g){var d=od(cs,g);if(!g||!S.rt.length)for(var k in d)if(typeof d[k]==='number')d[k]=0;return d};
window.pasteBox=function(){var d=document.createElement('dialog');d.className='pb';d.setAttribute('aria-label','Restore from backup text');
d.innerHTML='<h3>Restore from text</h3><p class="hint">Restoring replaces your current data.</p><textarea rows="6" aria-label="Backup text"></textarea><p role="status" class="hint"></p><div class="g"><button class="c">Cancel</button><button disabled>Restore</button></div>';
document.body.appendChild(d);var t=d.querySelector('textarea'),m=d.querySelector('[role=status]'),b=d.querySelectorAll('button');
t.oninput=function(){var v;try{v=JSON.parse(t.value)}catch(e){}var ok=v&&Array.isArray(v.sh);b[1].disabled=!ok;m.textContent=ok?'Found '+v.sh.length+' saved entries.':t.value?'This isn’t a complete backup.':''};
b[0].onclick=function(){d.close()};b[1].onclick=function(){var v=t.value;d.close();ld(v)};d.onclose=function(){d.remove()};d.showModal()};
// Add shift: optional fields go under "More options"
var more=document.createElement('details');more.className='w more';more.innerHTML='<summary><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9m4 0h3M4 17h3m4 0h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg><span><b>More options</b><small></small></span></summary>';
$('fa').closest('.g').appendChild(more);['fa','fot','ff'].forEach(function(i){more.appendChild($(i).closest('.w'))});
['fs'].forEach(function(i){$(i).parentNode.querySelector('label').textContent+=' (required)';$(i).setAttribute('aria-required','true')});
[['sp','Premiums'],['ld','Deductions'],['p1','Paydays']].forEach(function(x){var w=$(x[0]).parentNode,h=document.createElement('h4');h.className='w';h.textContent=x[1];w.parentNode.insertBefore(h,w)});
$('t3').appendChild(document.querySelector('.note'));
$('toast').setAttribute('role','status');
var mo=$('mo'),mb=mo.firstElementChild,back=null;mb.setAttribute('role','alertdialog');mb.setAttribute('aria-modal','true');mb.setAttribute('aria-labelledby','mt');mb.setAttribute('aria-describedby','mm');
new MutationObserver(function(){if(mo.classList.contains('on')){back=document.activeElement;setTimeout(function(){$('mc').focus()},60)}else if(back){back.focus();back=null}}).observe(mo,{attributes:true,attributeFilter:['class']});
document.addEventListener('keydown',function(e){if(!mo.classList.contains('on'))return;if(e.key==='Escape')$('mc').click();if(e.key==='Tab'){e.preventDefault();(document.activeElement===$('mc')?$('mk'):$('mc')).focus()}},true);
function a11y(){
 q('label').forEach(function(l){if(l.control||l.dataset.a)return;var p=l.parentNode,c=p.querySelector('input,select'),b=p.querySelector('.cs-btn,.seg');l.id=l.id||'lb'+(++n);
  if(b){l.dataset.a=1;b.id=b.id||'cb'+n;b.setAttribute('aria-labelledby',l.id+(b.classList.contains('seg')?'':' '+b.id));if(b.classList.contains('seg'))b.setAttribute('role','group')}
  else if(c){c.id=c.id||'in'+n;l.htmlFor=c.id}});
 q('#tb button').forEach(function(b){b.classList.contains('on')?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
 var f=$('ed_f'),o=$('eot');if(f&&o){var w=f.closest('.w'),x=o.closest('.w');if(x.nextElementSibling!==w)x.after(w)}
}
var p=0;new MutationObserver(function(m){
 m.forEach(function(r){r.addedNodes.forEach(function(e){if(e.classList&&e.classList.contains('cs-ov')){var s=e.querySelector('[aria-selected=true]');if(s&&s.textContent==='-')[].some.call(e.querySelectorAll('.cs-opt'),function(o){if(o.textContent==='8:00 AM'){o.scrollIntoView({block:'center'});return true}})}})});
 if(!p)p=requestAnimationFrame(function(){p=0;a11y()})}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
a11y();
})();
// Shrink each top-card amount until it fits its card; wrap only if 13px is still too wide
(function(){var els=[$('cur'),$('np')];
function fit(){els.concat([].slice.call(document.querySelectorAll('.top #npa .exa'))).forEach(function(e){e.classList.remove('wrap');e.style.fontSize='';if(!e.clientWidth)return;var s=parseFloat(getComputedStyle(e).fontSize);while(e.scrollWidth>e.clientWidth&&s>13)e.style.setProperty('font-size',(s-=.5)+'px','important');if(e.scrollWidth>e.clientWidth)e.classList.add('wrap')})}
var mo=new MutationObserver(fit);els.concat($('npa')).forEach(function(e){mo.observe(e,{childList:true,characterData:true,subtree:true})});
new ResizeObserver(fit).observe(document.querySelector('.top'));if(document.fonts)document.fonts.ready.then(fit);fit()})();
// Closed row shows what is set inside, so nothing hidden affects pay unnoticed
(function(){var m=document.querySelector('.more'),out=m.querySelector('small');
function show(){var a=[],t=$('fa').closest('.w').querySelectorAll('input');
if(t[0]&&t[0].value)a.push('Arrived '+t[0].value+':'+(t[1].value||'00').padStart(2,'0'));
['fot','ff'].forEach(function(i){var e=$(i);if(e.selectedIndex>0)a.push((i==='fot'?'Overtime: ':'Holiday: ')+e.options[e.selectedIndex].text)});
var v=a.join(', ')||'Lateness, overtime, holiday pay';if(out.textContent!==v)out.textContent=v;m.classList.toggle('set',a.length>0)}
['input','change','click'].forEach(function(n){document.addEventListener(n,function(){setTimeout(show,50)},true)});show()})();
// Top card design: 'split' (default) or 'spot', kept per device
(function(){var r=document.documentElement;
function mark(){var v=r.getAttribute('data-top')||'split';document.querySelectorAll('.tsl button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.v===v)})}
window.setTop=function(v){v!=='split'?r.setAttribute('data-top',v):r.removeAttribute('data-top');try{localStorage.setItem('wt-top',v)}catch(e){}mark();toast('Design saved','')};
var l=document.querySelector('.hd img'),t=document.querySelector('.top');if(l)t.style.setProperty('--mark','url("'+l.src+'")');mark()})();

// 3D card tilt, following the pointer (mouse hover or sideways finger drag)
(function(){var c=document.querySelector('.top'),R=document.documentElement;
function reset(){['--rx','--ry','--mx','--my'].forEach(function(p){c.style.removeProperty(p)})}
c.addEventListener('pointermove',function(e){
 if(R.getAttribute('data-top')!=='3d'||R.getAttribute('data-anim')==='off'||matchMedia('(prefers-reduced-motion:reduce)').matches)return reset();
 var r=c.getBoundingClientRect(),x=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),y=Math.min(1,Math.max(0,(e.clientY-r.top)/r.height));
 c.style.setProperty('--ry',(x-.5)*18+'deg');c.style.setProperty('--rx',(.5-y)*18+'deg');
 c.style.setProperty('--mx',x*100+'%');c.style.setProperty('--my',y*100+'%')});
['pointerleave','pointerup','pointercancel'].forEach(function(n){c.addEventListener(n,reset)});
})();
