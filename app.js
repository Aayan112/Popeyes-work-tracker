
const K='popeyes_tracker_v1',$=id=>document.getElementById(id),P2=n=>String(n).padStart(2,'0');
let _ids=Math.floor(Math.random()*1000);const newId=()=>Date.now()*1000+(_ids++%1000);
const N=n=>n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const M=n=>typeof S!=='undefined'&&!S.rt.length?'Set rate':'₱'+n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const D=(s,o)=>{const[y,m,d]=s.split('-').map(Number);return new Date(Date.UTC(y,m-1,d)).toLocaleDateString('en-US',{...o,timeZone:'UTC'})};
const fd=s=>D(s,{month:'short',day:'numeric',year:'numeric'}),wd=s=>D(s,{weekday:'short'}),md=s=>D(s,{month:'short',day:'numeric'});
const hs=h=>(h%12||12)+' '+(h<12?'AM':'PM'),hl=h=>(h%12||12)+':00 '+(h<12?'AM':'PM');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CL0=[],seedCL=()=>CL0.map((a,i)=>({id:i+1,t:a[0],c:!!a[1]}));
let S,editId=null;const bd=new Set(),bx=new Set();const IE='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" clip-rule="evenodd" d="M14.2322 5.76777C15.2085 4.79146 16.7915 4.79146 17.7678 5.76777L18.4749 6.47487C19.4512 7.45118 19.4512 9.0341 18.4749 10.0104L10.3431 18.1421L7.10051 18.1421C6.54822 18.1421 6.1005 17.6944 6.10051 17.1421L6.10051 13.8995L14.2322 5.76777ZM16.3536 7.18198L17.0607 7.88909C17.2559 8.08435 17.2559 8.40093 17.0607 8.59619L16 9.65685L14.5858 8.24264L15.6464 7.18198C15.8417 6.98672 16.1583 6.98672 16.3536 7.18198ZM14.5858 11.0711L9.51472 16.1421L8.10051 16.1421L8.10051 14.7279L13.1716 9.65685L14.5858 11.0711Z"/></svg>',IDL='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M14,3 C14.5522847,3 15,3.44771525 15,4 C15,4.55228475 14.5522847,5 14,5 L13.846,5 L13.1420511,14.1534404 C13.0618518,15.1954311 12.1930072,16 11.1479,16 L4.85206,16 C3.80698826,16 2.93809469,15.1953857 2.8579545,14.1533833 L2.154,5 L2,5 C1.44771525,5 1,4.55228475 1,4 C1,3.44771525 1.44771525,3 2,3 L5,3 L5,2 C5,0.945642739 5.81588212,0.0818352903 6.85073825,0.00548576453 L7,0 L9,0 C10.0543573,0 10.9181647,0.815882118 10.9945142,1.85073825 L11,2 L11,3 L14,3 Z M11.84,5 L4.159,5 L4.85206449,14.0000111 L11.1479,14.0000111 L11.84,5 Z M9,2 L7,2 L7,3 L9,3 L9,2 Z"/></svg>';const ACT={};
function seed(){let n=0;const L=[];
 return{act:{...ACT},cl:seedCL(),clv:1,sp:.3,rp:1,b:8,otp:.25,nd:.1,ld:true,ldm:1,p1:0,p2:15,dd:true,sss:.05,ph:.025,phm:250,pi:200,hmo:180.32,od:{'2026-08-01':[{n:'Uniform',a:365}],'2026-09-01':[{n:'Other deduction',a:76.44}]},
 rt:[],
 hol:[['2026-08-21','Ninoy Aquino Day','Special'],['2026-08-31','National Heroes Day','Regular'],['2026-11-01','All Saints’ Day','Special'],['2026-11-02','All Souls’ Day','Special'],['2026-11-16','ASEAN Summit (NCR) · Day 1','Special'],['2026-11-17','ASEAN Summit (NCR) · Day 2','Special'],['2026-11-18','ASEAN Summit (NCR) · Day 3','Special'],['2026-11-30','Bonifacio Day','Regular'],['2026-12-08','Immaculate Conception','Special'],['2026-12-24','Christmas Eve','Special'],['2026-12-25','Christmas Day','Regular'],['2026-12-30','Rizal Day','Regular'],['2026-12-31','Last Day of the Year','Special']].map(a=>({d:a[0],n:a[1],t:a[2]})),
 sh:L.map(a=>({id:++n,d:`2026-${P2(a[0])}-${P2(a[1])}`,h:a[2]??6,s:a[3]||'',f:a[4]||'',i:a[5]??null,o:a[6]??null}))}}
function norm(o){if(!o.asean){o.asean=1;o.hol=o.hol||[];[['2026-11-16','ASEAN Summit (NCR) · Day 1'],['2026-11-17','ASEAN Summit (NCR) · Day 2'],['2026-11-18','ASEAN Summit (NCR) · Day 3']].forEach(a=>{if(!o.hol.some(h=>h.d===a[0]))o.hol.push({d:a[0],n:a[1],t:'Special'})})}if(o.dd==null)o.dd=true;if(o.sss==null)o.sss=.05;if(o.ph==null)o.ph=.025;if(o.phm==null)o.phm=250;if(o.pi==null)o.pi=200;if(o.hmo==null)o.hmo=180.32;if(!o.od)o.od={'2026-08-01':[{n:'Uniform',a:365}],'2026-09-01':[{n:'Other deduction',a:76.44}]};return o}
function loadLegacy(){try{const j=localStorage.getItem(K);if(j){const o=JSON.parse(j);o.act=o.act||{};o.cl=o.cl||[];if(o.otp==null)o.otp=.25;if(o.nd==null)o.nd=.1;if(o.ld==null||!o.ldm){o.ld=true;o.ldm=1}o.clv=1;return norm(o)}}catch(e){}return null}
function save(){if(window.WTSync)WTSync.queue()}
const rateFor=d=>{const a=[...S.rt].sort((x,y)=>x.d<y.d?-1:1);let r=a[0]?a[0].r:0;a.forEach(x=>{if(x.d<=d)r=x.r});return r};
function per(cs){const[y,m,d]=cs.split('-').map(Number),f=d===1,last=new Date(Date.UTC(y,m,0)).getUTCDate();
 return{end:`${y}-${P2(m)}-${f?15:last}`,pay:f?(S.p1?`${y}-${P2(m)}-${P2(S.p1)}`:new Date(Date.UTC(y,m,0)).toISOString().slice(0,10)):new Date(Date.UTC(y,m,S.p2)).toISOString().slice(0,10)}}
function calc(x){const rate=rateFor(x.d),h=x.i!=null&&x.o!=null?(x.o-x.i+24)%24:(+x.h||0),ho=S.hol.find(a=>a.d===x.d);
 const t=x.f==='N'?'':x.f==='S'?'S':x.f==='R'?'R':ho?(ho.t==='Regular'?'R':'S'):'';
 const base=h*rate,prem=rate*S.b*(t==='R'?S.rp:t==='S'?S.sp:0),[y,m,d]=x.d.split('-').map(Number);
 const k=+x.k||0,ded=k*rate,ndH=(()=>{if(x.i==null||x.o==null)return 0;const s=x.i,e=s+h+(+x.ot||0);let n=0;[[-2,6],[22,30]].forEach(w=>{n+=Math.max(0,Math.min(e,w[1])-Math.max(s,w[0]))});return +n.toFixed(4)})(),ndPay=ndH*rate*(S.nd||0),ot=+x.ot||0,otPay=ot*rate*(1+(S.otp||0)),lt=x.ai!=null&&x.i!=null?(()=>{let d=x.ai-x.i*60;if(d<-720)d+=1440;return d>0?d:0})():0,latePay=S.ld?lt/60*rate:0,ph=h-k+ot-(S.ld?lt/60:0);return{...x,rate,h,k,ded,ot,otPay,ndH,ndPay,lt,latePay,ph,t,base,prem,tot:base+prem-ded+otPay+ndPay-latePay,cs:`${y}-${P2(m)}-${d<=15?'01':'16'}`}}
let GR={};const r2=n=>Math.round((n+Number.EPSILON)*100)/100;
const basicOf=a=>(a||[]).filter(r=>!r.t).reduce((s,r)=>s+r.base-r.ded-r.latePay,0);
const phC=b=>Math.min(S.ph*100000,Math.max(S.phm,r2(S.ph*b)));
function dedFor(cs,gross){const a=GR[cs]||[],f=cs.slice(8)==='01',b1=basicOf(GR[cs.slice(0,7)+'-01']),b=basicOf(a),msc=Math.max(0,Math.min(35000,Math.round(b/500)*500)),
 sss=r2(msc*S.sss),ph=f?phC(b1):Math.max(0,r2(phC(b1+b)-phC(b1))),pi=f?S.pi:0,od=(S.od&&S.od[cs])||[],odT=od.reduce((t,x)=>t+x.a,0),tot=r2(sss+ph+pi+S.hmo+odT);
 return{b,msc,sss,ph,pi,hmo:S.hmo,od,odT,tot,net:gross-tot,f}}
const sum=a=>a.reduce((s,r)=>s+r.tot,0),hrs=a=>a.reduce((s,r)=>s+r.ph,0);
function render(){S.sh.forEach(r=>{if(r.col==null)r.col=1});$('norate').hidden=S.rt.length>0;$('ld').value=S.ld?'1':'0';$('d_on').value=S.dd?'1':'0';syncSt();renderCl();$('bkd').textContent=S.bk?'Last backup: '+fd(S.bk):'No backup yet. Download one to keep your history safe.';
 const rows=S.sh.map(calc).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0),G={};
 rows.forEach(r=>(G[r.cs]=G[r.cs]||[]).push(r));GR=G;
 const t=new Date(),td=`${t.getFullYear()}-${P2(t.getMonth()+1)}-${P2(t.getDate())}`,cs0=td.slice(0,8)+(+td.slice(8)<=15?'01':'16');
 const[y,m]=td.split('-').map(Number),pm=m===1?`${y-1}-12`:`${y}-${P2(m-1)}`,cand=[pm+'-16',td.slice(0,7)+'-01',td.slice(0,7)+'-16'];
 const np=cand.find(c=>per(c).pay>=td)||cand[2],pp=per(np);
 $('tdy').textContent=md(td);$('cur').textContent=M(sum(G[cs0]||[]));$('curp').textContent=`${md(cs0)} – ${md(per(cs0).end)}`;
 $('np').textContent=fd(pp.pay).replace(/, \d{4}/,'');$('npa').innerHTML=`<b class="exa">${M(sum(G[np]||[]))}</b>`+`<span class="for"><i>Expected for </i>${md(np)} – ${md(per(np).end)}</span>`;
 if($('cbar')&&$('cday')&&$('cleft')){const t=document.querySelector('.top'),n=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5),left=n(td,pp.pay);const len=n(cs0,per(cs0).end)+1,day=Math.min(len,n(cs0,td)+1),bar=$('cbar');t.style.setProperty('--p',day/len);$('cday').textContent=`Day ${day} of ${len} in this cut-off`;bar.setAttribute('aria-valuemax',len);bar.setAttribute('aria-valuenow',day);bar.setAttribute('aria-valuetext',$('cday').textContent);$('cleft').textContent=left<=0?'Payday today':left===1?'1 day to go':left+' days to go'}
 $('list').innerHTML=Object.keys(G).sort().reverse().map(cs=>{const p=per(cs),a=G[cs];
  return `<button type="button" class="sm cocard" data-cs="${cs}" onclick="openCo('${cs}')" aria-label="Open cut-off ${coTitle(cs)}">${IC.cal}<div class="sx"><b>${coTitle(cs)}</b><small>Payday: ${md(p.pay)} · ${a.length} day${a.length===1?'':'s'} · ${+hrs(a).toFixed(2)} hrs</small></div><span class="pill">${M(sum(a))}${CO_GO}</span></button>`}).join('')||'<div class="card">No shifts yet.</div>';
 renderCo();
 if(editId){const r=rows.find(x=>x.id===editId);if(r){$('ed_i').value=r.i==null?'':r.i;$('ed_o').value=r.o==null?'':r.o;$('ed_s').value=r.s;$('ed_f').value=r.f;$('eot').value=r.ot||0;edT(false)}}
 const rs_=[...S.rt].sort((a,b)=>a.d<b.d?-1:1),cur=rs_.filter(r=>r.d<=td).pop();
 $('rt').innerHTML=rs_.map(r=>`<div class="li"><div class="dt"><b>${md(r.d)}</b><small>${r.d.slice(0,4)}</small></div><div class="nm">PHP ${r.r} per hour<small style="display:block">Effective from ${fd(r.d)}</small></div>${r===cur?'<span class="tg sp">Current</span>':''}<button class="x" onclick="delRate('${r.d}')" aria-label="Delete">✕</button></div>`).join('');
 $('hc').textContent=S.hol.length;
 $('rv').textContent=cur?`PHP ${cur.r} per hour now`:'No rate set yet';$('pr').textContent=`Special +${Math.round(S.sp*100)}% · Regular +${Math.round(S.rp*100)}% · Paydays ${S.p1?S.p1+'th':'month-end'} & ${S.p2}th`;
 const nh=[...S.hol].filter(x=>x.d>=td).sort((a,b)=>a.d<b.d?-1:1)[0];$('hv').textContent=nh?`Next: ${md(nh.d)} · ${nh.n}`:'No upcoming holidays';
 $('hl').innerHTML=[...S.hol].sort((a,b)=>a.d<b.d?-1:1).map(x=>`<div class="li${x.d<td?' past':''}"><div class="dt"><b>${md(x.d)}</b><small>${x.d.slice(0,4)}</small></div><div class="nm">${esc(x.n)}<small style="display:block">${wd(x.d)}</small></div><span class="tg ${x.t==='Regular'?'rg':'sp'}">${x.t}</span><button class="x" onclick="delHol('${x.d}')" aria-label="Delete">✕</button></div>`).join('')||'<small>No holidays yet.</small>';
 [['sp',S.sp*100],['rp',S.rp*100],['b',S.b],['otp',S.otp*100],['nd',+(S.nd*100).toFixed(2)],['p1',S.p1],['p2',S.p2],['d_sss',S.sss*100],['d_ph',S.ph*100],['d_phm',S.phm],['d_pi',S.pi],['d_hmo',S.hmo]].forEach(a=>{if(document.activeElement!==$(a[0]))$(a[0]).value=+a[1].toFixed(2)});
}
function draft(){const d=$('fd').value,i=$('fi').value,o=$('fo').value;const both=i!==''&&o!=='';
 $('fh').disabled=both;if(both)$('fh').value=((+o-+i+24)%24);
 if(!d){$('pv').textContent='';return}
 const x=calc({d,i:both?+i:null,o:both?+o:null,ai:both&&$('fa').value?tm($('fa').value):null,h:+$('fh').value||0,k:+$('fk').dataset.v||0,ot:+$('fot').value||0,f:$('ff').value});
 $('pv').textContent=x.h?`${x.h} hrs × PHP ${x.rate} = ${M(x.base)}`+(x.prem?` + holiday ${M(x.prem)}`:'')+(x.ded?` − break ${M(x.ded)}`:'')+(x.ot?` + overtime ${x.ot}h ${M(x.otPay)}`:'')+(x.ndPay?` + night diff ${+x.ndH.toFixed(2)}h ${M(x.ndPay)}`:'')+(x.lt?` · Late ${fmtMin(x.lt)}${S.ld?` − ${M(x.latePay)}`:''}`:'')+` → ${M(x.tot)} (${wd(d)}, pay on ${fd(per(x.cs).pay)})`:'Choose Time In and Time Out, or type the hours.'}
