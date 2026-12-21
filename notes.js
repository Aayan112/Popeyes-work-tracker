// Per-day notes. Stored as r.note on the shift record, so it syncs and backs up with it.
const noteBtn=r=>`<button type="button" class="ic nb${r.note?' has':''}" data-nb="${r.id}" onclick="openNote(${r.id})" aria-label="${r.note?'View or edit note':'Add note'}" title="${r.note?'View note':'Add note'}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14v11l-5 5H5zM14 20v-5h5M8.500 9h7M8.500 12.500h4"/></svg></button>`;
function openNote(id){
 const x=S.sh.find(a=>a.id===id);if(!x)return;
 const had=!!x.note,d=document.createElement('dialog');d.className='nt';d.setAttribute('aria-labelledby','nt_h');
 d.innerHTML=`<h3 id="nt_h">${had?'Note':'Add note'}</h3><small>${wd(x.d)}, ${fd(x.d)}</small><textarea rows="5" maxlength="300" aria-label="Note" placeholder="e.g. Swapped shifts with a coworker"></textarea><small class="nc"></small><div class="na">${had?'<button type="button" class="nd">Delete</button>':''}<button type="button" class="nx">Cancel</button><button type="button" class="ns">Save note</button></div>`;
 document.body.appendChild(d);
 const q=s=>d.querySelector(s),t=q('textarea'),ok=q('.ns'),first=x.note||'';
 t.value=first;
 const sync=()=>{q('.nc').textContent=t.value.length+'/300';ok.disabled=!t.value.trim()||t.value.trim()===first};
 const put=v=>{const r=S.sh.find(a=>a.id===id);d.close();if(!r)return toast('That day no longer exists','','err');
  v?r.note=v:delete r.note;save();render();toast(v?'Note saved':'Note deleted',`${wd(r.d)} ${md(r.d)}`);
  const b=document.querySelector(`[data-nb="${id}"]`);if(b)b.focus({preventScroll:true})};
 t.oninput=sync;ok.onclick=()=>put(t.value.trim());q('.nx').onclick=()=>d.close();
 const del=q('.nd');if(del)del.onclick=()=>{if(del.dataset.sure)return put('');del.dataset.sure=1;del.textContent='Tap again to delete'};
 d.onclose=()=>d.remove();sync();d.showModal();
 had?q('.nx').focus():t.focus();
}
