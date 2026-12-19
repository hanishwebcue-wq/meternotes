(() => {
  // name, typical average watts while on, hours a day (editable starting points)
  const A = [['AC, 1.5 ton inverter',900,8],['AC, 1.5 ton fixed speed',1300,8],['Air cooler',180,10],['Ceiling fan, regular',75,12],['Ceiling fan, BLDC',30,12],['Fridge (24-hour average)',35,24],['Geyser, 2 kW (heating time)',2000,0.5],['Induction cooktop',1500,1],['Washing machine, cold wash',300,1],['LED TV, 43 inch',80,4],['LED bulb, 9 W',9,6],['Wi-Fi router',10,24],['Laptop',45,6],['Custom',100,1]];
  const $ = id => document.getElementById(id), v = e => Math.max(0, Number(e.value) || 0);
  const rs = n => '₹' + n.toLocaleString('en-IN',{maximumFractionDigits: n < 100 ? 2 : 0});
  const dial = (el,u) => { const s = Math.min(u,99999.9).toFixed(1).replace('.','').padStart(5,'0');
    el.innerHTML = [...s].map((d,i)=>`<span aria-hidden="true"${i===s.length-1?' class="dec"':''}>${d}</span>`).join('');
    el.setAttribute('role','img'); el.setAttribute('aria-label',u.toFixed(1)+' units'); };
  const opts = A.map((a,i)=>`<option value="${i}">${a[0]}</option>`).join('');
  if ($('quick')) {
    const s=$('q-app'),w=$('q-w'),h=$('q-h'),r=$('q-r'); s.innerHTML=opts;
    const go=()=>{const u=v(w)*Math.min(24,v(h))*30/1000;dial($('q-dial'),u);$('q-cost').textContent=rs(u*v(r));$('q-day').textContent='about '+rs(u*v(r)/30)+' a day';};
    s.onchange=()=>{w.value=A[s.value][1];h.value=A[s.value][2];go();}; $('quick').addEventListener('input',e=>{if(e.target!==s)go();}); go();
  }
  if ($('calc')) {
    const rows=$('rows'),slabs=$('slabs');
    const inp=(c,l,x)=>`<label>${l}<input class="${c}" type="number" inputmode="decimal" min="0" step="any" value="${x}"></label>`;
    const row=i=>{const d=document.createElement('div');d.className='row';d.innerHTML=`<label>Appliance<select>${opts}</select></label>${inp('w','Watts',A[i][1])}${inp('h','Hours a day',A[i][2])}${inp('q','How many',1)}<button type="button">Remove</button>`;d.querySelector('select').value=i;rows.append(d);};
    const slab=(to,r)=>{const d=document.createElement('div');d.className='row slab';d.innerHTML=`${inp('to','Up to (units)',to)}${inp('rt','Rate (₹)',r)}<button type="button">Remove</button>`;slabs.append(d);};
    const go=()=>{
      let u=0; rows.querySelectorAll('.row').forEach(d=>u+=v(d.querySelector('.w'))*Math.min(24,v(d.querySelector('.h')))*v(d.querySelector('.q'))*30/1000);
      const S=[...slabs.querySelectorAll('.row')].map(d=>({to:d.querySelector('.to').value===''?Infinity:v(d.querySelector('.to')),r:v(d.querySelector('.rt'))})).sort((a,b)=>a.to-b.to);
      let e=0,from=0; S.forEach((s,i)=>{const top=i===S.length-1?Infinity:s.to;e+=Math.max(0,Math.min(u,top)-from)*s.r;from=Math.max(from,top);});
      const f=v($('fixed')),x=e*v($('duty'))/100; dial($('dial'),u); $('total').textContent=rs(e+f+x);
      $('split').textContent=`Energy ${rs(e)}, fixed ${rs(f)}, duty and surcharges ${rs(x)}`;
    };
    [0,3,5,9,11].forEach(row); [[100,4],[300,6],['',8]].forEach(s=>slab(...s));
    $('add').onclick=()=>{row(A.length-1);go();}; $('addslab').onclick=()=>{slab('',8);go();};
    $('calc').addEventListener('click',e=>{if(e.target.textContent==='Remove'){e.target.closest('.row').remove();go();}});
    $('calc').addEventListener('change',e=>{if(e.target.tagName==='SELECT'){const d=e.target.closest('.row'),a=A[e.target.value];d.querySelector('.w').value=a[1];d.querySelector('.h').value=a[2];go();}});
    $('calc').addEventListener('input',e=>{if(e.target.tagName!=='SELECT')go();}); go();
  }
})();