async function add(){const d=$('fd').value;if(!d)return toast('Pick a date first.','','err');
 if(!$('fs').value)return toast('Select a station first.','Choose where you worked before adding the shift.','err');if(!stVal('fs'))return toast('Type the station name','Enter the name of the other station.','err');
 if($('fi').value===''||$('fo').value==='')return toast('Pick Time In and Time Out.','Both times are required to add a shift.','err');
 const i=$('fi').value,o=$('fo').value,x={id:Date.now(),d,i:i===''?null:+i,o:o===''?null:+o,h:+$('fh').value||0,k:+$('fk').dataset.v||0,ot:+$('fot').value||0,s:stVal('fs'),f:$('ff').value};
 if(x.i==null||x.o==null){x.i=x.o=null;if(!x.h)return toast('Pick Time In and Time Out, or type the hours.','','err')}
 const av=$('fa').value;if(av){if(x.i==null)return toast('Pick Time In and Time Out first','Actual time in needs a scheduled time','err');x.ai=tm(av)}if(x.k>=(x.i!=null?(x.o-x.i+24)%24:x.h))return toast('Break is too long','The break must be shorter than the shift','err');if(S.sh.some(a=>a.d===d)&&!await ask('Already logged',`You already have a shift on ${fd(d)}. Add another one?`,'Add anyway',false))return;regSt(x.s);S.sh.push(x);save();shiftToast(x);$('fi').value=$('fo').value=$('fh').value=$('fs').value=$('ff').value='';syncSt();stOther('fs');pickK('fk',0);$('fot').value='0';$('fa').value='';
 const n=new Date(d+'T00:00:00');n.setDate(n.getDate()+1);$('fd').value=`${n.getFullYear()}-${P2(n.getMonth()+1)}-${P2(n.getDate())}`;draft();render()}
const stOpt='<option value="">-</option><option>Cashier</option><option value="Guest Ambassador">Guest Ambassador (G.A)</option><option>Expediter</option>',
 fOpt='<option value="">Auto (from holiday calendar)</option><option value="S">Special day (+30%)</option><option value="R">Regular holiday (double pay)</option><option value="N">No holiday pay</option>';
const tm=v=>v?+v.slice(0,2)*60+ +v.slice(3,5):null,tstr=m=>m==null?'':P2(Math.floor(m/60))+':'+P2(m%60),hmt=m=>`${Math.floor(m/60)%12||12}:${P2(m%60)} ${m%1440<720?'AM':'PM'}`,fmtMin=m=>m>=60?`${Math.floor(m/60)} hr${m%60?' '+m%60+' min':''}`:`${m} min`;
const otOpts=Array.from({length:6},(_,v)=>`<option value="${v}">${v?v+(v>1?' hrs':' hr'):'No overtime'}</option>`).join('');
const seg=(id,v)=>[[0,'No break'],[1,'1 hr'],[2,'2 hrs']].map(([k,t])=>`<button type="button" data-k="${k}" class="${k===v?'on':''}" onclick="pickK('${id}',${k})">${t}</button>`).join('');
function pickK(id,k){$(id).dataset.v=k;$(id).querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.k===k));if(id==='fk')draft()}
function edBox(r){return `<div class="ed"><div class="g"><div class="w"><label>Date</label><input type="date" id="ed_d" value="${r.d}"></div><div><label>Time In</label><select id="ed_i" oninput="edT(true)">${opts}</select></div><div><label>Time Out</label><select id="ed_o" oninput="edT(false)">${opts}</select></div><div class="w"><label>Actual time in (optional)</label><input type="time" id="ea" value="${tstr(r.ai)}"></div><div><label>Hours (auto from times)</label><input type="number" id="ed_h" step="0.25" min="0" value="${r.h}"></div><div><label>Station</label><select id="ed_s" onchange="stOther('ed_s')">${stOpts(r.s)}</select><input id="ed_s_o" maxlength="30" placeholder="Station name" style="display:none;margin-top:8px"></div><div class="w"><label>Holiday pay</label><select id="ed_f">${fOpt}</select></div><div class="w"><label>Break time (deducted from pay)</label><div class="seg" id="ek" data-v="${r.k||0}">${seg('ek',r.k||0)}</div></div><div class="w"><label>Overtime (extra time you stayed)</label><select id="eot">${otOpts}</select></div><button onclick="saveEdit(${r.id})">Save changes</button><button class="c" onclick="edit(null)">Cancel</button></div></div>`}
function edT(st){const i=$('ed_i').value,o=$('ed_o').value,both=i!==''&&o!=='';$('ed_h').disabled=both;if(both)$('ed_h').value=(+o-+i+24)%24;
 }
function edit(id){editId=id;render()}
function saveEdit(id){const x=S.sh.find(a=>a.id===id),d=$('ed_d').value;if(!d)return toast('Pick a date.','','err');
 const i=$('ed_i').value,o=$('ed_o').value,both=i!==''&&o!=='',h=+$('ed_h').value||0;
 if(!both&&!h)return toast('Pick Time In and Time Out, or type the hours.','','err');
 const ea=$('ea').value;if(ea&&!both)return toast('Pick Time In and Time Out first','Actual time in needs a scheduled time','err');const sNew=stVal('ed_s');if($('ed_s').value==='__other'&&!sNew)return toast('Type the station name','Enter the name of the other station.','err');const kk=+$('ek').dataset.v||0;if(kk>=(both?(+o-+i+24)%24:h))return toast('Break is too long','The break must be shorter than the shift','err');Object.assign(x,{d,ai:both?tm(ea):null,k:kk,ot:+$('eot').value||0,i:both?+i:null,o:both?+o:null,h:both?(+o-+i+24)%24:h,s:sNew,f:$('ed_f').value});regSt(sNew);delete x.off;delete x.dec;delete x.col;delete x.dt;delete x.abs;
 editId=null;save();if(openCs){const nc=calc(x).cs;if(nc!==openCs){openCs=nc}}render();toast('Shift updated',`${wd(x.d)} ${md(x.d)} · ${M(calc(x).tot)}`);}
const sv=(p,x='')=>`<svg class="i" viewBox="0 0 24 24" ${x}>${p}</svg>`;
const IC={cal:sv('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/>'),
 clk:sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),bc:sv('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 011-1h4a1 1 0 011 1v2M3 13h18"/>'),
 ut:sv('<path d="M7 3v8M4 3v5a3 3 0 006 0V3M7 11v10M17 3c-2 2-3 5-3 8h3v10"/>'),chv:sv('<path d="M6 9l6 6 6-6"/>'),
 ok:sv('<circle cx="12" cy="12" r="11" fill="#2e9e5b" stroke="none"/><path d="M7 12.5l3.2 3.2L17 9" stroke="#fff"/>'),
 bad:sv('<circle cx="12" cy="12" r="11" fill="#d64545" stroke="none"/><path d="M12 7v6M12 17h.01" stroke="#fff"/>'),
 nil:sv('<circle cx="12" cy="12" r="11" fill="#777" stroke="none"/><path d="M12 7v10M7 12h10" stroke="#fff"/>')};
