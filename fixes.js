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
var more=document.createElement('details');more.className='w more';more.innerHTML='<summary>More options: lateness, overtime, holiday</summary>';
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