const exH=r=>+r.ot||0;
const bdg=r=>{const e=exH(r),a=(r.t?`<i class="b">+${Math.round((r.t==='R'?S.rp:S.sp)*100)}%</i>`:'')+(r.k?`<i class="b bk">Break −${r.k}h</i>`:'')+(r.lt?`<i class="b lt">Late ${fmtMin(r.lt)}</i>`:'')+(r.ndH&&S.nd?`<i class="b nd">Night +${+r.ndH.toFixed(2)}h</i>`:'')+(e?`<i class="b ex">Overtime +${e}h</i>`:'');return a?`<div class="bg">${a}</div>`:''};
const statBar=a=>{const e=a.reduce((s,r)=>s+exH(r),0);return `<div class="st3"><div><small>Paid hours</small><b>${+hrs(a).toFixed(2)} hrs</b></div><div><small>Days worked</small><b>${a.length}</b></div><div><small>Overtime</small><b>${e?'+'+ +e.toFixed(2)+'h':'None'}</b></div></div>`};
const rt3=n=>'PHP '+(+n.toFixed(3));
const bdBox=r=>{const L=[[`Basic pay · ${+r.h.toFixed(2)} hrs × ${rt3(r.rate)}`,N(r.base)]];
 if(r.prem)L.push([`Holiday pay (+${Math.round((r.t==='R'?S.rp:S.sp)*100)}%)`,'+'+N(r.prem)]);
 if(r.k)L.push([`Break · ${r.k} hr${r.k>1?'s':''} × ${rt3(r.rate)}`,'−'+N(r.ded)]);
 if(r.ot)L.push([`Overtime · ${r.ot} hr${r.ot>1?'s':''} × ${rt3(r.rate)} (+${Math.round((S.otp||0)*100)}%)`,'+'+N(r.otPay)]);
 if(r.ndPay)L.push([`Night differential · ${+r.ndH.toFixed(2)} hr${r.ndH!==1?'s':''} × ${rt3(r.rate)} (+${Math.round((S.nd||0)*100)}%)`,'+'+N(r.ndPay)]);
 if(r.lt)L.push([`Late · ${fmtMin(r.lt)} (in at ${hmt(r.ai)}, expected ${hs(r.i)})`,S.ld?'−'+N(r.latePay):'not deducted']);
 return `<div class="bd" data-bx="${r.id}">${L.map(x=>`<div><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}<div class="tot"><span>Total · ${wd(r.d)} ${md(r.d)}</span><b>${M(r.tot)}</b></div></div>`};
const bdSum=(a,cs)=>{const s=k=>a.reduce((t,r)=>t+(r[k]||0),0),q=n=>+(+n).toFixed(2),H=n=>`${q(n)} ${q(n)===1?'hr':'hrs'}`,
 nR=a.filter(r=>r.t==='R').length,nS=a.filter(r=>r.t==='S').length,hl=[nR?`${nR} regular`:'',nS?`${nS} special`:''].filter(Boolean).join(', '),lm=Math.round(s('lt')),
 L=[[`Basic pay · ${a.length} day${a.length>1?'s':''} · ${H(s('h'))}`,N(s('base'))]];
 if(s('prem'))L.push([`Holiday pay · ${hl}`,'+'+N(s('prem'))]);if(s('ded'))L.push([`Break deductions · ${H(s('k'))}`,'−'+N(s('ded'))]);if(s('otPay'))L.push([`Overtime pay · ${H(s('ot'))}`,'+'+N(s('otPay'))]);if(s('ndPay'))L.push([`Night differential · ${H(s('ndH'))}`,'+'+N(s('ndPay'))]);if(s('latePay'))L.push([`Late deductions · ${lm} min`,'−'+N(s('latePay'))]);
 const row=x=>`<div><span>${x[0]}</span><b>${x[1]}</b></div>`,g=sum(a);
 if(!S.dd)return `<div class="bd sum"><b class="bt">Cut-off summary</b>${L.map(row).join('')}<div class="tot"><span>Cut-off total</span><b>${M(g)}</b></div></div>`;
 const d=dedFor(cs,g),pct=x=>+(x*100).toFixed(2),D=[];
 D.push([`SSS · ${pct(S.sss)}% of ${N(d.msc)} MSC`,'−'+N(d.sss)]);
 D.push([d.f?`PhilHealth · ${pct(S.ph)}% (min ${N(S.phm)})`:`PhilHealth · ${pct(S.ph)}% of month basic, less 1st half`,'−'+N(d.ph)]);
 if(d.pi)D.push(['Pag-IBIG','−'+N(d.pi)]);
 if(d.hmo)D.push(['HMO','−'+N(d.hmo)]);
 const od=d.od.map((x,i)=>`<div><span>${esc(x.n)}</span><b>−${N(x.a)} <button class="x" onclick="delOd('${cs}',${i})" aria-label="Remove">✕</button></b></div>`).join('');
 return `<div class="bd sum"><b class="bt">Cut-off summary</b>${L.map(row).join('')}<div class="tot"><span>Gross pay</span><b>${M(g)}</b></div>
 <b class="bt" style="margin-top:10px">Deductions</b>${D.map(row).join('')}${od}
 <div style="display:grid;grid-template-columns:1.4fr 1fr auto;gap:6px;margin-top:6px"><input id="odn_${cs}" placeholder="Other (e.g. Uniform)"><input id="oda_${cs}" type="number" step="0.01" placeholder="PHP"><button onclick="addOd('${cs}')" style="width:auto;padding:9px 14px">Add</button></div>
 <div class="tot"><span>Total deductions</span><b>−${N(d.tot)}</b></div><div class="tot"><span>Net pay</span><b>${M(d.net)}</b></div><small style="margin-top:6px">Deductions use basic pay only (holiday, overtime and night diff excluded).</small></div>`};
function addOd(cs){const n=$('odn_'+cs).value.trim()||'Other deduction',a=parseFloat($('oda_'+cs).value);if(!(a>0))return toast('Enter an amount','','err');S.od=S.od||{};(S.od[cs]=S.od[cs]||[]).push({id:newId(),n,a});save();render();toast('Deduction added',`${n} · ${M(a)}`)}
function delOd(cs,i){const x=(S.od[cs]||[])[i];if(!x)return;S.od[cs].splice(i,1);save();render();toast('Deduction removed',x.n)}
const IC2={st:{'Cashier':sv('<g transform="scale(.5)" fill="none" stroke="currentColor" stroke-width="3"><path stroke-linecap="round" stroke-linejoin="round" d="M19 32h10v9H19z"/><rect width="38" height="24" x="5" y="8" rx="2"/><path stroke-linecap="round" stroke-linejoin="round" d="M22 27h4M14 41h20"/></g>'),'Guest Ambassador':sv('<circle cx="12" cy="12" r="9"/><path d="M8 14c1 1.5 2.5 2.2 4 2.2s3-.7 4-2.2M9 9.5h.01M15 9.5h.01"/>'),'Expediter':sv('<path d="M3.741 20.966C2.643 20.672 2.796 19.079 4 19h16c.543.036 1 .428 1 1s-.457.964-1 1H4ZM13 6.036c.909.115 1.773.302 2.615.678c3.06 1.365 5.053 4.577 4.907 7.926c-.055 1.246-.4 2.184-.814 3.36H4.292c-.414-1.176-.759-2.114-.814-3.36c-.146-3.349 1.847-6.561 4.907-7.926c.842-.376 1.706-.563 2.615-.678V5h-1l-.259-.034C8.899 4.74 8.745 3.57 9.5 3.134c.175-.101.302-.121.5-.134h4l.259.034c.842.226.996 1.396.241 1.832c-.398.23-1.148.134-1.5.134ZM5.718 16h12.564c.254-.978.324-1.961.119-2.958c-.475-2.318-2.275-4.246-4.571-4.84c-.668-.172-1.352-.216-2.039-.202c-.724.015-1.429.112-2.116.353c-2.397.839-4.098 3.153-4.198 5.689c-.026.67.073 1.312.241 1.958"/>','fill="currentColor" stroke="none"')},cash:`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path fill-rule="evenodd" clip-rule="evenodd" d="M11.8445 21.6618C8.15273 21.6618 5 21.0873 5 18.7865C5 16.4858 8.13273 14.3618 11.8445 14.3618C15.5364 14.3618 18.6891 16.4652 18.6891 18.766C18.6891 21.0658 15.5564 21.6618 11.8445 21.6618Z"/><path fill-rule="evenodd" clip-rule="evenodd" d="M11.8372 11.1735C14.26 11.1735 16.2236 9.2099 16.2236 6.78718C16.2236 4.36445 14.26 2.3999 11.8372 2.3999C9.41452 2.3999 7.44998 4.36445 7.44998 6.78718C7.4418 9.20172 9.3918 11.1654 11.8063 11.1735C11.8172 11.1735 11.8272 11.1735 11.8372 11.1735Z"/></svg>`,usr:sv('<circle cx="12" cy="7.5" r="4"/><path d="M4 21a8 8 0 0116 0z"/>','fill="currentColor" stroke="none"'),
 tag:sv('<path d="M3 12V4a1 1 0 011-1h8l9 9-9 9z"/><circle cx="8" cy="8" r="1.4"/>'),
 cup:sv('<path d="M5 9h11v5a5 5 0 01-5 5h-1a5 5 0 01-5-5z"/><path d="M16 10h1.5a2 2 0 010 4H16M8 3.5v2M12 3.5v2"/>'),
 alm:sv('<circle cx="12" cy="13" r="7"/><path d="M12 9.5V13l2.5 1.5M4.5 4.5l-2 2M19.5 4.5l2 2"/>'),
 coin:sv('<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>')};
const IHP='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="m16 0c8.836556 0 16 7.163444 16 16s-7.163444 16-16 16-16-7.163444-16-16 7.163444-16 16-16zm0 2c-7.7319865 0-14 6.2680135-14 14s6.2680135 14 14 14 14-6.2680135 14-14-6.2680135-14-14-14zm0 18.5c.7731986 0 1.4.6268014 1.4 1.4s-.6268014 1.4-1.4 1.4-1.4-.6268014-1.4-1.4.6268014-1.4 1.4-1.4zm0-11.5c2.209139 0 4 1.790861 4 4 0 1.8635652-1.2743978 3.429479-2.9992387 3.8737865l-.0007613 1.1262135c0 .5522847-.4477153 1-1 1s-1-.4477153-1-1v-2c0-.5522847.4477153-1 1-1 1.1045695 0 2-.8954305 2-2s-.8954305-2-2-2-2 .8954305-2 2c0 .5522847-.4477153 1-1 1s-1-.4477153-1-1c0-2.209139 1.790861-4 4-4z"/></svg>';
const bdRow=r=>`<div class="bdr"><button class="bdt${bx.has(r.id)?' on':''}" onclick="togBx(${r.id})">${bx.has(r.id)?'Hide breakdown':'Pay breakdown'}</button></div>`;
function togBx(id){bx.has(id)?bx.delete(id):bx.add(id);render()}
function togBd(cs){bd.has(cs)?bd.delete(cs):bd.add(cs);render()}
const BUILT=['Cashier','Guest Ambassador','Expediter'];
function stOpts(cur){const l=(S.stns||[]).slice();if(cur&&!BUILT.includes(cur)&&!l.includes(cur))l.push(cur);return '<option value="">-</option><option>Cashier</option><option value="Guest Ambassador">Guest Ambassador (G.A)</option><option>Expediter</option>'+l.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join('')+'<option value="__other">+ Add new station…</option>'}
function stOther(id){const o=$(id+'_o');if(!o)return;const on=$(id).value==='__other';o.style.display=on?'block':'none';const a=$(id+'_a');if(a)a.style.display=on?'block':'none';if(on)o.focus()}
function stVal(id){const v=$(id).value;if(v!=='__other')return v;const n=$(id+'_o').value.trim().slice(0,30);if(!n)return '';const m=BUILT.concat(S.stns||[]).find(x=>x.toLowerCase()===n.toLowerCase());return m||n}
function regSt(n){if(!n||BUILT.includes(n))return;S.stns=S.stns||[];if(!S.stns.some(x=>x.toLowerCase()===n.toLowerCase()))S.stns.push(n)}
function syncSt(){const f=$('fs'),h=stOpts();if(f.dataset.o!==h){const v=f.value;f.innerHTML=h;f.dataset.o=h;f.value=v}}
let openCs=null,coT=null;
const CO_GO='<svg class="i go" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
const coTitle=cs=>`${md(cs)} – ${+per(cs).end.slice(8)}, ${cs.slice(0,4)}`;
function coHTML(cs,a){const p=per(cs);
 return `<div class="co cod" data-cs="${cs}"><div class="sm cohd">${IC.cal}<div class="sx"><b>${coTitle(cs)}</b><small>Payday: ${md(p.pay)} · ${a.length} day${a.length===1?'':'s'} · ${+hrs(a).toFixed(2)} hrs</small></div><span class="pill">${M(sum(a))}</span></div>${statBar(a)}<div class="dhr"><div class="dh">Details</div><div class="dhb">${shAllBtn(a,cs)}<button class="bdb${bd.has(cs)?' on':''}" onclick="togBd('${cs}')">${bd.has(cs)?'Hide summary':'Cut-off summary'}</button></div></div>`
 +a.slice().reverse().map(r=>r.id===editId?edBox(r):rowH(r)+(bx.has(r.id)?bdBox(r):'')).join('')+(bd.has(cs)?bdSum(a,cs):'')+actBox(cs,sum(a))+`</div>`}
function renderCo(){if(!openCs)return;const a=GR[openCs];if(!a||!a.length){closeCo();return}$('cob').innerHTML=coHTML(openCs,a)}
function openCo(cs){if(!GR[cs])return;const o=$('codet');clearTimeout(coT);openCs=cs;bd.delete(cs);GR[cs].forEach(r=>{const x=S.sh.find(q=>q.id===r.id);if(x)x.col=1});save();render();o.scrollTop=0;o.inert=false;o.setAttribute('aria-hidden','false');
 void o.offsetWidth;o.classList.add('shown');o.classList.add('enter');clearTimeout(o._et);o._et=setTimeout(()=>o.classList.remove('enter'),1000);document.documentElement.classList.add('co-open');document.body.classList.add('co-open');
 try{if(!(history.state&&history.state.co))history.pushState({co:1},'')}catch(e){}
 setTimeout(()=>{if(openCs===cs){const b=o.querySelector('.cod-back');if(b)b.focus({preventScroll:true})}},340)}
function closeCo(fromPop){const o=$('codet');if(!o.classList.contains('shown'))return;const cs=openCs;openCs=null;editId=null;
 o.classList.remove('shown');document.documentElement.classList.remove('co-open');document.body.classList.remove('co-open');o.setAttribute('aria-hidden','true');o.inert=true;
 clearTimeout(coT);coT=setTimeout(()=>{if(!openCs)$('cob').innerHTML=''},560);
 if(!fromPop){try{if(history.state&&history.state.co)history.back()}catch(e){}}
 if(cs){const c=document.querySelector('#list .cocard[data-cs="'+cs+'"]');if(c)c.focus({preventScroll:true})}}
try{if(history.state&&history.state.co)history.replaceState(null,'')}catch(e){}
addEventListener('popstate',()=>{if($('codet').classList.contains('shown'))closeCo(true)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('codet').classList.contains('shown')&&!$('mo').classList.contains('on')&&!document.querySelector('.cs-ov'))closeCo()});
const DOF_SV={help:`<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.838 17.638q.362-.363.362-.888t-.362-.888t-.888-.362t-.887.363t-.363.887t.363.888t.887.362t.888-.363M11.05 14.15h1.85q0-.825.188-1.3t1.062-1.3q.65-.65 1.025-1.238T15.55 8.9q0-1.4-1.025-2.15T12.1 6q-1.425 0-2.312.75T8.55 8.55l1.65.65q.125-.45.563-.975T12.1 7.7q.8 0 1.2.438t.4.962q0 .5-.3.938t-.75.812q-1.1.975-1.35 1.475t-.25 1.825M12 22q-2.075 0-3.9-.787t-3.175-2.138T2.788 15.9T2 12t.788-3.9t2.137-3.175T8.1 2.788T12 2t3.9.788t3.175 2.137T21.213 8.1T22 12t-.788 3.9t-2.137 3.175t-3.175 2.138T12 22m0-2q3.35 0 5.675-2.325T20 12t-2.325-5.675T12 4T6.325 6.325T4 12t2.325 5.675T12 20m0-8"/></svg>`,bed:`<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 20V8M3 15h18v5M21 15v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="12" r="1.6"/><path d="M13 3h3l-3 3h3M18.5 2h2.5l-2.5 2.5H21" stroke-width="1.3"/></svg>`,heart:`<svg class="i" viewBox="0 0 28 24" fill="none" stroke="#3a1d1d" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M9 20C3 15.5 2 12 2 9.5A4.3 4.3 0 0 1 9 6.6 4.3 4.3 0 0 1 16 9.5C16 12 15 15.5 9 20Z" fill="#f2828f"/><path d="M19 22c-4.6-3.4-5.4-6-5.4-7.9a3.3 3.3 0 0 1 5.4-2.3 3.3 3.3 0 0 1 5.4 2.3c0 1.9-.8 4.5-5.4 7.9Z" fill="#e0506a"/></svg>`,chv:`<svg class="i chv" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>`,col:`<svg viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="m10 8.1l-5.3 5.3L3.3 12l6-6h1.4l6 6l-1.4 1.4z"/></svg>`};
let dofFresh=null,dofMenu=null;
const DOF_TYPES={mall:{n:'Mall date',e:'🛍️',a:'Two cats on a mall date with bubble tea and strawberry cake'},grocery:{n:'Grocery date',e:'🛒',a:'Two cats pushing a shopping cart together in a pet store'},samgyup:{n:'Samgyup date',e:'🥓',a:'Two cats grilling samgyupsal with bubble tea'},picnic:{n:'Picnic date',e:'🧺',a:'Two cats having a picnic in the park with cake and a basket'},bike:{n:'Bike date',e:'🚲',a:'Two cats riding a bicycle together at sunset'}};
function dofRec(id){return S.sh.find(a=>a.id===id)}
function dofHTML(r){const id=r.id,m=r.dec,f=dofFresh===id?' fresh':'';if(dofFresh===id)dofFresh=null;
 if(m==='rest')return `<div class="dofw stage${f}" aria-live="polite"><img class="ofimg" src="${DOF_IMG.rest}" alt="Bambii sleeping peacefully in a cosy bedroom at night"></div>`;
 if(m==='date'&&r.dt&&DOF_TYPES[r.dt]&&DOF_IMG[r.dt])return `<div class="dofw stage${f}" aria-live="polite"><img class="ofimg" src="${DOF_IMG[r.dt]}" alt="${DOF_TYPES[r.dt].a}"></div>`;
 if(m==='date')return `<div class="dofw stage${f}" aria-live="polite"><img class="ofimg" src="${DOF_IMG.date}" alt="Two cats sharing bubble tea and strawberry cake on a cosy date"><div class="ofcap"><b>On a date with Bambii!</b></div></div>`;
 return `<div class="dofw${f}" aria-live="polite"><div class="ofq"><div class="oft">It’s my day off today!<br>What should I do?</div><img class="ofbn" src="${DOF_IMG.bunny}" alt=""></div><div class="ofbs"><button class="ofbtn rest" onclick="dofSet(${id},'rest')">${DOF_SV.bed}<span>Gonna take some rest</span>${DOF_SV.chv}</button><button class="ofbtn date" onclick="dofSet(${id},'date')">${DOF_SV.heart}<span>Go on a date with Bambii</span>${DOF_SV.chv}</button></div></div>`}
function dofSum(r){const m=r.dec;return `<div class="ofsum${m?'':' none'}">${m==='rest'?'<span class="ofsi">'+DOF_SV.bed+'</span>Taking a rest…':m==='date'?'<span class="ofsi">'+DOF_SV.heart+'</span>'+(r.dt&&DOF_TYPES[r.dt]?DOF_TYPES[r.dt].n+' with Bambii!':'On a date with Bambii!')+'':'No plan yet'}</div>`}
function dofMenuHTML(r){if(dofMenu!==r.id||r.dec!=='date')return '';return `<div class="ofmenu fresh" role="menu" aria-label="Type of date"><div class="ofml">What kind of date?</div><div class="ofog">${Object.keys(DOF_TYPES).map(k=>{const t=DOF_TYPES[k],on=r.dt===k;return `<button class="ofopt${on?' on':''}" role="menuitemradio" aria-checked="${on}" onclick="dofType(${r.id},'${k}')"><span class="ofe" aria-hidden="true">${t.e}</span><span>${t.n}</span></button>`}).join('')}</div></div>`}
function dofTog(id){dofMenu=dofMenu===id?null:id;dofRepaint(id)}
function dofType(id,k){const r=dofRec(id);if(!r||!DOF_TYPES[k])return;r.dt=k;save();dofMenu=null;dofFresh=id;dofRepaint(id)}
function dofRepaint(id){const r=dofRec(id),c=document.querySelector('.sh.off[data-id="'+id+'"]');if(!r||!c){render();return}c.outerHTML=rowOff(r);const n=document.querySelector('.sh.off[data-id="'+id+'"] .ic.hlp,.sh.off[data-id="'+id+'"] .ofbtn,.sh.off[data-id="'+id+'"] .ic.col');if(n)n.focus({preventScroll:true})}
function dofSet(id,m){const r=dofRec(id);if(!r)return;r.dec=m;save();dofFresh=id;dofRepaint(id)}
function dofCol(id){const r=dofRec(id);if(!r)return;r.col=r.col?0:1;dofMenu=null;save();dofFresh=id;dofRepaint(id)}
function rowOff(r){const c=!!r.col;return `<div class="sh off${c?' collapsed':''}" data-id="${r.id}"><div class="sd">${IC.cal}<small>${wd(r.d)}</small><b>${md(r.d)}</b>${shTgl(r)}</div><div class="sc"><div class="tr"><div class="tm">${IC.clk}<span>Day off</span></div><div class="sb">${noteBtn(r)}${(r.dec==='date'&&!c)?`<button class="ic hlp${dofMenu===r.id?' on':''}" onclick="dofTog(${r.id})" aria-haspopup="true" aria-expanded="${dofMenu===r.id}" aria-label="Choose type of date">${DOF_SV.help}</button>`:''}<button class="ic" onclick="edit(${r.id})" aria-label="Edit day off">${IE}</button><button class="ic del" onclick="del(${r.id})" aria-label="Delete day off">${IDL}</button></div></div>${dofMenuHTML(r)+dofHTML(r)}</div></div>`}
function dofFit(){document.querySelectorAll('.sh.off .ofq').forEach(q=>{const t=q.querySelector('.oft'),c=q.querySelector('.ofbn');if(!t||!c||!q.clientWidth)return;t.style.fontSize='17px';const r=document.createRange();r.selectNodeContents(t);let w=0;const l=t.getBoundingClientRect().left;[...r.getClientRects()].forEach(x=>{w=Math.max(w,x.right-l)});const av=q.clientWidth-c.offsetWidth-8;t.style.fontSize=(w>0?Math.max(9,Math.min(17,17*av/w)):17).toFixed(2)+'px'})}
(function(){const r0=render;render=function(){const v=r0.apply(this,arguments);dofFit();return v};const rp=dofRepaint;dofRepaint=function(id){rp(id);dofFit()};addEventListener('resize',dofFit);document.addEventListener('toggle',dofFit,true);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(dofFit);if(document.fonts)document.fonts.addEventListener&&document.fonts.addEventListener('loadingdone',dofFit)})();
function shLbl(r){return `${r.col?'Expand':'Collapse'} ${r.abs?'absence':r.off?'day off':'shift'} on ${wd(r.d)} ${md(r.d)}`}
function shTgl(r){return `<button type="button" class="tgl" aria-expanded="${!r.col}" aria-label="${shLbl(r)}"></button>`}
const SH_CH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('.sh[data-id]');if(!c||!c.closest('#codet'))return;const x=e.target.closest('button,a,input,select,textarea,label');if(x&&!x.classList.contains('tgl'))return;if(String(getSelection()).length)return;shTog(+c.dataset.id)});
function shAllBtn(a,cs){const all=a.length&&a.every(r=>r.col);return `<button type="button" class="bdb shall${all?' on':''}" data-cs="${cs}" onclick="shAll('${cs}')" aria-label="${all?'Expand':'Collapse'} all days in this cut-off">${SH_CH}<span>${all?'Expand all':'Collapse all'}</span></button>`}
function shSync(d){if(!d)return;const b=d.querySelector('.shall');if(!b)return;const ids=[...d.querySelectorAll('.sh[data-id]')].map(x=>+x.dataset.id),all=ids.length&&ids.every(i=>{const r=S.sh.find(x=>x.id===i);return r&&r.col});b.classList.toggle('on',!!all);b.querySelector('span').textContent=all?'Expand all':'Collapse all';b.setAttribute('aria-label',(all?'Expand':'Collapse')+' all days in this cut-off')}
function shAll(cs){const d=document.querySelector('#codet .cod[data-cs="'+cs+'"]');if(!d)return;const ids=[...d.querySelectorAll('.sh[data-id]')].map(x=>+x.dataset.id);if(!ids.length)return;const hide=ids.some(i=>{const r=S.sh.find(x=>x.id===i);return r&&!r.col});ids.forEach(i=>shTog(i,hide,1));shSync(d)}
function shTog(id,want,quiet){
 const r=S.sh.find(x=>x.id===id),el=document.querySelector('.sh[data-id="'+id+'"]');if(!r||!el)return;
 if(el._fin)el._fin();
 const hide=want==null?!r.col:!!want;if(!!r.col===hide)return;
 r.col=hide?1:0;save();
 const T=(n,v)=>n&&n.animate?n.animate(v,{duration:300,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'}):null;
 const tr=el.querySelector('.tr'),tx=[...el.querySelectorAll('.sd small,.sd b')],ic=el.querySelector('.sd .i'),rel=n=>n.getBoundingClientRect().top-el.getBoundingClientRect().top;
 const bx=el.nextElementSibling&&el.nextElementSibling.matches('.bd[data-bx="'+id+'"]')?el.nextElementSibling:null;
 const bk=()=>{const c=getComputedStyle(bx);return{height:bx.getBoundingClientRect().height+'px',paddingTop:c.paddingTop,paddingBottom:c.paddingBottom,marginTop:c.marginTop,marginBottom:c.marginBottom,borderTopWidth:c.borderTopWidth,borderBottomWidth:c.borderBottomWidth,opacity:1}};
 const sync=()=>{if(!quiet)shSync(el.closest('.cod'));if(typeof dofFit==='function')dofFit()};
 const h0=el.getBoundingClientRect().height,t0=rel(tr),x0=tx.map(rel);
 el.classList.toggle('collapsed',hide);
 const tg=el.querySelector('.tgl');tg.setAttribute('aria-expanded',String(!hide));tg.setAttribute('aria-label',shLbl(r));
 const h1=el.getBoundingClientRect().height,t1=rel(tr),x1=tx.map(rel);
 if(typeof dofFit==='function')dofFit();
 if(document.documentElement.dataset.anim==='off'||matchMedia('(prefers-reduced-motion:reduce)').matches||!el.animate||h0===h1){sync();return}
 const kb=bx?(hide?(bx.style.display='block',bk()):bk()):null;
 let xe;
 if(hide){el.classList.remove('collapsed');el.style.height=h1+'px';xe=tx.map(rel);el.style.height=''}
 else{el.style.height=h0+'px';xe=tx.map(rel);el.style.height=''}
 const Z={height:'0px',paddingTop:'0px',paddingBottom:'0px',marginTop:'0px',marginBottom:'0px',borderTopWidth:'0px',borderBottomWidth:'0px',opacity:0};
 const an=[T(el,[{height:h0+'px'},{height:h1+'px'}]),T(tr,[{transform:'translateY('+(hide?0:t0-t1)+'px)'},{transform:'translateY('+(hide?t1-t0:0)+'px)'}])];
 tx.forEach((n,i)=>an.push(T(n,[{transform:'translateY('+(hide?0:x0[i]-xe[i])+'px)'},{transform:'translateY('+(hide?x1[i]-xe[i]:0)+'px)'}])));
 if(ic)an.push(T(ic,hide?[{opacity:1},{opacity:0}]:[{opacity:0},{opacity:1}]));
 el.querySelectorAll('.chips,.sf,.dofw,.ofmenu,.abw,.tr .sb').forEach(n=>an.push(T(n,hide?[{opacity:1},{opacity:0}]:[{opacity:0},{opacity:1}])));
 if(bx)an.push(hide?T(bx,[kb,Z]):T(bx,[Z,kb]));
 el.style.overflow='hidden';if(bx)bx.style.overflow='hidden';
 const fin=()=>{if(!el._fin)return;el._fin=null;an.forEach(a=>a&&a.cancel());el.classList.toggle('collapsed',hide);el.style.overflow='';if(bx){bx.style.overflow='';bx.style.display=''}sync()};
 el._fin=fin;an[0].finished.then(fin,fin)}
function rowH(r){if(r.abs)return rowAbs(r);if(r.off)return rowOff(r);const e=exH(r),ch=[];
 if(r.t)ch.push(`<span class="chip hol">${IC2.tag}+${Math.round((r.t==='R'?S.rp:S.sp)*100)}%</span>`);
 if(r.k)ch.push(`<span class="chip">${IC2.cup}Break – ${r.k}h</span>`);
 if(e)ch.push(`<span class="chip ot">${IC.clk}Overtime +${e}h</span>`);
 if(r.ndPay)ch.push(`<span class="chip nd">${IC.clk}Night +${+r.ndH.toFixed(2)}h · +${M(r.ndPay)}</span>`);
 if(r.lt)ch.push(`<span class="chip lt">${IC2.alm}Late ${fmtMin(r.lt)}${S.ld&&r.latePay?` · −${M(r.latePay)}`:''}</span>`);
 return `<div class="sh${r.col?' collapsed':''}" data-id="${r.id}"><div class="sd">${IC.cal}<small>${wd(r.d)}</small><b>${md(r.d)}</b>${shTgl(r)}</div><div class="sc"><div class="tr">${r.s?`<div class="stn">${IC2.st[r.s]||IC2.cash}<span>${esc(r.s)}</span></div><i class="vd"></i>`:''}<div class="tm">${IC.clk}<span>${r.off?'Day off':r.i!=null?hs(r.i)+' – '+hs(r.o):'No time set'}</span></div></div>${ch.length?`<div class="chips">${ch.join('')}</div>`:''}<div class="sf">${IC2.coin}<b class="amt">${M(r.tot)}</b><span class="hr">${+r.ph.toFixed(2)} hrs</span><div class="sb">${noteBtn(r)}<button class="ic hp${bx.has(r.id)?' on':''}" onclick="togBx(${r.id})" aria-label="Pay breakdown">${IHP}</button><button class="ic" onclick="edit(${r.id})" aria-label="Edit shift">${IE}</button><button class="ic del" onclick="del(${r.id})" aria-label="Delete shift">${IDL}</button></div></div></div></div>`}
function actBox(cs,t){let net=t;try{if(S.dd)net=dedFor(cs,t).net}catch(e){}
 const v=(S.act||{})[cs],d=v==null?null:r2(v-net),ok=d!=null&&Math.abs(d)<1,bad=d!=null&&!ok;
 return `<div class="act2 ${ok?'ok':bad?'bad':''}"><div class="a2h">${ok?IC.ok:bad?IC.bad:IC.nil}<b>Actual vs computed</b></div>
 <div class="a2g"><div class="a2c"><small>Computed net pay</small><strong>${M(net)}</strong></div><div class="a2c"><label>Actual received</label><div class="av"><span>PHP</span><input type="number" inputmode="decimal" step="0.01" value="${v??''}" placeholder="0.00" onchange="setAct('${cs}',this.value)"></div></div></div>
 <div class="a2f">${d==null?'<span class="a2n">Enter what you actually received to compare it with your computed net pay.</span>':`<span class="pl">${ok?'Matches your computed pay':(d<0?'Short by ':'Over by ')+M(Math.abs(d))}</span><span class="a2d">${d>0?'+':d<0?'−':''}${N(Math.abs(d))}</span>`}</div></div>`}
function setAct(cs,v){S.act=S.act||{};if(v==='')delete S.act[cs];else S.act[cs]=+v;save();render();toast(v===''?'Actual salary cleared':'Actual salary saved','Compared with your computed pay')}
function tab(n){try{localStorage.setItem('bambi-tab',n)}catch(e){}document.querySelectorAll('.sec').forEach((e,i)=>e.classList.toggle('on',i+1===n));document.querySelectorAll('#tb button').forEach(e=>e.classList.toggle('on',+e.dataset.t===n));closeCo();scrollTo(0,0)}
async function dayOff(){const d=$('fd').value;if(!d)return toast('Pick a date first.','','err');if(S.sh.some(a=>a.d===d)&&!await ask('Already logged',`You already have a shift on ${fd(d)}. Mark it as a day off anyway?`,'Add anyway',false))return;const q={id:Date.now(),d,i:null,o:null,h:0,k:0,ot:0,s:'',f:'N',off:1};S.sh.push(q);save();toast('Day off added',`${wd(d)} ${md(d)} · ${M(0)}`);
 const n=new Date(d+'T00:00:00');n.setDate(n.getDate()+1);$('fd').value=`${n.getFullYear()}-${P2(n.getMonth()+1)}-${P2(n.getDate())}`;draft();render()}
async function absent(){const d=$('fd').value;if(!d)return toast('Pick a date first.','','err');if(S.sh.some(a=>a.d===d)&&!await ask('Already logged',`You already have a shift on ${fd(d)}. Mark it as absent anyway?`,'Add anyway',false))return;const q={id:Date.now(),d,i:null,o:null,h:0,k:0,ot:0,s:'',f:'N',abs:1};S.sh.push(q);save();toast('Absent logged',`${wd(d)} ${md(d)} · ${M(0)}`);
 const n=new Date(d+'T00:00:00');n.setDate(n.getDate()+1);$('fd').value=`${n.getFullYear()}-${P2(n.getMonth()+1)}-${P2(n.getDate())}`;draft();render()}
function rowAbs(r){return `<div class="sh off abs${r.col?' collapsed':''}" data-id="${r.id}"><div class="sd">${IC.cal}<small>${wd(r.d)}</small><b>${md(r.d)}</b>${shTgl(r)}</div><div class="sc"><div class="tr"><div class="tm">${IC.clk}<span>Absent</span></div><div class="sb">${noteBtn(r)}<button class="ic" onclick="edit(${r.id})" aria-label="Edit absence">${IE}</button><button class="ic del" onclick="del(${r.id})" aria-label="Delete absence">${IDL}</button></div></div><div class="abw"><span class="abi"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="m17.5 8.5 4.5 4.5m0-4.5-4.5 4.5"/></svg></span><div class="abt"><b>You were absent.</b><small>No pay for this day.</small></div></div></div></div>`}

async function quick(s,i,o){const d=$('fd').value;if(!d)return toast('Pick a date first.','','err');if(S.sh.some(a=>a.d===d)&&!await ask('Already logged',`You already have a shift on ${fd(d)}. Add another one?`,'Add anyway',false))return;const q={id:Date.now(),d,i,o,h:0,s,f:''};S.sh.push(q);save();shiftToast(q);
 const n=new Date(d+'T00:00:00');n.setDate(n.getDate()+1);$('fd').value=`${n.getFullYear()}-${P2(n.getMonth()+1)}-${P2(n.getDate())}`;draft();render()}
const today=()=>{const t=new Date();return `${t.getFullYear()}-${P2(t.getMonth()+1)}-${P2(t.getDate())}`};
const wi=c=>sv(`<circle cx="12" cy="12" r="11" fill="${c}" stroke="none"/><path d="M12 7v6M12 17h.01" stroke="#fff"/>`);
function ask(t,m,ok,danger=true){return new Promise(res=>{const o=$('mo'),k=$('mk'),c=$('mc');$('mi').innerHTML=wi(danger?'#d64545':'#e59a00');$('mt').textContent=t;$('mm').textContent=m;k.textContent=ok;k.className=danger?'dg':'';o.classList.add('on');
 const done=v=>{o.classList.remove('on');k.onclick=c.onclick=o.onclick=null;res(v)};k.onclick=()=>done(true);c.onclick=()=>done(false);o.onclick=e=>{if(e.target===o)done(false)}})}
let tt;function toast(t,s,k){const e=$('toast');e.className=k==='err'?'err':'';e.innerHTML=(k==='err'?IC.bad:IC.ok)+`<div><b>${esc(t)}</b><small>${esc(s||'')}</small></div>`;void e.offsetWidth;e.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('show'),2800)}
function shiftToast(x){toast('Shift added',`${x.s?x.s+' · ':''}${wd(x.d)} ${md(x.d)} · ${M(calc(x).tot)}`)}
function mark(){S.bk=today();save();render()}
function dl(){const n=`popeyes-backup-${today()}.json`;try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download=n;document.body.appendChild(a);a.click();a.remove();mark();toast('Backup downloaded',n+' · check your Downloads')}catch(e){toast('Download failed','Try "Copy backup text" instead','err')}}
async function cp(){const v=JSON.stringify(S);let ok=false;try{await navigator.clipboard.writeText(v);ok=true}catch(e){const t=document.createElement('textarea');t.value=v;document.body.appendChild(t);t.select();try{ok=document.execCommand('copy')}catch(_){}t.remove()}
 if(ok){mark();toast('Backup copied','Paste it into Notes or a chat to keep it safe')}else toast('Could not copy','Try "Download backup" instead','err')}
function pt(){pasteBox()}
async function ld(txt){let o;try{o=JSON.parse(txt);if(!Array.isArray(o.sh)||!Array.isArray(o.rt))throw 0}catch(e){return toast('Invalid backup',"That isn't a backup from this app",'err')}
 o.act=o.act||{};o.cl=o.cl||S.cl||seedCL();o.clv=1;norm(o);if(!await ask('Restore this backup?',`${o.sh.length} shifts will replace the data on this device.`,'Restore',false))return;S=o;save();render();toast('Backup restored',o.sh.length+' shifts loaded')}
function rs(f){if(!f)return;const r=new FileReader();r.onload=()=>ld(r.result);r.readAsText(f)}
let ro=false,rc=false,mv=null,dr=null,ed=null;
const grip=sv('<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="3.2"/>');
function renderCl(){const a=S.cl||[],n=a.filter(x=>x.c).length;
 $('cl').innerHTML=a.map((x,i)=>!ro&&x.id===ed?`<div class="ck ed" data-id="${x.id}"><input id="cedit" value="${esc(x.t)}" maxlength="120" aria-label="Edit item" onkeydown="if(event.key==='Enter')saveCl(${x.id});if(event.key==='Escape')cancelCl()"><button class="x ok" onclick="saveCl(${x.id})" aria-label="Save">${sv('<path d="M5 12.5l4.2 4.2L19 7"/>')}</button><button class="x" onclick="cancelCl()" aria-label="Cancel">${sv('<path d="M6 6l12 12M18 6L6 18"/>')}</button></div>`:ro?`<div class="ck ro${x.id===mv?' mv':''}" data-id="${x.id}"><span class="gr" onpointerdown="dStart(event)" aria-label="Drag to move">${grip}</span><span class="tx">${esc(x.t)}</span><button class="x" onclick="mvCl(${x.id},-1)" ${i?'':'disabled'} aria-label="Move up">${sv('<path d="M6 15l6-6 6 6"/>')}</button><button class="x" onclick="mvCl(${x.id},1)" ${i<a.length-1?'':'disabled'} aria-label="Move down">${sv('<path d="M6 9l6 6 6-6"/>')}</button></div>`
 :`<div class="ck${x.c?' on':''}" data-id="${x.id}" onclick="togCl(${x.id})"><span class="bx">${sv('<path d="M5 12.5l4.2 4.2L19 7"/>')}</span><span class="tx">${esc(x.t)}</span><button class="x" onclick="event.stopPropagation();editCl(${x.id})" aria-label="Edit item">${sv('<path d="M4 20h4L18.5 9.5a2.1 2.1 0 00-3-3L5 17v3zM13.5 8.5l3 3"/>')}</button><button class="x" onclick="event.stopPropagation();delCl(${x.id})" aria-label="Remove item">${IDL}</button></div>`).join('')||'<small>No items yet. Add one below.</small>';
 $('cpt').textContent=`${n} of ${a.length} done`;$('cpp').textContent=a.length&&n===a.length?'All set':'';$('cpb').style.width=(a.length?n/a.length*100:0)+'%';$('clr').disabled=!n||ro;
 $('rob').textContent=ro?'Done':'Reorder';$('rob').classList.toggle('on',ro);$('rob').style.display=a.length>1?'':'none';$('cph').textContent=ro?'Drag the handle or use the arrows':'Tap an item to check it off';const ei=$('cedit');if(ei){ei.focus();ei.setSelectionRange(ei.value.length,ei.value.length)}}
function editCl(id){ed=id;renderCl()}
function cancelCl(){ed=null;renderCl()}
function saveCl(id){const x=S.cl.find(a=>a.id===id);if(!x)return cancelCl();const v=$('cedit').value.trim();if(!v)return toast('Type an item first','','err');if(v===x.t)return cancelCl();if(S.cl.some(a=>a.id!==id&&a.t.toLowerCase()===v.toLowerCase()))return toast('Already on the list',`"${v}" is already in your checklist`,'err');x.t=v;ed=null;save();renderCl();toast('Item updated',`Changed to "${v}"`)}
function togRo(){ro=!ro;mv=null;ed=null;if(!ro&&rc){rc=false;toast('Order saved','Your checklist order was updated')}renderCl()}
function mvCl(id,d){const i=S.cl.findIndex(a=>a.id===id),j=i+d;if(j<0||j>=S.cl.length)return;[S.cl[i],S.cl[j]]=[S.cl[j],S.cl[i]];mv=id;rc=true;save();renderCl();const r=document.querySelector(`.ck[data-id="${id}"]`);if(r)r.scrollIntoView({block:'nearest'})}
function dStart(e){e.preventDefault();dr=e.currentTarget.closest('.ck');dr.classList.add('drag');
 const mf=ev=>dMove(ev),uf=()=>{['pointermove','pointerup','pointercancel'].forEach((t,i)=>document.removeEventListener(t,[mf,uf,uf][i]));dEnd()};
 document.addEventListener('pointermove',mf);document.addEventListener('pointerup',uf);document.addEventListener('pointercancel',uf)}
function dMove(e){if(!dr)return;for(const r of [...$('cl').children]){if(r===dr)continue;const b=r.getBoundingClientRect();if(e.clientY>b.top&&e.clientY<b.bottom){$('cl').insertBefore(dr,e.clientY<b.top+b.height/2?r:r.nextSibling);break}}}
function dEnd(){if(!dr)return;const ids=[...$('cl').children].map(r=>+r.dataset.id),old=S.cl.map(a=>a.id).join();dr=null;if(ids.join()!==old){S.cl=ids.map(i=>S.cl.find(a=>a.id===i));rc=true;save()}renderCl()}
function togCl(id){const x=S.cl.find(a=>a.id===id);if(x){x.c=!x.c;save();renderCl();if(x.c&&S.cl.every(a=>a.c))toast('All done!','Everything on your checklist is checked')}}
async function delCl(id){const x=S.cl.find(a=>a.id===id);if(!x)return;if(!await ask('Remove this item?',`"${x.t}" will be removed from your checklist.`,'Remove'))return;S.cl=S.cl.filter(a=>a.id!==id);save();renderCl();toast('Item removed',`"${x.t}" was removed from your checklist`)}
function addCl(){const v=$('cin').value.trim();if(!v)return toast('Type an item first','','err');if(S.cl.some(a=>a.t.toLowerCase()===v.toLowerCase()))return toast('Already on the list',`"${v}" is already in your checklist`,'err');S.cl.push({id:Date.now(),t:v,c:false});$('cin').value='';save();renderCl();toast('Item added',`"${v}" was added to your checklist`)}
function clearCl(){const n=S.cl.filter(a=>a.c).length;if(!n)return;S.cl.forEach(a=>a.c=false);save();renderCl();toast('Checklist cleared',`${n} item${n>1?'s were':' was'} unchecked and ready for next time`)}
async function del(id){const x=S.sh.find(a=>a.id===id);if(!x)return;if(!await ask('Delete this shift?',`${wd(x.d)} ${md(x.d)}${x.s?' · '+x.s:''} will be removed and the cut-off total will change.`,'Delete'))return;S.sh=S.sh.filter(a=>a.id!==id);save();render();toast('Shift deleted','The cut-off total was updated')}
function addRate(){const d=$('nrd').value,r=parseFloat($('nrr').value);if(!d||!r)return toast('Enter the start date and the new rate.','','err');S.rt.push({d,r});save();toast('Rate added',`PHP ${r} per hour from ${fd(d)}`);$('nrd').value=$('nrr').value='';render()}
async function delRate(d){if(S.rt.length<2)return toast('Keep at least one rate','You need an hourly rate for pay to be calculated','err');const r=S.rt.find(x=>x.d===d);if(!r||!await ask('Delete this rate?',`PHP ${r.r} per hour from ${fd(d)} will be removed and shifts will be recalculated.`,'Delete'))return;S.rt=S.rt.filter(x=>x.d!==d);save();render();toast('Rate deleted','Pay was recalculated')}
function addHol(){const d=$('nhd').value,n=$('nhn').value.trim();if(!d||!n)return toast('Enter a date and a name.','','err');S.hol.push({d,n,t:$('nht').value});save();toast('Holiday added',`${n} · ${fd(d)} (${$('nht').value})`);$('nhd').value=$('nhn').value='';render()}
async function delHol(d){const x=S.hol.find(a=>a.d===d);if(!x||!await ask('Delete this holiday?',`${x.n} (${fd(d)}) will be removed. Holiday pay on that date will no longer be added.`,'Delete'))return;S.hol=S.hol.filter(a=>a.d!==d);save();render();toast('Holiday deleted',x.n+' was removed from the calendar')}
function cfg(k,v){if(isFinite(v)){S[k]=v;save();render();toast('Setting saved','Pay and totals were recalculated')}}
async function resetAll(){if(!await ask('Reset everything?','All shifts, settings and checklist items will be erased and replaced with the starter data.','Reset'))return;S=seed();save();render();toast('Everything was reset','Starter data restored')}
S=seed();$('fk').innerHTML=seg('fk',0);$('fot').innerHTML=otOpts;
const opts='<option value="">-</option>'+Array.from({length:24},(_,h)=>`<option value="${h}">${hl(h)}</option>`).join('');
$('fi').innerHTML=$('fo').innerHTML=opts;
const t0=new Date();$('fd').value=`${t0.getFullYear()}-${P2(t0.getMonth()+1)}-${P2(t0.getDate())}`;
['fd','fi','fo','fh','ff','fot','fa'].forEach(id=>$(id).addEventListener('input',draft));
draft();render();try{const t=+localStorage.getItem('bambi-tab');if(t>1&&t<=4)tab(t)}catch(e){}

(function(){
function enh(inp){
 if(inp._tw)return;inp._tw=1;
 let v=inp.getAttribute('value')||inp.value||'';
 inp.type='hidden';
 const w=document.createElement('div');w.className='tw';
 w.innerHTML='<div><input inputmode="numeric" maxlength="2" placeholder="hh" aria-label="Hour"><span class="tl">hour</span></div><b>:</b><div><input inputmode="numeric" maxlength="2" placeholder="mm" aria-label="Minute"><span class="tl">minute</span></div><select aria-label="AM or PM"><option>AM</option><option>PM</option></select>';
 inp.after(w);
 const [H,M]=w.querySelectorAll('input'),P=w.querySelector('select');
 const draw=()=>{if(/^\d{1,2}:\d{2}/.test(v)){let [a,b]=v.split(':').map(Number);P.value=a>=12?'PM':'AM';a=a%12||12;H.value=a;M.value=String(b).padStart(2,'0')}else{H.value=M.value=''}};
 const upd=()=>{const a=parseInt(H.value,10),b=parseInt(M.value,10);
  if(a>=1&&a<=12&&b>=0&&b<=59){let x=a%12;if(P.value==='PM')x+=12;v=String(x).padStart(2,'0')+':'+String(b).padStart(2,'0')}else v=''};
 [H,M].forEach(e=>e.addEventListener('input',()=>{e.value=e.value.replace(/\D/g,'').slice(0,2);upd();if(e===H&&H.value.length===2&&+H.value>=1&&+H.value<=12)M.focus()}));
 M.addEventListener('blur',()=>{if(M.value.length===1)M.value='0'+M.value;upd()});
 P.addEventListener('change',upd);
 Object.defineProperty(inp,'value',{get(){return v},set(x){v=x||'';draw()},configurable:true});
 draw();
}
const run=r=>(r.querySelectorAll?r.querySelectorAll('input[type=time]'):[]).forEach(enh);
run(document);
new MutationObserver(m=>m.forEach(x=>x.addedNodes.forEach(n=>{if(n.nodeType===1){if(n.matches&&n.matches('input[type=time]'))enh(n);run(n)}}))).observe(document.body,{childList:true,subtree:true});
})();;
(function(){var R=document.documentElement,b=document.getElementById('thm');
function sync(){var d=R.getAttribute('data-theme')==='dark';b.checked=!d;var m=document.querySelector('meta[name=theme-color]');if(!m){m=document.createElement('meta');m.name='theme-color';document.head.appendChild(m)}m.content=d?'#130e0a':'#f7f4f0'}
function set(t,save){R.classList.add('sw');R.setAttribute('data-theme',t);if(save){try{localStorage.setItem('bambi-theme',t)}catch(e){}}sync();clearTimeout(set.t);set.t=setTimeout(function(){R.classList.remove('sw')},450)}
b.addEventListener('change',function(){set(b.checked?'light':'dark',true)});
try{var mq=matchMedia('(prefers-color-scheme:dark)'),f=function(e){var s=null;try{s=localStorage.getItem('bambi-theme')}catch(x){}if(!s)set(e.matches?'dark':'light',false)};mq.addEventListener?mq.addEventListener('change',f):mq.addListener(f)}catch(e){}
sync();})();;
(function(){
var CH='<svg class="cs-ch" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
['value','selectedIndex'].forEach(function(k){
 var d=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,k);if(!d||!d.set)return;
 Object.defineProperty(HTMLSelectElement.prototype,k,{configurable:true,get:function(){return d.get.call(this)},set:function(v){d.set.call(this,v);if(this._csr)this._csr()}});
});
var ov=null,cur=null;
function title(sel){
 var a=sel.getAttribute('aria-label');if(a)return /AM or PM/i.test(a)?'AM / PM':a;
 var p=sel.parentElement,l=p&&p.querySelector('label');
 return l?l.textContent.replace(/\s*\(.*?\)\s*/g,' ').trim():'Choose an option';
}
function close(){
 if(!ov)return;ov.remove();ov=null;document.documentElement.style.overflow='';
 document.removeEventListener('keydown',onKey,true);
 if(cur){cur.btn.setAttribute('aria-expanded','false');try{cur.btn.focus({preventScroll:true})}catch(e){}cur=null}
}
function onKey(e){
 if(!ov)return;
 if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return}
 if((e.key==='ArrowDown'||e.key==='ArrowUp')&&!(document.activeElement&&document.activeElement.tagName==='INPUT')){
  e.preventDefault();var o=[].slice.call(ov.querySelectorAll('.cs-opt:not([disabled])')),i=o.indexOf(document.activeElement);
  i=e.key==='ArrowDown'?Math.min(o.length-1,i+1):Math.max(0,i-1);if(o[i])o[i].focus();
 }
}
var PEN='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>',
BIN='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5"/></svg>';
function ib(label,svg){var b=document.createElement('button');b.type='button';b.className='cs-ib';b.setAttribute('aria-label',label);b.innerHTML=svg;return b}
function showEdit(sel,row,op){
 var ls=row.parentNode,ex=ls.querySelector('.cs-add'),same=ex&&ex.previousSibling===row;
 [].forEach.call(ls.querySelectorAll('.cs-add'),function(x){x.remove()});
 if(same)return;
 var old=op.value,p=document.createElement('div');p.className='cs-add';
 p.innerHTML='<input type="text" maxlength="30" aria-label="Station name" autocomplete="off" enterkeyhint="done"><div class="cs-err" role="alert"></div><div class="cs-add-b"><button type="button" class="cs-save">Save</button><button type="button" class="c cs-cancel">Cancel</button></div>';
 row.after(p);
 var inp=p.querySelector('input'),er=p.querySelector('.cs-err');inp.value=old;
 function done(){
  var n=inp.value.trim().replace(/\s+/g,' ').slice(0,30);
  if(!n){er.textContent='Enter a station name.';inp.setAttribute('aria-invalid','true');inp.focus();return}
  if(n===old){p.remove();return}
  var low=n.toLowerCase(),dup=BUILT.concat(S.stns||[]).some(function(x){return x!==old&&x.toLowerCase()===low})||[].some.call(sel.options,function(o){return o!==op&&o.value&&o.value!=='__other'&&(o.value.toLowerCase()===low||o.textContent.toLowerCase()===low)});
  if(dup){er.textContent='That station already exists.';inp.setAttribute('aria-invalid','true');inp.focus();return}
  var wasSel=sel.value===old,i=S.stns.indexOf(old);
  if(i>-1)S.stns[i]=n;
  S.sh.forEach(function(r){if(r.s===old)r.s=n});
  op.value=op.textContent=n;save();close();render();
  if(wasSel){sel.value=n}if(sel._csr)sel._csr();
  toast('Station updated','Renamed to '+n+'. Logged shifts were updated too.');
 }
 p.querySelector('.cs-save').addEventListener('click',done);
 p.querySelector('.cs-cancel').addEventListener('click',function(){p.remove()});
 inp.addEventListener('input',function(){er.textContent='';inp.removeAttribute('aria-invalid')});
 inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();done()}});
 setTimeout(function(){try{inp.focus();inp.select()}catch(e){}p.scrollIntoView({block:'nearest'})},30);
}
function delSt(sel,op){
 var n=op.value;close();
 ask('Delete this station?','"'+n+'" will be removed from the station list. Shifts already logged with it keep their station name.','Delete').then(function(ok){
  if(!ok)return;
  var wasSel=sel.value===n;
  S.stns=(S.stns||[]).filter(function(x){return x!==n});save();
  if(op.parentNode)op.remove();render();
  if(wasSel)sel.value='';if(sel._csr)sel._csr();
  toast('Station deleted',n+' was removed from the list.');
 });
}
function showAdd(sel,b){
 var ls=b.parentNode,ex=ls.querySelector('.cs-add'),mine=ex&&ex.previousSibling===b;
 [].forEach.call(ls.querySelectorAll('.cs-add'),function(x){x.remove()});
 if(mine){b.setAttribute('aria-expanded','false');return}
 b.setAttribute('aria-expanded','true');
 var p=document.createElement('div');p.className='cs-add';
 p.innerHTML='<input type="text" maxlength="30" placeholder="New station name" aria-label="New station name" autocomplete="off" enterkeyhint="done"><div class="cs-err" role="alert"></div><div class="cs-add-b"><button type="button" class="cs-save">Save</button><button type="button" class="c cs-cancel">Cancel</button></div>';
 b.after(p);
 var inp=p.querySelector('input'),er=p.querySelector('.cs-err');
 function cancel(){p.remove();b.setAttribute('aria-expanded','false');try{b.focus({preventScroll:true})}catch(e){}}
 function done(){
  var n=inp.value.trim().replace(/\s+/g,' ').slice(0,30);
  if(!n){er.textContent='Enter a station name.';inp.setAttribute('aria-invalid','true');inp.focus();return}
  var low=n.toLowerCase(),hit=null,oth=null;
  [].forEach.call(sel.options,function(o){if(o.value==='__other')oth=o;else if(o.value!==''&&(o.value.toLowerCase()===low||o.textContent.toLowerCase()===low))hit=o});
  var isNew=!hit;
  if(isNew){hit=new Option(n,n);sel.insertBefore(hit,oth);try{window.regSt&&window.regSt(n);window.save&&window.save()}catch(e){}}
  sel.value=hit.value;sel.dispatchEvent(new Event('input',{bubbles:true}));sel.dispatchEvent(new Event('change',{bubbles:true}));
  close();
  if(isNew&&window.toast)window.toast('Station added',n+' is now in the station list.');
 }
 p.querySelector('.cs-save').addEventListener('click',done);
 p.querySelector('.cs-cancel').addEventListener('click',cancel);
 inp.addEventListener('input',function(){er.textContent='';inp.removeAttribute('aria-invalid')});
 inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();done()}});
 setTimeout(function(){try{inp.focus()}catch(e){}p.scrollIntoView({block:'nearest'})},30);
}
function open(sel,btn){
 if(ov)close();
 cur={sel:sel,btn:btn};btn.setAttribute('aria-expanded','true');
 ov=document.createElement('div');ov.className='cs-ov';
 var sh=document.createElement('div');sh.className='cs-sheet';sh.setAttribute('role','dialog');sh.setAttribute('aria-label',title(sel));
 var g=document.createElement('div');g.className='cs-grab';
 var t=document.createElement('div');t.className='cs-title';t.textContent=title(sel);
 var ls=document.createElement('div');ls.className='cs-list';ls.setAttribute('role','listbox');
 [].forEach.call(sel.options,function(op,i){
  var b=document.createElement('button');b.type='button';b.className='cs-opt';b.setAttribute('role','option');
  b.setAttribute('aria-selected',op.value==='__other'?'false':(i===sel.selectedIndex?'true':'false'));if(op.disabled)b.disabled=true;if(op.value==='__other')b.classList.add('cs-addopt');
  var s=document.createElement('span');s.textContent=op.textContent;
  var r=document.createElement('span');r.className='cs-rd';
  b.appendChild(s);b.appendChild(r);
  b.addEventListener('click',function(){
   if(op.value==='__other'){showAdd(sel,b);return}
   if(sel.selectedIndex!==i){sel.selectedIndex=i;sel.dispatchEvent(new Event('input',{bubbles:true}));sel.dispatchEvent(new Event('change',{bubbles:true}))}
   close();
  });
  var cust=op.value&&op.value!=='__other'&&typeof S!=='undefined'&&(S.stns||[]).indexOf(op.value)>-1;
  if(cust){
   var row=document.createElement('div');row.className='cs-row';row.appendChild(b);
   var eb=ib('Edit '+op.value,PEN),db=ib('Delete '+op.value,BIN);db.classList.add('cs-del');
   eb.addEventListener('click',function(){showEdit(sel,row,op)});
   db.addEventListener('click',function(){delSt(sel,op)});
   row.appendChild(eb);row.appendChild(db);ls.appendChild(row);
  }else ls.appendChild(b);
 });
 sh.appendChild(g);sh.appendChild(t);sh.appendChild(ls);ov.appendChild(sh);
 ov.addEventListener('click',function(e){if(e.target===ov)close()});
 document.body.appendChild(ov);document.documentElement.style.overflow='hidden';
 document.addEventListener('keydown',onKey,true);
 var sel_=ls.querySelector('[aria-selected=true]')||ls.firstChild;
 if(sel_){try{sel_.focus({preventScroll:true})}catch(e){}sel_.scrollIntoView({block:'center'})}
}
function enhance(sel){
 if(sel._cs)return;sel._cs=1;
 var btn=document.createElement('button');btn.type='button';btn.className='cs-btn';
 btn.setAttribute('aria-haspopup','listbox');btn.setAttribute('aria-expanded','false');
 var v=document.createElement('span');v.className='cs-v';btn.appendChild(v);btn.insertAdjacentHTML('beforeend',CH);
 var lb=sel.getAttribute('aria-label');if(lb)btn.setAttribute('aria-label',lb);
 function refresh(){
  var o=sel.options[sel.selectedIndex],tx=o?o.textContent:'';
  v.textContent=tx||'-';v.classList.toggle('ph',!o||o.value===''&&(tx===''||tx==='-'));
  btn.disabled=sel.disabled;
 }
 sel._csr=refresh;
 btn.addEventListener('click',function(){open(sel,btn)});
 sel.classList.add('cs-native');sel.after(btn);
 new MutationObserver(refresh).observe(sel,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});
 sel.addEventListener('change',refresh);
 refresh();
}
function run(r){if(r.matches&&r.matches('select'))enhance(r);if(r.querySelectorAll)[].forEach.call(r.querySelectorAll('select'),enhance)}
run(document);
new MutationObserver(function(m){m.forEach(function(x){x.addedNodes.forEach(function(n){if(n.nodeType===1&&!(n.classList&&(n.classList.contains('cs-ov')||n.classList.contains('cs-btn'))))run(n)})})}).observe(document.body,{childList:true,subtree:true});
})();;
(function(){
var MN=['January','February','March','April','May','June','July','August','September','October','November','December'];
var DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
var CAL='<svg class="cs-ci" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/></svg>';
var ARW=function(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'};
var CHV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
var p2=function(n){return String(n).padStart(2,'0')};
var iso=function(y,m,d){return y+'-'+p2(m+1)+'-'+p2(d)};
function parse(v){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v||'');return m?{y:+m[1],m:+m[2]-1,d:+m[3]}:null}
function fmt(v){var o=parse(v);if(!o)return '';var dt=new Date(o.y,o.m,o.d);return DN[dt.getDay()]+', '+MN[o.m].slice(0,3)+' '+o.d+', '+o.y}
var vd=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');
Object.defineProperty(HTMLInputElement.prototype,'value',{configurable:true,get:function(){return vd.get.call(this)},set:function(v){vd.set.call(this,v);if(this._dr)this._dr()}});
var ov=null,cur=null;
function close(){
 if(!ov)return;ov.remove();ov=null;document.documentElement.style.overflow='';
 document.removeEventListener('keydown',onKey,true);
 if(cur){cur.btn.setAttribute('aria-expanded','false');try{cur.btn.focus({preventScroll:true})}catch(e){}cur=null}
}
function onKey(e){if(ov&&e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}}
function title(inp){var p=inp.parentElement,l=p&&p.querySelector('label');return l?l.textContent.replace(/\s*\(.*?\)\s*/g,' ').trim():'Select date'}
function open(inp,btn){
 [].forEach.call(document.querySelectorAll('.cs-ov'),function(x){x.remove()});document.documentElement.style.overflow='';
 var now=new Date(),T={y:now.getFullYear(),m:now.getMonth(),d:now.getDate()};
 var S=parse(inp.value),V={y:(S||T).y,m:(S||T).m},mode='days';
 cur={inp:inp,btn:btn};btn.setAttribute('aria-expanded','true');
 ov=document.createElement('div');ov.className='cs-ov';
 var sh=document.createElement('div');sh.className='cs-sheet';sh.setAttribute('role','dialog');sh.setAttribute('aria-label',title(inp));
 ov.appendChild(sh);
 function pick(v){inp.value=v;inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));close()}
 function draw(){
  var sel=parse(inp.value),h='';
  h+='<div class="cs-grab"></div><div class="cs-title">'+title(inp)+'</div>';
  h+='<div class="cs-cal-h"><button type="button" class="cs-mlabel" aria-expanded="'+(mode==='months')+'" data-a="mode">'+(mode==='days'?MN[V.m]+' '+V.y:V.y)+CHV+'</button>';
  h+='<button type="button" class="cs-nav" data-a="prev" aria-label="Previous">'+ARW('m15 6-6 6 6 6')+'</button><button type="button" class="cs-nav" data-a="next" aria-label="Next">'+ARW('m9 6 6 6-6 6')+'</button></div>';
  if(mode==='days'){
   h+='<div class="cs-wd">'+DN.map(function(d){return '<span>'+d.slice(0,2)+'</span>'}).join('')+'</div><div class="cs-days">';
   var f=new Date(V.y,V.m,1).getDay(),n=new Date(V.y,V.m+1,0).getDate(),i;
   for(i=0;i<f;i++)h+='<button type="button" class="cs-day blank" tabindex="-1" aria-hidden="true"></button>';
   for(i=1;i<=n;i++){
    var c='cs-day'+(sel&&sel.y===V.y&&sel.m===V.m&&sel.d===i?' sel':'')+(T.y===V.y&&T.m===V.m&&T.d===i?' today':'');
    h+='<button type="button" class="'+c+'" data-d="'+i+'" aria-label="'+MN[V.m]+' '+i+', '+V.y+'">'+i+'</button>';
   }
   h+='</div>';
  }else{
   h+='<div class="cs-months">'+MN.map(function(m,i){return '<button type="button" class="cs-mo'+(sel&&sel.y===V.y&&sel.m===i?' sel':'')+'" data-m="'+i+'">'+m.slice(0,3)+'</button>'}).join('')+'</div>';
  }
  h+='<div class="cs-foot"><button type="button" class="cs-fb" data-a="cancel">Cancel</button><button type="button" class="cs-fb pri" data-a="today">Today</button></div>';
  sh.innerHTML=h;
 }
 sh.addEventListener('click',function(e){
  var t=e.target.closest('button');if(!t||!sh.contains(t))return;
  var a=t.dataset.a;
  if(t.dataset.d){pick(iso(V.y,V.m,+t.dataset.d));return}
  if(t.dataset.m!=null){V.m=+t.dataset.m;mode='days';draw();return}
  if(a==='mode'){mode=mode==='days'?'months':'days';draw()}
  else if(a==='prev'){if(mode==='days'){V.m--;if(V.m<0){V.m=11;V.y--}}else V.y--;draw()}
  else if(a==='next'){if(mode==='days'){V.m++;if(V.m>11){V.m=0;V.y++}}else V.y++;draw()}
  else if(a==='today')pick(iso(T.y,T.m,T.d));
  else if(a==='cancel')close();
 });
 ov.addEventListener('click',function(e){if(e.target===ov)close()});
 draw();document.body.appendChild(ov);document.documentElement.style.overflow='hidden';
 document.addEventListener('keydown',onKey,true);
}
function enhance(inp){
 if(inp._cs)return;inp._cs=1;
 var btn=document.createElement('button');btn.type='button';btn.className='cs-btn cs-date';
 btn.setAttribute('aria-haspopup','dialog');btn.setAttribute('aria-expanded','false');
 var v=document.createElement('span');v.className='cs-v';btn.appendChild(v);btn.insertAdjacentHTML('beforeend',CAL);
 function refresh(){var t=fmt(inp.value);v.textContent=t||'Select date';v.classList.toggle('ph',!t);btn.disabled=inp.disabled}
 inp._dr=refresh;
 btn.addEventListener('click',function(){open(inp,btn)});
 inp.classList.add('cs-native');inp.after(btn);
 inp.addEventListener('input',refresh);inp.addEventListener('change',refresh);
 new MutationObserver(refresh).observe(inp,{attributes:true,attributeFilter:['value','disabled']});
 refresh();
}
function run(r){if(r.matches&&r.matches('input[type=date]'))enhance(r);if(r.querySelectorAll)[].forEach.call(r.querySelectorAll('input[type=date]'),enhance)}
run(document);
new MutationObserver(function(m){m.forEach(function(x){x.addedNodes.forEach(function(n){if(n.nodeType===1&&!(n.classList&&(n.classList.contains('cs-ov')||n.classList.contains('cs-btn'))))run(n)})})}).observe(document.body,{childList:true,subtree:true});
})();;
(function(){
var MN=['January','February','March','April','May','June','July','August','September','October','November','December'],yr=null,tt=null,P=function(n){return '\u20B1'+N(n)};
function ms(){S.ms=S.ms||{};return S.ms}
function key(i){return yr+'-'+P2(i+1)}
function hasData(y){return S.sh.some(function(x){return +x.d.slice(0,4)===y})||Object.keys(ms()).some(function(k){return +k.slice(0,4)===y})}
function pickYear(){var cy=new Date().getFullYear();if(yr!=null)return;if(hasData(cy)){yr=cy;return}var l=[];S.sh.forEach(function(x){l.push(+x.d.slice(0,4))});Object.keys(ms()).forEach(function(k){l.push(+k.slice(0,4))});yr=l.length?Math.max.apply(null,l):cy}
function year(){
 pickYear();var auto=[],days=[],man=[],eff=[],i;for(i=0;i<12;i++){auto[i]=0;days[i]=0}
 S.sh.forEach(function(x){if(+x.d.slice(0,4)!==yr)return;var r=calc(x),m=+x.d.slice(5,7)-1;
  auto[m]+=r.base-r.ded-r.latePay;if(r.h>0)days[m]++});
 for(i=0;i<12;i++){auto[i]=r2(auto[i]);var v=ms()[key(i)];man[i]=(v!=null&&isFinite(v))?+v:null;eff[i]=man[i]!=null?man[i]:auto[i]}
 var tot=r2(eff.reduce(function(a,b){return a+b},0));return{auto:auto,days:days,man:man,eff:eff,tot:tot,pay:r2(tot/12)}}
var ready=false,dload=false,yt=null,dt=null;
function sk(w,h,x){return '<i class="m13sk" style="width:'+w+';height:'+h+'px;'+(x||'')+'"></i>'}
function skRows(n){var h='';for(var i=0;i<n;i++)h+='<div class="row">'+sk('34px',12)+sk('100%',6,'flex:1')+sk('84px',12)+'</div>';return h}
function skC(){$('m13sm').textContent='Loading\u2026';$('m13c').setAttribute('aria-busy','true');
 $('m13c').innerHTML='<div class="m13skw" role="status" aria-label="Loading 13th month pay"><div class="row" style="justify-content:center;gap:14px">'+sk('34px',26,'border-radius:99px')+sk('64px',16)+sk('34px',26,'border-radius:99px')+'</div>'
  +'<div class="m13t">'+sk('46%',12)+sk('62%',30,'margin:10px 0 8px')+sk('52%',12)+'</div>'
  +'<div class="bd m13bk" style="display:block">'+skRows(12)+'</div>'+sk('100%',46,'border-radius:12px;margin-top:12px')+'</div>'}
function skD(){$('m13b').setAttribute('aria-busy','true');
 $('m13b').innerHTML='<div class="m13skw" role="status" aria-label="Loading monthly salary"><div class="row" style="justify-content:center;gap:14px">'+sk('34px',26,'border-radius:99px')+sk('64px',16)+sk('34px',26,'border-radius:99px')+'</div>'
  +'<div class="m13t">'+sk('46%',12)+sk('62%',30,'margin:10px 0 8px')+sk('52%',12)+'</div>'
  +'<div class="card m13l">'+sk('55%',12)+sk('100%',44,'margin-top:10px')+'</div>'
  +'<div class="card m13l">'+Array(13).join('<div class="row">'+sk('90px',14)+sk('128px',40,'border-radius:12px')+'</div>')+'</div></div>'}
function card(){pickYear();var d=year(),mx=Math.max.apply(null,d.eff.concat([1])),h='';
 h+='<div class="m13y"><button type="button" class="bdt" onclick="m13Yr(-1)" aria-label="Previous year">\u2039</button><b>'+yr+'</b><button type="button" class="bdt" onclick="m13Yr(1)" aria-label="Next year">\u203A</button></div>';
 h+='<div class="m13t"><small class="lb">Estimated 13th month pay</small><div class="big">'+P(d.pay)+'</div><small>'+P(d.tot)+' basic salary \u00F7 12</small></div>';
 h+='<div class="bd m13bk">'+d.eff.map(function(v,i){return '<div class="mr'+(v?'':' z')+'"><span>'+MN[i].slice(0,3)+'</span><i><u style="width:'+(v>0?Math.max(2,v/mx*100):0)+'%"></u></i><b>'+P(v)+'</b></div>'}).join('')
  +'<div class="tot"><span>Total basic salary \u00B7 Jan\u2013Dec</span><b>'+P(d.tot)+'</b></div><div class="tot" style="border-top:0;margin-top:0"><span>13th month pay (\u00F7 12)</span><b>'+P(d.pay)+'</b></div></div>';
 h+='<small class="m13n" style="margin-top:0">13th month pay = total basic salary earned from January to December \u00F7 12. Overtime, holiday premium, night differential, allowances, bonuses and other non-basic pay are not included.</small>';
 h+='<button type="button" class="m13sbtn" id="m13bt" onclick="openM13()">'+IC.cal+'Enter monthly salary</button>';
 $('m13c').removeAttribute('aria-busy');$('m13c').innerHTML=h;$('m13sm').textContent=yr+' \u00B7 '+P(d.pay)+' estimated'}
function detail(){
 var d=year(),h='';
 h+='<div class="m13y"><button type="button" class="bdt" onclick="m13Yr(-1)" aria-label="Previous year">\u2039</button><b>'+yr+'</b><button type="button" class="bdt" onclick="m13Yr(1)" aria-label="Next year">\u203A</button></div>';
 h+='<div class="m13t"><small class="lb">Estimated 13th month pay</small><div class="big">'+P(d.pay)+'</div><small>'+P(d.tot)+' total basic salary \u00F7 12</small></div>';
 h+='<div class="card m13l"><label for="m13q">Quick fill: monthly basic salary (PHP)</label><div class="m13f"><input type="text" inputmode="decimal" autocomplete="off" id="m13q" placeholder="e.g. 15,000" oninput="m13Fmt(this)"><button type="button" onclick="m13Fill()">Apply</button></div><small class="m13n" style="margin-top:6px">Fills only months with no logged shifts and no amount entered. Edit any month below to change it.</small></div>';
 h+='<div class="dhr"><div class="dh">Monthly basic salary</div></div><div class="card m13l">';
 for(var i=0;i<12;i++){var m=d.man[i]!=null,tag=m?'<small class="man">Entered manually</small>':(d.days[i]?'<small>From shifts \u00B7 '+d.days[i]+' day'+(d.days[i]>1?'s':'')+'</small>':'<small>No shifts logged</small>');
  h+='<div class="m13r"><div class="mm"><b>'+MN[i]+'</b>'+tag+'</div><div class="mi"><span>\u20B1</span><input type="text" inputmode="decimal" autocomplete="off" oninput="m13Fmt(this)" value="'+(m?N(d.man[i]):'')+'" placeholder="'+(d.auto[i]?N(d.auto[i]):'0.00')+'" aria-label="'+MN[i]+' basic salary" onchange="m13Set('+i+',this.value)">'+(m?'<button type="button" class="x" onclick="m13Clr('+i+')" aria-label="Use logged shifts for '+MN[i]+'">\u2715</button>':'<span class="xs"></span>')+'</div></div>'}
 h+='<div class="m13s t"><span>Total basic salary \u00B7 Jan\u2013Dec</span><b>'+P(d.tot)+'</b></div><div class="m13s"><span>13th month pay (\u00F7 12)</span><b>'+P(d.pay)+'</b></div></div>';
 h+='<small class="m13n">A month you type in replaces the amount from logged shifts; tap \u2715 to go back to the logged shifts. Overtime, holiday premium, night differential, allowances, bonuses and other non-basic pay are not included, so enter basic salary only.</small>';
 $('m13b').removeAttribute('aria-busy');$('m13b').innerHTML=h}
function isOpen(){return $('m13d').classList.contains('shown')}
function refresh(){card();if(isOpen())detail()}
window.m13Fmt=function(el){var v=el.value,pos=el.selectionStart==null?v.length:el.selectionStart,d=v.slice(0,pos).replace(/[^0-9.]/g,'').length,raw=v.replace(/[^0-9.]/g,''),k=raw.indexOf('.'),ip=k<0?raw:raw.slice(0,k),fp=k<0?'':raw.slice(k+1).replace(/\./g,'').slice(0,2);
 ip=ip.replace(/^0+(?=\d)/,'').replace(/\B(?=(\d{3})+(?!\d))/g,',');var out=ip+(k<0?'':'.'+fp);if(out===v)return;el.value=out;
 var c=0,n=0;while(c<out.length&&n<d){if(/[0-9.]/.test(out.charAt(c)))n++;c++}try{el.setSelectionRange(c,c)}catch(e){}};
window.m13Yr=function(n){pickYear();yr+=n;ready=false;skC();if(isOpen()){dload=true;skD()}clearTimeout(yt);yt=setTimeout(function(){ready=true;dload=false;refresh()},320)};
window.m13Set=function(i,v){v=String(v).replace(/,/g,'').trim();if(v===''){delete ms()[key(i)]}else{var a=parseFloat(v);if(!(a>=0)){toast('Enter a valid amount','','err');detail();return}ms()[key(i)]=r2(a)}
 save();refresh();toast('Monthly salary saved',MN[i]+' '+yr+' \u00B7 '+P(year().eff[i]))};
window.m13Clr=function(i){delete ms()[key(i)];save();refresh();toast('Using logged shifts',MN[i]+' '+yr)};
window.m13Fill=function(){var a=parseFloat(String($('m13q').value).replace(/,/g,''));if(!(a>=0))return toast('Enter a monthly salary','','err');var d=year(),n=0;
 for(var i=0;i<12;i++){if(d.man[i]==null&&!d.days[i]){ms()[key(i)]=r2(a);n++}}
 if(!n)return toast('Nothing to fill','Every month already has shifts or an amount.','err');save();refresh();toast('Monthly salary applied',n+' month'+(n>1?'s':'')+' in '+yr)};
window.openM13=function(){var o=$('m13d');clearTimeout(tt);dload=true;skD();clearTimeout(dt);dt=setTimeout(function(){dload=false;if(isOpen())detail()},380);o.scrollTop=0;o.inert=false;o.setAttribute('aria-hidden','false');void o.offsetWidth;o.classList.add('shown','enter');clearTimeout(o._et);o._et=setTimeout(function(){o.classList.remove('enter')},1000);
 document.documentElement.classList.add('co-open');document.body.classList.add('co-open');
 try{if(!(history.state&&(history.state.m13||history.state.co)))history.pushState({m13:1},'')}catch(e){}
 setTimeout(function(){if(isOpen()){var b=o.querySelector('.cod-back');if(b)b.focus({preventScroll:true})}},340)};
window.closeM13=function(fromPop){var o=$('m13d');if(!o.classList.contains('shown'))return;o.classList.remove('shown');
 if(!$('codet').classList.contains('shown')){document.documentElement.classList.remove('co-open');document.body.classList.remove('co-open')}
 o.setAttribute('aria-hidden','true');o.inert=true;clearTimeout(tt);tt=setTimeout(function(){if(!isOpen())$('m13b').innerHTML=''},560);
 if(!fromPop){try{if(history.state&&history.state.m13)history.back()}catch(e){}}
 var c=$('m13bt');if(c)c.focus({preventScroll:true})};
addEventListener('popstate',function(){if(isOpen())closeM13(true)});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&isOpen()&&!$('mo').classList.contains('on')&&!document.querySelector('.cs-ov'))closeM13()});
var _t=tab;tab=function(){closeM13();return _t.apply(this,arguments)};
var _r=render;render=function(){_r.apply(this,arguments);try{if(!ready)return;card();var a=document.activeElement;if(isOpen()&&!dload&&!(a&&a.tagName==='INPUT'&&$('m13d').contains(a)))detail()}catch(e){}};
try{$('m13f').open=localStorage.getItem('m13-open')==='1'}catch(e){}
$('m13f').addEventListener('toggle',function(){try{localStorage.setItem('m13-open',this.open?'1':'0')}catch(e){}});
skC();setTimeout(function(){ready=true;card()},500);
})();;
(function(){var R=document.documentElement,t1=null,t2=null,t3=null;
 t1=setTimeout(function(){R.classList.remove('skl')},650);
 function flash(){R.classList.add('skl-t');clearTimeout(t2);t2=setTimeout(function(){R.classList.remove('skl-t')},320)}
 var _tab=tab;tab=function(){var b=document.querySelector('.sec.on'),r=_tab.apply(this,arguments),a=document.querySelector('.sec.on');if(b!==a&&!R.classList.contains('skl'))flash();return r};
 var _open=openCo;openCo=function(){var r=_open.apply(this,arguments),o=document.getElementById('codet');if(o&&o.classList.contains('shown')){o.classList.add('skl-c');clearTimeout(t3);t3=setTimeout(function(){o.classList.remove('skl-c')},380)}return r};
})();;
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})})}
