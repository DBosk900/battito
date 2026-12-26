// Il gruppo: compone un brano (componi) e lo suona su campioni reali (suona).
// Funziona nella pagina, in un Worker e in Node.
(root=>{
const SR=44100;
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const DRUM={cassa:0,rull:1,bordo:2,hh:3,ha:4,hp:5,ride:6,camp:7,crash:8,tomA:9,tomM:10,tomB:11};
const CH={'7':[0,4,7,10],'9':[0,4,7,10,14],maj7:[0,4,7,11],'6':[0,4,7,9],m7:[0,3,7,10],m7b5:[0,3,6,10],dim7:[0,3,6,9],maj:[0,4,7],min:[0,3,7],m6:[0,3,7,9]};
const SC={'7':[0,2,4,5,7,9,10],'9':[0,2,4,5,7,9,10],maj7:[0,2,4,6,7,9,11],'6':[0,2,4,5,7,9,11],m7:[0,2,3,5,7,9,10],m7b5:[0,1,3,5,6,8,10],dim7:[0,2,3,5,6,8,9,11],maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10],m6:[0,2,3,5,7,9,11]};
const NOMI=['Do','Re♭','Re','Mi♭','Mi','Fa','Sol♭','Sol','La♭','La','Si♭','Si'];
const TIT={blues:[['Polvere','Pioggia','Caffè nero','Scarpe rotte','Tasche vuote','Fumo','Un treno','Ruggine','Bicchieri sporchi','Febbre','Ghiaccio','Un cane'],['sulla statale','al binario sette','a mezzanotte','lungo il fiume','di lunedì','dietro il bar','fino a casa','senza un soldo','alla fermata']],
jazz:[['Neon','Velluto','Ombre','Due passi','Una sedia vuota','Passi leggeri','Luna','Vapore','Un taxi','Sigarette spente','Un saluto','Pioggia fine'],['sotto i portici','in Galleria','alle tre di notte','al secondo piano','sui Navigli','a luci basse','prima di dormire','in controluce','dopo la chiusura']],
rock:[['Benzina','Fulmini','Cemento','Motori','Fuoco','Sirene','Elettricità','Asfalto','Vetri','Rumore','Denti','Tuono'],['in tangenziale','sopra i tetti','nel garage','a tutto volume','contro il muro','a fari spenti','in fondo alla strada','fino all\'alba','nelle vene']]};
const PARTI={blues:[['bat','Batteria'],['bas','Basso'],['chi','Chitarra'],['pia','Piano'],['sol','Armonica']],jazz:[['bat','Batteria'],['bas','Contrabbasso'],['pia','Piano'],['sol','Sax'],['chi','Tromba']],rock:[['bat','Batteria'],['bas','Basso'],['chi','Ritmica'],['sol','Solista'],['pia','Organo']]};

// attrezzi comuni: altezze, accordi, scale
const near=(pc,ref)=>{let n=ref-((ref-pc)%12+12)%12;if(ref-n>6)n+=12;return n};
const fit=(n,lo,hi)=>{while(n<lo)n+=12;while(n>hi)n-=12;return n};
const pcs=c=>CH[c.q].map(i=>(c.r+i)%12);
const voic=(c,ref,n=4)=>{ // accordo senza fondamentale, note vicine a ref
  const t=(c.q==='7'||c.q==='9'?[4,10,14,21]:c.q==='maj7'?[4,11,14,19]:c.q==='6'?[4,9,14,19]:c.q==='m7'?[3,10,14,19]:c.q==='m7b5'?[3,6,10,12]:CH[c.q]).slice(0,n);
  return[...new Set(t.map(i=>near((c.r+i)%12,ref+(i%5))))].sort((a,b)=>a-b)};
const grid=(set,lo,hi)=>{const o=[];for(let n=lo;n<=hi;n++)if(set.includes(n%12))o.push(n);return o};
const nearest=(a,n)=>a.reduce((x,y)=>Math.abs(y-n)<Math.abs(x-n)?y:x,a[0]);

function componi(genere,seme,energia=1){
  const r=rng(seme*7919+({blues:1,jazz:2,rock:3})[genere]*104729+energia*31),pick=a=>a[r()*a.length|0],R=(a,b)=>a+r()*(b-a),hit=p=>r()<p;
  const ev=[],sez=[],key=pick(genere==='rock'?[4,9,2,7]:genere==='blues'?[4,9,7,0,2]:[5,10,3,0,7]);
  let bpm,swing=.5,bars=[],stile;                      // bars: {c:[accordi], s:sezione}
  const C=(d,q)=>({r:(key+d+120)%12,q});
  const put=(p,k,beat,dur,n,v,x)=>ev.push({p,k,b:beat,d:dur,n,v,...x});
  const drum=(kit,beat,n,v,x)=>put('bat',kit,beat,2,DRUM[n],v*R(.92,1.05),{dr:1,...x});
  const chordAt=(i,beat)=>{const b=bars[i%bars.length];return b.c[Math.min(b.c.length-1,beat/4*b.c.length|0)]};
  let bar=0;const sec=(name,list)=>{sez.push({n:name,b:bar*4});list.forEach(c=>{bars.push({c:Array.isArray(c)?c:[c],s:name});bar++})};

  // ---------- BLUES ----------
  if(genere==='blues'){
    const slow=energia===0,quick=hit(.55);stile=slow?'Slow blues':energia===2?'Boogie shuffle':'Shuffle';bpm=Math.round(slow?R(58,68):energia===2?R(126,146):R(96,116));swing=.665;
    const I=C(0,'7'),IV=C(5,'7'),V=C(7,'9'),turn=[I,V];const giro=()=>[I,quick?IV:I,I,I,IV,IV,I,slow?[I,C(9,'7')]:I,V,IV,I,turn];
    sec('Intro',[V,IV,I,turn]);const cori=slow?['Tema','Assolo armonica','Tema']:energia===2?['Tema','Assolo armonica','Assolo chitarra','Assolo piano','Tema']:['Tema','Assolo armonica','Assolo chitarra','Tema'];cori.forEach((n,i)=>sec(i&&n==='Tema'?'Tema finale':n,giro()));bars[bars.length-1].c=[I];
    sec('Finale',[I]);const N=bars.length-1,kit='bblues';
    const pent=[0,3,5,6,7,10].map(i=>(key+i)%12);
    for(let i=0;i<N;i++){const B=i*4,b=bars[i],fill=(i-4)%12===11||i===3,last=i===N-1;
      if((i-4)%12===0||i===0)drum(kit,B,'crash',.7);
      // batteria
      for(let q=0;q<4;q++){const ride=/Assolo/.test(b.s);
        if(slow){for(let t=0;t<3;t++)drum(kit,B+q+t/3,ride?'ride':'hh',t?.38:.6,{ns:1})}
        else{drum(kit,B+q,ride?'ride':'hh',.62);drum(kit,B+q+.5,ride?'ride':'hh',.42)}
        if(q%2&&!(fill&&q===3))drum(kit,B+q,slow&&b.s==='Tema'?'bordo':'rull',.82);
        if(q%2===0||energia===2)drum(kit,B+q,'cassa',q%2?.5:.85);if(q===1&&hit(.35))drum(kit,B+q+.5,'cassa',.55)}
      if(fill)[[3,'rull',.7],[3.333,'tomA',.7],[3.667,'tomB',.8]].forEach(([t,n,v])=>drum(kit,B+t,n,v,{ns:1}));
      // basso
      for(let h=0;h<b.c.length;h++){const c=b.c[h],nb=4/b.c.length,ro=fit(c.r+24,28,40),nx=chordAt(i+1,0),st=B+h*nb;
        const walk=nb===2?[0,7]:slow?[0,0,7,9]:pick([[0,4,7,9],[0,4,7,9],[0,7,10,9]]);
        walk.forEach((s,q)=>{let n=ro+s;if(q===walk.length-1&&h===b.c.length-1&&hit(.5)){const g=fit(nx.r+24,28,40);n=g+(n>g?1:-1)}put('bas','basso',st+q,.9,n,.85);if(!slow&&energia===2)put('bas','basso',st+q+.5,.35,n,.6);else if(hit(.2))put('bas','basso',st+q+.5,.3,n,.5)});
        // chitarra ritmica: il classico alternarsi quinta e sesta
        const solo=b.s==='Assolo chitarra',gk=slow?'pulita':'acustica',g=fit(c.r+36,40,51);
        if(!solo){if(slow){voic(c,60).forEach((n,k)=>put('chi',gk,st+1+k*.02,.5,n,.5));if(nb===4)voic(c,60).forEach((n,k)=>put('chi',gk,st+3+k*.02,.45,n,.5))}
          else for(let q=0;q<nb;q++)for(const o of[0,.5]){const up=q%2?9:7;put('chi',gk,st+q+o,o?.3:.45,g,o?.5:.72);put('chi',gk,st+q+o+.01,o?.3:.45,g+up,o?.45:.68)}}
        // piano
        const ps=b.s==='Assolo piano',v=voic(c,62,3);
        if(!ps){const pat=slow?[[0,.9],[2.667,.3]]:pick([[[1.5,.4],[3,.35]],[[0,.5],[1.5,.4]],[[.5,.35],[2.5,.35]]]);pat.filter(p=>p[0]<nb).forEach(([t,d])=>v.forEach(n=>put('pia','piano',st+t,d,n,.5,slow&&t%1?{ns:1}:0)));put('pia','piano',st,nb*.8,fit(c.r+36,36,47),.45)}
        else{for(let q=0;q<nb;q++)put('pia','piano',st+q,.6,fit(c.r+36,36,47)+[0,7,9,7][q%4],.6)}}
    }
    // melodie: due frasi uguali e una risposta
    const frase=(dens,b0,lo,hi,start)=>{const G=grid(pent,lo,hi);let k=G.indexOf(nearest(G,start)),t=pick([0,.5,1]),o=[];const end=pick([5,5.5,6]);
      while(t<end){const d=pick(dens>1?[.5,.5,.5,.333,1]:dens?[.5,.5,1,1,1.5]:[.5,1,1.5]);if(!hit(.13))o.push({t,d,k:G[k]});k=Math.max(0,Math.min(G.length-1,k+pick([-2,-1,-1,1,1,2])));if(d===.333){for(let j=1;j<3;j++){o.push({t:t+j/3,d:.333,k:G[k],ns:1});k=Math.max(0,Math.min(G.length-1,k+pick([-1,1])))}t+=1}else t+=d}
      return{o,end}};
    const canta=(b0,p,k,lo,hi,dens)=>{const mid=(lo+hi)/2+3,A=frase(dens,0,lo,hi,mid),Z=frase(dens,0,lo,hi,mid+2);[A,hit(.7)?A:frase(dens,0,lo,hi,mid),Z].forEach((f,j)=>{const B0=b0+j*16;f.o.forEach((e,q)=>{put(p,k,B0+e.t,e.d*.94,e.k,R(.72,.92),{ns:e.ns,sl:hit(e.d>=1?.45:.12)?-1.3:0,vb:e.d>=1?1:0})});
        const L=f.end,c=chordAt((B0+L)/4|0,(B0+L)%4),pc=pcs(c).slice(0,3),n=nearest(grid(pc,lo,hi),f.o.length?f.o.at(-1).k:mid);put(p,k,B0+L,j===2?1.6:2.2,n,.88,{sl:-1,vb:1});
        if(j===1&&hit(.6)){const e=f.o.slice(0,3);e.forEach(q=>put(p,k,B0+8+q.t,q.d*.8,q.k,.62,{ns:q.ns}))}})};
    bars.forEach((b,i)=>{if((i-4)%12||i<4||i>=N)return;const B=i*4;
      if(/Tema/.test(b.s))canta(B,'sol','armonica',62,82,slow?1:0);else if(/armonica/.test(b.s))canta(B,'sol','armonica',62,86,energia+1);
      else if(/chitarra/.test(b.s))canta(B,'chi','crunch',57,79,energia+1);else canta(B,'pia','piano',64,84,2);
      if(slow&&/Tema/.test(b.s))[8,24,40].forEach(o=>{const G=grid(pent,57,76);let k=G.length-1-(r()*4|0);for(let j=0;j<4;j++)put('chi','pulita',B+o+1+j*.5,.6,G[Math.max(0,k-j)],.6,{sl:j===3?-1:0,vb:j===3})})});
    const E=N*4;put('bas','basso',E,3,fit(key+24,28,40),.9);voic(I,62).forEach((n,k)=>{put('pia','piano',E+k*.05,3.4,n,.65);put('chi',slow?'pulita':'acustica',E+k*.04,3.4,n-(k?0:12),.7)});put('sol','armonica',E,3,nearest(grid([key],62,82),72),.8,{vb:1,sl:-1});drum(kit,E,'cassa',.9);drum(kit,E,'crash',.8);
  }
  // ---------- JAZZ ----------
  else if(genere==='jazz'){
    const bal=energia===0,minor=hit(.35);stile=bal?'Ballad':energia===2?'Bebop':'Swing';bpm=Math.round(bal?R(66,78):energia===2?R(178,204):R(128,152));swing=bal?.6:energia===2?.58:.635;
    const ii=(d,m)=>[C(d+2,m?'m7b5':'m7'),C(d+7,'7')],T=minor?C(0,'m6'):C(0,'maj7');
    const As=minor?[[T,ii(0,1),T,ii(5,1),C(5,'m7'),T,C(2,'m7b5'),C(7,'7')],[T,C(5,'m7'),C(10,'7'),C(3,'maj7'),C(8,'maj7'),C(2,'m7b5'),C(7,'7'),T]]
      :[[[T,C(9,'7')],ii(0),[C(4,'m7'),C(9,'7')],ii(0),[C(7,'m7'),C(0,'7')],[C(5,'maj7'),C(10,'7')],[C(4,'m7'),C(9,'7')],ii(0)],[T,C(9,'7'),C(2,'m7'),C(7,'7'),C(4,'m7'),C(9,'7'),C(2,'m7'),C(7,'7')],[C(2,'m7'),C(7,'7'),T,C(9,'7'),C(2,'m7'),C(7,'7'),T,T]];
    const A=pick(As),A2=A.slice(0,6).concat([ii(0,minor),T]),Br=pick([[C(4,'7'),C(4,'7'),C(9,'7'),C(9,'7'),C(2,'7'),C(2,'7'),C(7,'7'),C(7,'7')],[C(5,'m7'),C(10,'7'),C(3,'maj7'),C(3,'maj7'),C(2,'m7'),C(2,'m7'),C(7,'7'),C(7,'7')]]);
    const forma=[...A,...A2,...Br,...A2],mezza=[...Br,...A2];
    sec('Intro',[ii(0,minor),[T,C(9,'7')],ii(0,minor),[C(7,'7')]]);sec('Tema',forma);if(!bal){sec('Assolo sax',forma);sec(hit(.5)?'Assolo tromba':'Assolo piano',forma)}else sec('Assolo piano',mezza);sec('Tema finale',mezza);sec('Finale',[T]);
    const N=bars.length-1,kit=bal?'bspazz':'bjazz',tr=bal?'sordina':'tromba';
    let wb=36,comp=60;
    for(let i=0;i<N;i++){const B=i*4,b=bars[i],end8=(i-4)%8===7,ps=b.s==='Assolo piano';
      if(bal){for(let q=0;q<4;q++){drum(kit,B+q,'rull',.34);if(q%2){drum(kit,B+q,'hp',.5);if(hit(.6))drum(kit,B+q+.5,'rull',.2)}}drum(kit,B,'cassa',.34)}
      else{for(let q=0;q<4;q++){drum(kit,B+q,'ride',q%2?.72:.58);if(q%2){drum(kit,B+q+.5,'ride',.42);drum(kit,B+q,'hp',.6)}drum(kit,B+q,'cassa',.2)}
        if(hit(.45))drum(kit,B+pick([.5,1.5,2.5,3.5]),'rull',R(.22,.42));if(hit(.25))drum(kit,B+pick([1.5,3.5,2.5]),'cassa',.5);
        if(end8){drum(kit,B+2,'rull',.45);drum(kit,B+2.5,'rull',.4);drum(kit,B+3,'tomA',.5);drum(kit,B+3.5,'tomB',.5)}if((i-4)%16===0&&i>3)drum(kit,B,'crash',.5)}
      // contrabbasso che cammina
      const G=q=>chordAt(i,q);
      if(bal)b.c.forEach((c,h)=>{const nb=4/b.c.length,n=fit(c.r+24,29,42);put('bas','contrab',B+h*nb,nb*.9,n,.8);if(nb===4)put('bas','contrab',B+2.5,1.3,fit(n+7,29,47),.6)});
      else for(let q=0;q<4;q++){const c=G(q),first=q===0||c!==G(q-1),nc=q<3?G(q+1):chordAt(i+1,0),nch=nc!==c;let n;
        if(first)n=fit(near(c.r,wb),28,50);else if(nch){const g=near(nc.r,wb);n=g+(hit(.5)?1:-1)}else{const o=grid(pcs(c),28,50).filter(x=>x!==wb&&Math.abs(x-wb)<8);n=pick(o.length?o:[wb])}
        n=fit(n,28,50);put('bas','contrab',B+q,.95,n,first?.85:.75);wb=n}
      // accompagnamento del piano
      if(!ps||bal){b.c.forEach((c,h)=>{const nb=4/b.c.length,v=voic(c,comp);comp=Math.max(56,Math.min(64,Math.round(v.reduce((a,x)=>a+x,0)/v.length)));
        const pat=bal?[[0,nb*.95]]:pick(nb===4?[[[0,1.4],[1.5,.4]],[[1.5,.5],[3.5,.4]],[[.5,.4],[2.5,1]],[[1,.5]],[[0,.4],[2.5,.5]]]:[[[0,.5]],[[.5,1]],[[1.5,.4]]]);
        pat.forEach(([t,d])=>v.forEach((n,k)=>put('pia','piano',B+h*nb+t+(bal?k*.03:0),d,n,bal?.42:R(.4,.55))))})}
      else b.c.forEach((c,h)=>{const nb=4/b.c.length;if(hit(.8))voic(c,54,3).forEach(n=>put('pia','piano',B+h*nb+pick([0,.5,1.5].filter(x=>x<nb)),.6,n,.4))});
    }
    // linee: note dell'accordo sui tempi forti, scala e cromatismi in mezzo
    const linea=(b0,nb,p,k,lo,hi,dens)=>{let n=(lo+hi)/2|0,t=pick([.5,1,0]),dir=1;const fine=nb*4;
      while(t<fine-1){const len=pick(bal?[4,5,6,7]:[7,8,10,12,14]);for(let j=0;j<len&&t<fine-.5;j++){const c=chordAt((b0+t)/4|0,(b0+t)%4),forte=t%1===0,S=grid(SC[c.q].map(i=>(c.r+i)%12),lo,hi),Q=grid(pcs(c),lo,hi);
          if(n>=hi-3)dir=-1;if(n<=lo+3)dir=1;if(hit(.14))dir=-dir;const g=n+dir*pick([1,2,2,3]);let m=nearest(forte?Q:S,g);if(m===n)m=nearest((forte?Q:S).filter(x=>x!==n),g);
          if(!forte&&hit(.16)){const nx=chordAt((b0+t+.5)/4|0,(b0+t+.5)%4),q=nearest(grid(pcs(nx),lo,hi),m+dir);m=q-dir} // nota di avvicinamento cromatica
          const lst=j===len-1,d=lst?pick([1,1.5]):bal&&hit(.35)?1:.5;put(p,k,b0+t,d*(d>.5?.9:.98),m,forte?R(.66,.8):R(.74,.9),{vb:d>=1,gh:j&&!lst&&hit(.08)});n=m;t+=d}
        t=Math.ceil(t)+pick(dens?[.5,1,1.5]:[1.5,2,2.5])}};
    // tema: un motivo di due battute che si adatta agli accordi
    const RIT=bal?[[[0,1.5],[1.5,.5],[2,2],[4,3]],[[0,2],[2,1],[3,1],[4,2.5]]]:[[[.5,.5],[1,1],[2.5,.5],[3,1.5],[5.5,.5],[6,1.2]],[[0,1.5],[1.5,.5],[2.5,1.5],[4.5,.5],[5,1.6]],[[1,.5],[1.5,.5],[2,.5],[2.5,1.5],[4.5,2]]];
    const motA={r:pick(RIT),c:Array.from({length:8},()=>pick([-3,-2,-1,1,2,3]))},motB={r:pick(RIT),c:Array.from({length:8},()=>pick([-3,-2,1,2,4]))};
    const tema=(b0,m,start,due)=>{for(let u=0;u<4;u++){let n=start+[0,-1,2,0][u]*2;m.r.forEach(([t,d],j)=>{const at=b0+u*8+t,c=chordAt(at/4|0,at%4),lungo=d>=1,S=grid((lungo?pcs(c):SC[c.q].map(i=>(c.r+i)%12)),58,79);n=nearest(S,n+m.c[j]*(u===3?-1:1));put('sol','sax',at,d*.93,n,R(.72,.86),{vb:d>=1.5});if(due){const h=nearest(grid(pcs(c),55,80),n+4);if(h!==n)put('chi',tr,at,d*.9,h,.55,{vb:d>=1.5})}})}};
    bars.forEach((b,i)=>{if((i-4)%8||i<4||i>=N)return;const B=i*4,pos=sez.filter(s=>s.b<=B).at(-1),k=(B-pos.b)/32;
      if(/Tema/.test(b.s)){const ponte=b.s==='Tema'?k===2:k===0;tema(B,ponte?motB:motA,ponte?70:66,!ponte&&(k>0||b.s!=='Tema'))}
      else if(/sax/.test(b.s))linea(B,8,'sol','sax',56,79,1);else if(/tromba/.test(b.s))linea(B,8,'chi',tr,60,82,1);else linea(B,8,'pia','piano',62,86,1)});
    const E=N*4;put('bas','contrab',E,3.5,fit(key+24,28,40),.8);voic(T,60).forEach((n,k)=>put('pia','piano',E+k*.09,3.8,n,.5));put('sol','sax',E,3.2,nearest(grid(pcs(T),58,76),67),.7,{vb:1});put('chi',tr,E,3.2,nearest(grid(pcs(T),62,79),72),.5,{vb:1});drum(kit,E,bal?'rull':'ride',.4);drum(kit,E,'cassa',.4);
  }
  // ---------- ROCK ----------
  else{
    const lento=energia===0,min=hit(.6);stile=lento?'Rock ballad':energia===2?'Hard rock':'Rock classico';bpm=Math.round(lento?R(72,84):energia===2?R(136,158):R(108,126));
    const q=min?'min':'maj',M=(d,k)=>C(d,k||(min?'min':'maj'));
    const V=pick(min?[[M(0),M(0),C(8,'maj'),C(10,'maj')],[M(0),C(10,'maj'),C(8,'maj'),C(10,'maj')],[M(0),C(3,'maj'),C(10,'maj'),M(5)]]:[[M(0),M(0),M(5),M(0)],[M(0),C(10,'maj'),M(5),M(0)],[M(0),C(9,'min'),M(5),M(7)]]);
    const K=pick(min?[[C(8,'maj'),C(10,'maj'),M(0),M(0)],[C(3,'maj'),C(10,'maj'),M(0),C(8,'maj')],[M(0),C(8,'maj'),C(3,'maj'),C(10,'maj')]]:[[M(0),M(7),C(9,'min'),M(5)],[M(5),M(7),M(0),M(0)],[M(0),M(5),M(7),M(5)]]);
    sec('Intro',V);sec('Strofa',[...V,...V]);sec('Ritornello',[...K,...K]);sec('Strofa',[...V,...V]);sec('Ritornello',[...K,...K]);sec('Assolo',lento?[...V,...V]:[...V,...V,...K,...K]);sec('Ritornello',[...K,...K,...(energia===2?K:[])]);sec('Finale',[M(0)]);
    const N=bars.length-1,kit='brock',pent=(min?[0,3,5,7,10]:[0,2,4,7,9]).map(i=>(key+i)%12),riffR=pick([[0,.5,1.5,2,3,3.5],[0,.75,1.5,2.5,3],[0,.5,1,2.5,3.5]]),riffN=riffR.map((_,i)=>i?pick([0,0,3,5,10,12]):0);
    const kick=pick([[0,1.5,2],[0,2,2.5],[0,.5,2.5]]);
    for(let i=0;i<N;i++){const B=i*4,b=bars[i],c=b.c[0],rit=b.s==='Ritornello',str=b.s==='Strofa',as=b.s==='Assolo',nuova=!i||bars[i-1].s!==b.s,ult=bars[i+1].s!==b.s||(rit&&sez.some(s=>s.b===B+4));
      if(nuova||sez.some(s=>s.b===B))drum(kit,B,'crash',.85);
      for(let q=0;q<4;q++){for(const o of[0,.5])if(!(ult&&q>=2)){if(rit||as)drum(kit,B+q+o,as?'ride':energia===2?'ha':'hh',o?.45:.7);else if(!lento||!o||b.s!=='Intro')drum(kit,B+q+o,'hh',o?.4:.62)}
        if(q%2&&!(ult&&q===3))drum(kit,B+q,lento&&str?'bordo':'rull',.92)}
      kick.forEach(k=>drum(kit,B+k,'cassa',.9));
      if(ult)(lento?[[2.5,'tomA'],[3,'tomM'],[3.5,'tomB']]:[[2.5,'rull'],[2.75,'rull'],[3,'tomA'],[3.25,'tomA'],[3.5,'tomM'],[3.75,'tomB']]).forEach(([t,n])=>drum(kit,B+t,n,.8));
      const ro=fit(c.r+24,28,39);
      if(lento&&str)[0,1.5,2].forEach(t=>put('bas','plettro',B+t,t===1.5?.45:1.4,ro,.75));else for(let e=0;e<8;e++)put('bas','plettro',B+e/2,.46,e===7&&hit(.4)?fit(bars[i+1].c[0].r+24,28,39)-1:ro+(e===6&&hit(.25)?12:0),e%2?.68:.84);
      // due chitarre, una per lato
      const g=fit(c.r+36,38,49),pow=(t,d,v,oct)=>[['distorta',-.75],['crunch',.75]].forEach(([k,pn],s)=>[0,7,...(oct?[12]:[])].forEach((n,j)=>put('chi',k,B+t+j*.012+s*.01,d,g+n,v*(j?.8:1),{pan:pn})));
      if(lento&&(str||b.s==='Intro')){const v=[0,7,12,CH[c.q][1]+12,19,CH[c.q][1]+12,12,7];v.forEach((n,e)=>put('chi','pulita',B+e/2,1.1,fit(g+n,40,74),e%2?.55:.7,{pan:e%2?.35:-.35}))}
      else if(b.s==='Intro'||(str&&energia===2)){riffR.forEach((t,j)=>{const nt=riffR[j+1]??4;pow(t,Math.min(.45,(nt-t)*.8),.8);if(riffN[j]&&t%1)[['distorta',-.75],['crunch',.75]].forEach(([k,pn])=>put('chi',k,B+t,.4,nearest(grid(pent,g,g+14),g+riffN[j]),.6,{pan:pn}))})}
      else if(str)for(let e=0;e<8;e++)pow(e/2,e%4===0?.42:.2,e%4===0?.8:.55);
      else if(as)pow(0,1.9,.7),pow(2,1.8,.65);else{pow(0,1.4,.9,1);pow(1.5,.45,.75,1);pow(2,1.8,.85,1)}
      if(rit||as||lento)CH[c.q].concat(12).forEach(n=>put('pia','organo',B,3.95,near((c.r+n)%12,62)+(n===12?12:0),rit?.5:.36));
    }
    const G=grid(pent,57,81),mot={r:pick([[[0,1],[1,.5],[1.5,1.5],[3,1],[4,3]],[[0,1.5],[1.5,.5],[2,2],[4,1.5],[5.5,.5],[6,1.6]],[[.5,.5],[1,1],[2,.5],[2.5,1.5],[4,2.8]]]),c:Array.from({length:8},()=>pick([-2,-1,-1,1,1,2]))};
    const strofa={r:pick([[[1,.5],[1.5,.5],[2,1.5]],[[.5,.5],[1,.5],[1.5,2]],[[2,.5],[2.5,.5],[3,1.6]]]),c:[1,1,-1,-2]};
    const canta=(B,nb,m,start,v)=>{for(let u=0;u<nb/2;u++){let n=start+[0,2,0,-2][u%4];m.r.forEach(([t,d],j)=>{const at=B+u*8+t,c=chordAt(at/4|0,at%4),I=d>=1?G.filter(x=>pcs(c).includes(x%12)):G;n=nearest(I.length?I:grid(pcs(c),57,81),n+m.c[j]*2);put('sol','crunch',at,d*.95,n,v,{vb:d>=1.4,sl:d>=1.4&&hit(.5)?-2:0})})}};
    sez.forEach((s,j)=>{const nb=((sez[j+1]?.b??N*4)-s.b)/4;if(s.n==='Strofa')canta(s.b,nb,strofa,64,.62);else if(s.n==='Ritornello')canta(s.b,nb,mot,71,.82);
      else if(s.n==='Assolo'){let k=6,t=0;const F=nb*4;while(t<F-1){const run=hit(.45)&&!lento,lick=G.length>5&&pick([[-1,-1,1],[1,1,-1],[2,-1,-1],[-2,1,1]]);if(run)for(let j=0;j<8&&t<F-.5;j++){k=Math.max(0,Math.min(G.length-1,k+lick[j%3]));put('sol','crunch',s.b+t,.24,G[k],R(.75,.9));t+=.25}else for(const d of pick([[.5,.5,1],[1,.5,.5],[.5,.5,.5,.5]])){k=Math.max(0,Math.min(G.length-1,k+pick([-2,-1,1,1,2])));put('sol','crunch',s.b+t,d*.95,G[k],R(.78,.92),{sl:d===1?-2:0,vb:d===1});t+=d}
        const c=chordAt((s.b+t)/4|0,(s.b+t)%4),n=nearest(grid(pcs(c),64,83),G[k]+2),d=pick([1.5,2,2.5]);if(t<F-.5)put('sol','crunch',s.b+t,Math.min(d,F-t),n,.92,{sl:-2,vb:1});k=G.indexOf(nearest(G,n));t+=d}}});
    const E=N*4,g=fit(key+36,38,49);[['distorta',-.75],['crunch',.75]].forEach(([k,pn])=>[0,7,12].forEach(n=>put('chi',k,E,4,g+n,.95,{pan:pn})));put('bas','plettro',E,4,fit(key+24,28,39),.9);put('sol','crunch',E,4,nearest(grid([key],64,80),72),.8,{vb:1,sl:-2});CH[q].forEach(n=>put('pia','organo',E,4,near((key+n)%12,62),.5));drum(kit,E,'crash',1);drum(kit,E,'cassa',1);
  }
  // dai movimenti ai secondi: swing e piccole imprecisioni umane
  const spb=60/bpm,sw=(b,ns)=>{const i=Math.floor(b+1e-6),f=b-i;return i+(ns||swing===.5?f:f<.5?f*2*swing:swing+(f-.5)*2*(1-swing))};
  const out=ev.map(e=>{const a=sw(e.b,e.ns),z=sw(e.b+e.d,e.ns);return{p:e.p,k:e.k,t:Math.max(0,.15+a*spb+(e.dr?R(-.004,.004):R(-.008,.01))),d:Math.max(.06,(z-a)*spb),n:e.n,v:Math.min(1,e.v),pan:e.pan,sl:e.sl||0,vb:e.vb?1:0,dr:e.dr}}).sort((a,b)=>a.t-b.t);
  const strum=PARTI[genere].map(([id,nome])=>({id,nome:id==='sol'&&genere==='rock'?'Solista':nome}));
  return{genere,seme,energia,titolo:pick(TIT[genere][0])+' '+pick(TIT[genere][1]),stile,tono:NOMI[key],key,bpm,ev:out,parti:strum,sezioni:sez.map(s=>({n:s.n,t:.15+s.b*spb})),battute:bars,spb,durata:.15+bars.length*4*spb+2.2};
}

// ---------- il tuo brano: stessa band, ma accordi, ritmo e ruoli li decidi tu ----------
// progetto: {nome,g,key,min,bpm,sw,seme,sez:[{t,acc:[[[grado,tipo],...],...],rit:[4 righe da 8],band,lead,mel,ms,int,gri}]}
const RIGHE=['cassa','rull','hh','ride'],SW=[.5,.585,.665];
const RITMI={rock:[['Dritto','x...x...','..x...x.','xxxxxxxx','........'],['Spinta','x..xx...','..x...x.','xxxxxxxx','........'],['Mezzo tempo','x.....x.','....x...','x.x.x.x.','........'],['Aperto','x..xx.x.','..x...x.','........','xxxxxxxx'],['Tamburi','x.xxx.xx','..x...x.','x...x...','........'],['Ballabile','x.x.x.x.','..x...x.','.x.x.x.x','........'],['In levare','....x...','....x...','.x.x.x.x','........'],['Punk','x.x.x.x.','.x.x.x.x','xxxxxxxx','........']],
blues:[['Shuffle','x...x...','..x...x.','xxxxxxxx','........'],['Boogie','x.x.x.x.','..x...x.','........','xxxxxxxx'],['Lento','x...x..x','..x...x.','x.x.x.x.','........'],['Treno','x.x.x.x.','xxxxxxxx','..x...x.','........'],['Texas','x..xx..x','..x...x.','xxxxxxxx','........'],['Rumba','x..x..x.','...x..x.','x.xx.xx.','........'],['Funky','x..x..x.','..x..xx.','xxxxxxxx','........'],['Piatto pieno','x..xx.x.','..x...x.','........','x.xxx.xx']],
jazz:[['Swing','........','........','..x...x.','x.xxx.xx'],['Leggero','x.......','..x...x.','..x...x.','x.x.x.x.'],['Latino','x..xx..x','...x..x.','..x...x.','xxxxxxxx'],['Funk','x..x..x.','..x...x.','xxxxxxxx','........'],['Bossa','x..xx..x','x..x..x.','xxxxxxxx','........'],['Ballad','x...x...','..x...x.','..x...x.','x...x...'],['Samba','x.xxx.xx','.x.x..x.','..x...x.','xxxxxxxx'],['Spinto','x...x...','...x..x.','..x...x.','x.xxx.xx']]};
const ritmo=(g,i)=>RITMI[g][i].slice(1).map(s=>[...s].map(c=>+(c==='x')));
const LEAD={rock:{sol:['crunch',57,81],chi:['pulita',55,76],pia:['organo',60,80]},blues:{sol:['armonica',62,84],chi:['crunch',57,79],pia:['piano',64,86]},jazz:{sol:['sax',57,79],chi:['tromba',60,82],pia:['piano',62,86]}};
const PENT=(g,min)=>g==='blues'?[0,3,5,6,7,10]:min?[0,3,5,7,10]:[0,2,4,7,9];
// righe della griglia melodia, dal basso: note del genere a partire dalla tonica
const scalaMel=p=>{const s=p.g==='jazz'?(p.min?[0,2,3,5,7,9,11]:[0,2,4,5,7,9,11]):PENT(p.g,p.min),b=60+((p.key-60)%12+12)%12,o=[];for(let i=0;i<9;i++)o.push((b>66?b-12:b)+s[i%s.length]+12*(i/s.length|0));return o};
function arrangia(p,solo=null){
  const g=p.g,scelte=solo==null?p.sez.map((s,i)=>i):[solo],loop=solo!=null,fin=loop?0:p.fin||0,sfuma=fin===3,key=p.key,kit=g==='rock'?'brock':g==='blues'?'bblues':p.bpm<92?'bspazz':'bjazz',swing=SW[p.sw],spb=60/p.bpm;
  const ev=[],bars=[],sez=[];scelte.forEach(i=>{const s=p.sez[i];sez.push({n:s.t,b:bars.length*4,i});s.acc.forEach((a,j)=>bars.push({c:a.map(([d,q])=>({r:(key+d)%12,q})),s:s.t,z:s,i,j,last:j===s.acc.length-1}))});
  if(!loop&&!sfuma){bars.push({c:[{...bars[0].c[0],r:key,q:g==='rock'?(p.min?'min':'maj'):g==='blues'?(p.min?'m7':'7'):p.min?'m6':'maj7'}],s:'Finale',fine:1});sez.push({n:'Finale',b:(bars.length-1)*4})}
  const N=bars.length-(loop||sfuma?0:1),chordAt=(i,b)=>{const q=bars[(i%bars.length+bars.length)%bars.length];return q.c[Math.min(q.c.length-1,b/4*q.c.length|0)]},at=b=>chordAt(b/4|0,b%4);
  let r;const pick=a=>a[r()*a.length|0],R=(a,b)=>a+r()*(b-a),hit=x=>r()<x;
  const put=(o,k,b,d,n,v,x)=>ev.push({p:o,k,b,d,n,v,...x}),pent=PENT(g,p.min).map(i=>(key+i)%12);
  let wb=36,comp=60;
  for(let i=0;i<N;i++){const B=i*4,b=bars[i],z=b.z,int=z.int,on=k=>z.band.includes(k)||z.lead===k,ld=z.lead;r=rng(p.seme*7919+b.i*613+b.j*31+int);
    const drum=(t,n,v)=>put('bat',kit,B+t,2,DRUM[n],v*R(.93,1.05),{dr:1});
    if(on('bat')){const vi=[.72,.86,1][int];if(!b.j&&int&&(!loop||b.i))drum(0,'crash',.6*vi+.1);const fl=z.fill??1,fill=fl&&b.last&&int&&(z.acc.length>2||fl===2);
      z.rit.forEach((row,y)=>row.forEach((x,e)=>{if(!x||fill&&e>=(fl===2?2:6))return;const f=e%2,v=[[.88,.7],[.86,.5],[.6,.42],[.62,.44]][y][f]*vi*(g==='jazz'&&y<2?.6:1);drum(e/2,RIGHE[y]==='hh'&&g==='jazz'?'hp':RIGHE[y]==='ride'&&kit==='bspazz'&&y===3?'ride':RIGHE[y],v)}));
      if(g==='jazz'&&int===2&&hit(.5))drum(pick([.5,1.5,2.5,3.5]),'rull',.35);
      if(fill)(fl===2?(g==='rock'?[[1,'rull'],[1.25,'rull'],[1.5,'rull'],[1.75,'rull'],[2,'tomA'],[2.25,'tomA'],[2.5,'tomM'],[2.75,'tomM'],[3,'tomB'],[3.25,'tomB'],[3.5,'rull'],[3.75,'rull']]:[[1,'rull'],[1.5,'tomA'],[2,'rull'],[2.5,'tomM'],[3,'tomA'],[3.5,'tomB']]):g==='rock'?[[3,'tomA'],[3.25,'tomA'],[3.5,'tomM'],[3.75,'tomB']]:[[3,'rull'],[3.5,'tomB']]).forEach(([t,n])=>drum(t,n,.78*vi))}
    b.c.forEach((c,h)=>{const nb=4/b.c.length,st=B+h*nb,nx=h<b.c.length-1?b.c[h+1]:chordAt(i+1,0),third=CH[c.q][1],ro=fit(c.r+24,28,40);
      // basso
      if(on('bas')){if(g==='rock'){if(!int)[0,1.5,2,3.5].filter(t=>t<nb).forEach(t=>put('bas','plettro',st+t,t%2?.45:1.4,ro,.72));else for(let e=0;e<nb*2;e++)put('bas','plettro',st+e/2,.46,e===nb*2-1&&hit(.4)?fit(nx.r+24,28,40)-1:ro,e%2?.68:.84)}
        else if(g==='jazz'&&!int){put('bas','contrab',st,nb*.6,ro,.8);if(nb===4)put('bas','contrab',st+2.5,1.3,fit(ro+(CH[c.q][2]),29,48),.62)}
        else for(let q=0;q<nb;q++){let n;if(g==='blues'){n=ro+(nb===2?[0,7]:[0,third,7,int===2?10:9])[q];if(q===nb-1&&hit(.5)){const t=fit(nx.r+24,28,40);n=t+(n>t?1:-1)}put('bas','basso',st+q,.9,n,.85);if(int===2)put('bas','basso',st+q+.5,.35,n,.6)}
          else{if(!q)n=fit(near(c.r,wb),28,50);else if(q===nb-1&&(nx.r!==c.r||nx.q!==c.q)){n=near(nx.r,wb)+(hit(.5)?1:-1)}else{const o=grid(pcs(c),28,50).filter(x=>x!==wb&&Math.abs(x-wb)<8);n=pick(o.length?o:[wb])}n=fit(n,28,50);put('bas','contrab',st+q,.95,n,q?.75:.85);wb=n}}}
      // chitarra ritmica (nel jazz al suo posto c'è la tromba)
      if(on('chi')&&ld!=='chi'&&g==='rock'){const q=fit(c.r+36,38,49),pow=(t,d,v,o)=>[['distorta',-.75],['crunch',.75]].forEach(([k,pan],s)=>[0,CH[c.q][2]===6?6:7,...(o?[12]:[])].forEach((n,j)=>put('chi',k,st+t+j*.012+s*.01,d,q+n,v*(j?.8:1),{pan})));
        if(!int){const v=[0,7,12,third+12,19,third+12,12,7];for(let e=0;e<nb*2;e++)put('chi','pulita',st+e/2,1.1,fit(q+v[e],40,74),e%2?.55:.7,{pan:e%2?.35:-.35})}
        else if(int===1)for(let e=0;e<nb*2;e++)pow(e/2,e%4?.2:.42,e%4?.55:.8);
        else{pow(0,Math.min(1.4,nb*.7),.9,1);if(nb===4){pow(1.5,.45,.75,1);pow(2,1.8,.85,1)}}}
      if(on('chi')&&ld!=='chi'&&g==='blues'){const q=fit(c.r+36,40,51);if(!int){voic(c,60).forEach((n,k)=>{put('chi','pulita',st+1+k*.02,.5,n,.5);if(nb===4)put('chi','pulita',st+3+k*.02,.45,n,.5)})}
        else for(let t=0;t<nb;t++)for(const o of[0,.5]){put('chi','acustica',st+t+o,o?.3:.45,q,o?.5:.72);put('chi','acustica',st+t+o+.01,o?.3:.45,q+(t%2?9:7),o?.45:.68)}}
      if(on('chi')&&ld!=='chi'&&g==='jazz'&&!ld)voic(c,66,2).forEach(n=>put('chi',int?'tromba':'sordina',st,nb*.8,fit(n,60,80),.5,{vb:1}));
      // piano e organo
      if(on('pia')&&ld!=='pia'){if(g==='rock')CH[c.q].concat(12).forEach(n=>put('pia','organo',st,nb-.05,near((c.r+n)%12,62)+(n===12?12:0),[.4,.44,.52][int]));
        else{const v=voic(c,comp,g==='blues'?3:4);comp=Math.max(56,Math.min(64,Math.round(v.reduce((a,x)=>a+x,0)/v.length)));const pat=!int?[[0,nb*.95]]:pick(nb===4?[[[0,1.4],[1.5,.4]],[[1.5,.5],[3.5,.4]],[[.5,.4],[2.5,1]],[[0,.4],[2.5,.5]]]:[[[0,.5]],[[.5,1]],[[1.5,.4]]]);
          pat.forEach(([t,d])=>v.forEach((n,k)=>put('pia','piano',st+t+(int?0:k*.03),d,n,int?R(.42,.56):.44)));if(g==='blues')put('pia','piano',st,nb*.8,fit(c.r+36,36,47),.45)}}
      else if(ld==='pia'&&on('pia')&&g!=='rock')voic(c,53,3).forEach(n=>put('pia','piano',st,nb*.6,n,.36));
    });
    if(on('sol')&&ld!=='sol'&&!b.j%2&&g==='rock'&&int===2){const n=nearest(grid(pcs(b.c[0]),64,81),74);put('sol','crunch',B,3.6,n,.4,{vb:1})}
  }
  // melodia di ogni sezione
  sez.forEach(q=>{if(q.i==null)return;const z=p.sez[q.i],nb=z.acc.length,F=nb*4,B=q.b;if(!z.lead)return;const[k,lo,hi]=LEAD[g][z.lead],o=z.lead;r=rng(p.seme*131+q.i*7+(z.ms||1)*9973);
    const jz=g==='jazz',S=(c,L)=>jz?grid(SC[c.q].map(i=>(c.r+i)%12),L??lo,hi):grid(pent,L??lo,hi),Q=c=>{const a=grid(pcs(c),lo,hi),s=jz?a:a.filter(n=>pent.includes(n%12));return s.length?s:a};
    if(z.mel==='mia'){const sc=scalaMel(p);for(let u=0;u<nb;u+=2)z.gri.forEach((y,e)=>{if(y<0||e>=(nb-u)*8||e&&z.gri[e-1]===y)return;let l=1;while(e+l<16&&z.gri[e+l]===y&&e+l<(nb-u)*8)l++;put(o,k,B+u*4+e/2,l*.48,fit(sc[y],lo,hi+4),.82,{vb:l>2,sl:!jz&&l>2?-1:0})});return}
    if(z.mel==='tema'){const mot=()=>{const o=[];let t=pick([0,0,.5,1]);while(t<6){const d=pick(z.int?[.5,.5,1,1,1.5]:[1,1.5,2]);if(!hit(.12))o.push([t,Math.min(d,7-t)]);t+=d}return{r:o,c:o.map(()=>pick([-2,-1,-1,1,1,2,3]))}},A=mot(),D=mot();
      for(let u=0;u<nb;u+=2){const m=u%8===6?D:A;let n=lo+(hi-lo)*.55+[0,2,0,-1][u/2%4];m.r.forEach(([t,d],j)=>{if(t>=(nb-u)*4-.5)return;const b=B+u*4+t,c=at(b),fin=j===m.r.length-1||d>=1;n=nearest(fin?Q(c):S(c),n+m.c[j]*1.5);put(o,k,b,(j===m.r.length-1?Math.min(2,(nb-u)*4-t):d)*.94,n,R(.72,.86),{vb:fin&&d>=1,sl:!jz&&d>=1&&hit(.4)?-1.5:0})})}
      if(jz&&o!=='chi'&&z.band.includes('chi'))ev.filter(e=>e.p===o&&e.b>=B&&e.b<B+F&&e.k===k&&e.d>.6).forEach(e=>{const h=nearest(grid(pcs(at(e.b)),60,82),e.n+4);if(h!==e.n)put('chi',z.int?'tromba':'sordina',e.b,e.d,h,.52,{vb:e.d>1})});return}
    // assolo
    let n=(lo+hi)/2|0,t=pick([0,.5]),dir=1;while(t<F-1){const len=pick(z.int===2?[6,8,10]:z.int?[4,5,6,8]:[3,4,5]);for(let j=0;j<len&&t<F-.5;j++){const c=at(B+t),lst=j===len-1,forte=t%1===0&&jz;if(n>=hi-3)dir=-1;if(n<=lo+3)dir=1;if(hit(.2))dir=-dir;const pool=(lst||forte?Q(c):S(c)),alt=pool.filter(x=>x!==n);n=nearest(alt.length?alt:pool,n+dir*pick([1,2,2,3]));
        const d=lst?pick([1.5,2]):z.int===2&&g!=='jazz'&&hit(.4)?.25:!z.int&&hit(.5)?1:.5;put(o,k,B+t,Math.min(d,F-t)*.95,n,lst?.88:R(.7,.88),{vb:lst,sl:!jz&&(lst||hit(.12))?-1.5:0});t+=d}
      t=Math.ceil(t*2)/2+pick(z.int?[.5,1]:[1,1.5,2])}});
  r=rng(p.seme);
  if(!loop&&!sfuma){const E=N*4,c=bars[N].c[0],l=p.sez.at(-1),on=k=>l.band.includes(k)||l.lead===k,D=(n,v)=>put('bat',kit,E,2,DRUM[n],v,{dr:1});if(on('bat')){D('cassa',.9);D('crash',g==='jazz'?.45:.9)}if(on('bas'))put('bas',g==='rock'?'plettro':g==='jazz'?'contrab':'basso',E,3.5,fit(key+24,28,40),.85);
    if(on('pia'))(g==='rock'?CH[c.q].map(n=>near((c.r+n)%12,62)):voic(c,61)).forEach((n,k)=>put('pia',g==='rock'?'organo':'piano',E+k*.05,3.6,n,.55));
    if(on('chi')){if(g==='rock')[['distorta',-.75],['crunch',.75]].forEach(([k,pan])=>[0,7,12].forEach(n=>put('chi',k,E,3.8,fit(key+36,38,49)+n,.9,{pan})));else if(g==='blues')voic(c,58).forEach((n,k)=>put('chi','acustica',E+k*.04,3.4,n,.65))}
    if(l.lead){const[k,lo,hi]=LEAD[g][l.lead];put(l.lead,k,E,3.4,nearest(grid([key],lo,hi),(lo+hi)/2),.76,{vb:1})}}
  if(fin===1)ev.forEach(e=>{if(e.b>=N*4&&!e.dr)e.d=.4});
  // rallentando: il tempo si allarga nelle ultime due battute
  const conta=!loop&&p.conta?4:0,T0=(loop?.02:.15)+conta*spb,b0=Math.max(0,N*4-8),mb=b=>fin===2&&b>b0?b+.035*(b-b0)**2:b;
  const sw=b=>{const i=Math.floor(b+1e-6),f=b-i;return i+(swing===.5?f:f<.5?f*2*swing:swing+(f-.5)*2*(1-swing))};
  const out=ev.map(e=>{const a=mb(sw(e.b));return{p:e.p,k:e.k,t:Math.max(0,T0+a*spb+(e.dr?R(-.004,.004):R(-.008,.01))),d:Math.max(.06,(mb(sw(e.b+e.d))-a)*spb),n:e.n,v:Math.min(1,e.v),pan:e.pan,sl:e.sl||0,vb:e.vb?1:0,dr:e.dr}});
  for(let i=0;i<conta;i++)out.push({p:'bat',k:kit,t:.15+i*spb,d:.3,n:DRUM.bordo,v:.85,sl:0,vb:0,dr:1});out.sort((a,b)=>a.t-b.t);
  const dur=bars.length*4*spb,fine=fin===1?(N*4+1)*spb+1.3:fin===2?mb(bars.length*4)*spb+2.2:sfuma?dur:dur+2.2;
  return{genere:g,mio:1,T0,b0:fin===2?b0:-1,mix:p.mix,amb:p.amb,sfuma:sfuma?T0+dur-Math.min(dur*.5,32*spb):0,giro:loop?dur:0,titolo:loop?p.sez[solo].t:p.nome,stile:{rock:'Rock',blues:'Blues',jazz:'Jazz'}[g],tono:NOMI[key]+(p.min?' minore':' maggiore'),key,bpm:p.bpm,ev:out,parti:PARTI[g].map(([id,nome])=>({id,nome})),sezioni:sez.map(s=>({n:s.n,t:T0+mb(s.b)*spb})),battute:bars.map(b=>({c:b.c,s:b.s})),spb,durata:loop?dur:T0+fine};
}
// secondi -> movimenti, tenendo conto di conta iniziale e rallentando
const posizione=(s,t)=>{const x=(t-s.T0)/s.spb;if(s.b0<0||x<=s.b0)return x;return s.b0+(Math.sqrt(1+4*.035*(x-s.b0))-1)/.07};
// giri pronti: nome e accordi per battuta; più accordi nella stessa battuta con "+"
const GR={rock:{0:[['Tre accordi','0:maj 5:maj 7:maj 5:maj'],['Inno','0:maj 7:maj 9:min 5:maj'],['Strada','0:maj 10:maj 5:maj 0:maj'],['Salita','5:maj 7:maj 0:maj 0:maj']],1:[['Notturno','0:min 8:maj 3:maj 10:maj'],['Galoppo','0:min 0:min 8:maj 10:maj'],['Discesa','0:min 10:maj 8:maj 7:maj'],['Tempesta','0:min 3:maj 10:maj 5:min']]},
blues:{0:[['Dodici battute','0:7 0:7 0:7 0:7 5:7 5:7 0:7 0:7 7:9 5:7 0:7 0:7+7:9'],['Cambio rapido','0:7 5:7 0:7 0:7 5:7 5:7 0:7 9:7 2:7 7:9 0:7+9:7 2:7+7:9'],['Otto battute','0:7 7:7 5:7 5:7 0:7 7:7 0:7+5:7 0:7+7:9'],['Finalino','7:9 5:7 0:7 0:7+7:9']],1:[['Blues minore','0:m7 0:m7 0:m7 0:m7 5:m7 5:m7 0:m7 0:m7 8:7 7:7 0:m7 0:m7+7:7'],['Otto minore','0:m7 0:m7 5:m7 5:m7 8:7 7:7 0:m7 7:7'],['Vamp','0:m7 5:7 0:m7 5:7'],['Finalino','8:7 7:7 0:m7 0:m7+7:7']]},
jazz:{0:[['Due cinque uno','2:m7 7:7 0:maj7 0:maj7+9:7'],['Giro classico','0:maj7+9:7 2:m7+7:7 4:m7+9:7 2:m7+7:7 7:m7+0:7 5:maj7+10:7 4:m7+9:7 2:m7+7:7'],['Ponte','4:7 4:7 9:7 9:7 2:7 2:7 7:7 7:7'],['Passeggiata','0:maj7 9:7 2:m7 7:7 4:m7 9:7 2:m7+7:7 0:6']],1:[['Due cinque minore','2:m7b5 7:7 0:m6 0:m6'],['Autunnale','5:m7 10:7 3:maj7 8:maj7 2:m7b5 7:7 0:m6 0:m6'],['Fumoso','0:m6 8:7 0:m6 2:m7b5+7:7'],['Ponte','5:m7 10:7 3:maj7 3:maj7 8:maj7 2:m7b5 7:7 7:7']]}};
const leggiGiro=s=>s.split(' ').map(b=>b.split('+').map(c=>{const[d,q]=c.split(':');return[+d,q]})),giri=(g,m)=>GR[g][m?1:0].map(([n,s])=>({n,acc:leggiGiro(s)}));
const nuovaSez=(g,min,t,giro,lead,mel,int,rit=0,rep=1)=>{const a=giri(g,min)[giro].acc;return{t,acc:Array.from({length:rep},()=>a.map(b=>b.map(c=>[...c]))).flat(),rit:ritmo(g,rit),band:['bat','bas','chi','pia'].concat(lead==='sol'?['sol']:[]),lead,mel,ms:1+Math.random()*9999|0,int,gri:Array(16).fill(-1),fill:1}};
function nuovo(g){const min=g==='rock'?1:0,z=(...a)=>nuovaSez(g,min,...a);return{nome:'Il mio '+g,g,key:{rock:4,blues:9,jazz:5}[g],min,bpm:{rock:118,blues:104,jazz:138}[g],sw:{rock:0,blues:2,jazz:2}[g],seme:1+Math.random()*1e6|0,
  sez:g==='rock'?[z('Intro',1,'','tema',1),z('Strofa',0,'sol','tema',1,0,2),z('Ritornello',2,'sol','tema',2,1,2),z('Assolo',0,'sol','assolo',2,3,2),z('Ritornello',2,'sol','tema',2,1,2)]:g==='blues'?[z('Intro',3,'','tema',1),z('Tema',0,'sol','tema',1),z('Assolo',0,'chi','assolo',2,1),z('Tema',0,'sol','tema',1)]:[z('Intro',0,'','tema',0,1),z('Tema',1,'sol','tema',1),z('Ponte',2,'chi','tema',1),z('Assolo',1,'sol','assolo',2),z('Tema',1,'sol','tema',1)]}}
const ORD=['bat','bas','chi','pia','sol'];
// mixer del progetto: volume, posizione, riverbero, tono, eco
const MIXV=[['Volume',0,150,100],['Posizione',-100,100,0],['Riverbero',0,200,100],['Tono',-50,50,0],['Eco',0,100,0]];
const SCENE=[['Naturale',1,{}],['Club intimo',0,{bat:[80,0,60,-10,0],bas:[110,0,100,-5,0],sol:[105,0,70,0,0]}],['Notturno',2,{bat:[75,0,140,-20,0],bas:[105,0,100,-10,0],chi:[90,0,140,-15,15],pia:[95,0,150,-15,0],sol:[105,0,170,-8,30]}],['Grande palco',3,{bat:[115,0,130,10,0],bas:[105,0,100,5,0],chi:[110,0,110,8,0],pia:[95,0,120,5,0],sol:[115,0,140,10,28]}],['Disco vecchio',0,{bat:[95,0,60,-45,0],bas:[85,0,60,-35,0],chi:[100,0,60,-42,0],pia:[105,0,60,-42,0],sol:[105,0,60,-38,0]}]];
const scena=i=>({amb:SCENE[i][1],mix:Object.fromEntries(ORD.map(k=>[k,SCENE[i][2][k]||MIXV.map(m=>m[3])]))});
// tiene solo dati validi: vale per i progetti salvati e per i codici ricevuti
const intr=(v,a,b,d)=>Number.isFinite(+v)&&v!==null&&v!==''?Math.max(a,Math.min(b,Math.round(+v))):d;
function pulisci(o){if(!o||typeof o!=='object'||!MIX[o.g]||!Array.isArray(o.sez))return null;const g=o.g,tx=(s,d)=>String(s??'').replace(/[<>&"'\u0000-\u001f]/g,'').trim().slice(0,32)||d;
  const sez=o.sez.slice(0,16).map(z=>{const acc=(Array.isArray(z?.acc)?z.acc:[]).slice(0,24).map(b=>(Array.isArray(b)?b:[]).slice(0,2).filter(c=>Array.isArray(c)&&CH[c[1]]&&Object.hasOwn(CH,c[1])).map(c=>[intr(c[0],0,11,0),c[1]])).filter(b=>b.length);if(!acc.length)return null;
    const lead=['sol','chi','pia'].includes(z.lead)?z.lead:'',band=ORD.filter(k=>Array.isArray(z.band)&&z.band.includes(k));return{t:tx(z.t,'Parte'),acc,rit:[0,1,2,3].map(y=>Array.from({length:8},(_,e)=>z.rit?.[y]?.[e]?1:0)),band,lead,mel:['tema','assolo','mia'].includes(z.mel)?z.mel:'tema',ms:intr(z.ms,1,9999,1),int:intr(z.int,0,2,1),gri:Array.from({length:16},(_,e)=>intr(z.gri?.[e],-1,8,-1)),fill:intr(z.fill,0,2,1)}}).filter(Boolean);
  return sez.length?{id:intr(o.id,0,9e15,0),nome:tx(o.nome,'Il mio brano'),g,key:intr(o.key,0,11,0),min:o.min?1:0,bpm:intr(o.bpm,50,220,110),sw:intr(o.sw,0,2,0),seme:intr(o.seme,1,1e9,1),sez,fin:intr(o.fin,0,3,0),conta:o.conta?1:0,amb:intr(o.amb,0,3,1),mix:Object.fromEntries(ORD.map(k=>[k,MIXV.map(([,a,b,d],i)=>intr(o.mix?.[k]?.[i],a,b,d))]))}:null}
// da un brano della Musica infinita a un progetto modificabile
function daBrano(s){const min=['min','m6','m7'].includes(s.battute.at(-1).c[0].q)?1:0,z=[];s.sezioni.forEach((q,i)=>{const a=Math.round((q.t-.15)/s.spb/4),b=i+1<s.sezioni.length?Math.round((s.sezioni[i+1].t-.15)/s.spb/4):s.battute.length;if(q.n==='Finale')return;const ass=/Assolo/.test(q.n),lead=q.n==='Intro'?'':/chitarra|tromba/.test(q.n)?'chi':/piano/.test(q.n)?'pia':'sol',acc=s.battute.slice(a,b).map(x=>x.c.map(c=>[(c.r-s.key+12)%12,c.q]));
    for(let k=0;k<acc.length;k+=24)z.push({t:q.n.replace('Tema finale','Tema').slice(0,20)+(k?' 2':''),acc:acc.slice(k,k+24),rit:ritmo(s.genere,s.genere==='rock'?(q.n==='Assolo'?3:0):s.genere==='blues'?(s.energia===0?2:ass?1:0):s.energia?0:1),band:['bat','bas','chi','pia'].concat(lead==='sol'?['sol']:[]),lead,mel:ass?'assolo':'tema',ms:s.seme%9000+i+1,int:q.n==='Ritornello'||ass&&s.energia?2:s.energia===0?0:1})});
  return pulisci({nome:s.titolo,g:s.genere,key:s.key,min,bpm:s.bpm,sw:s.genere==='rock'?0:2,seme:s.seme,sez:z})}

// ---------- mixer ----------
const MIX={ // volume, posizione, riverbero, rilascio
blues:{bat:[1,0,.12,.4],bas:[.62,0,.02,.07],chi:[.44,-.42,.14,.12],pia:[.6,.38,.16,.22],sol:[.5,.08,.3,.1]},
jazz:{bat:[1.25,.1,.2,.5],bas:[.72,-.06,.06,.09],chi:[.52,.34,.34,.1],pia:[.52,-.34,.22,.25],sol:[.58,.04,.32,.1]},
rock:{bat:[1.05,0,.14,.4],bas:[.6,0,.02,.06],chi:[.34,0,.08,.05],pia:[.36,.25,.2,.15],sol:[.4,.06,.32,.08]}};
const TARGET={blues:.135,jazz:.115,rock:.165};
function prepara(k,info,x){ // trova dove inizia davvero la prima nota: i decodificatori mp3 aggiungono un ritardo diverso
  const S=Math.round((info.s+.1)*SR);let pk=0;for(let i=0;i<S&&i<x.length;i++){const a=Math.abs(x[i]);if(a>pk)pk=a}let o=0;while(o<S&&Math.abs(x[o])<pk*.03)o++;
  return{x,S,o:Math.max(0,o-44),n:info.n,L:Math.round(info.s*SR)}}
function suona(song,smp,{muti=[],guad=0,vs=0,prog}={}){
  const voci=(song.voci||[]).filter(v=>smp['v:'+v.id]&&!muti.includes('t'+v.id));
  const giro=song.giro?Math.round(song.giro*SR):0;let len=giro?giro+3*SR:Math.ceil(song.durata*SR);let L=new Float32Array(len),Rr=new Float32Array(len),W=new Float32Array(len),EC=song.mix&&ORD.some(k=>song.mix[k]?.[4])||voci.some(v=>v.mx[3])?new Float32Array(len):null,mx=MIX[song.genere],on=song.ev.filter(e=>!muti.includes(e.p));let cnt=0;
  // un charleston chiuso ferma quello aperto
  const hats=on.filter(e=>e.dr&&(e.n===3||e.n===4||e.n===5));
  for(const e of on){if(prog&&++cnt%400===0)prog(cnt/on.length*.7);
    const s=smp[e.k],mq=e.mx?null:song.mix?.[e.p],[g1,p0,r0,rel]=e.mx||mx[e.p],g0=mq?g1*(mq[0]/100)**1.5:g1,rv=mq?r0*mq[2]/100:r0,ton=mq?mq[3]/50:0,ec=mq&&EC?mq[4]/100*.6:0;if(!s||!g0)continue;let i,rate=1;
    if(e.dr)i=e.n;else{i=0;for(let j=1;j<s.n.length;j++)if(Math.abs(s.n[j]-e.n)<Math.abs(s.n[i]-e.n))i=j;rate=2**((e.n-s.n[i])/12)}
    let d=e.dr?s.L/SR:e.d;if(e.dr&&e.n===4){const h=hats.find(q=>q.t>e.t+.03);if(h)d=Math.min(d,h.t-e.t)}
    const st=Math.round(e.t*SR),base=i*s.S+s.o,rl=rel*SR,dn=d*SR,tot=Math.min(len-st,dn+rl|0),pan=(e.pan??(e.dr?[0,0,-.1,.35,.35,.35,-.4,-.4,.3,.25,0,-.3][e.n]:p0)),a=(Math.max(-1,Math.min(1,pan+(mq?mq[1]/100:0)))+1)*Math.PI/4,g=g0*e.v**1.5,gl=g*Math.cos(a)*1.3,gr=g*Math.sin(a)*1.3,x=s.x,lim=s.L-2;
    const lp=e.dr||e.v>.8?1:.3+.8*e.v,slide=e.sl?Math.min(dn*.35,SR*.11):0;const tc=ton<0?.6*.22**-ton:.25;let ph=0,y=0,y2=0,y3=0;
    for(let j=0;j<tot;j++){let q=rate;if(j<slide)q*=2**(e.sl*(1-j/slide)/12);if(e.vb&&j>9000)q*=1+.0045*Math.min(1,(j-9000)/9000)*Math.sin((j-9000)*2*Math.PI*5.3/SR);
      const u=ph|0;if(u>=lim)break;const f=ph-u,z=x[base+u]*(1-f)+x[base+u+1]*f;ph+=q;y+=lp*(z-y);let w=y;if(j>dn){const r=1-(j-dn)/rl;w*=r*r}if(ton){y2+=tc*(w-y2);if(ton<0){y3+=tc*(y2-y3);w=y3*(1-ton*.9)}else w+=(w-y2)*ton*1.6}if(j<48)w*=j/48;
      const k=st+j;L[k]+=w*gl;Rr[k]+=w*gr;W[k]+=w*g*rv;if(ec)EC[k]+=w*g*ec}}
  // la voce sta sopra il gruppo: il suo livello segue quello degli strumenti
  if(voci.length){if(!vs){let e=0;for(let j=0;j<len;j+=4)e+=L[j]*L[j]+Rr[j]*Rr[j];vs=Math.sqrt(e/(len/4)/2)||.05}
    for(const v of voci){const x=smp['v:'+v.id].x,st=Math.round(v.t*SR),i0=Math.round(v.da*SR),n=Math.min(len-st,x.length-i0,Math.round((v.a-v.da)*SR)),g=vs/.14*1.25*(v.vol/100)**1.5,a=(v.mx[0]/100+1)*Math.PI/4,gl=g*Math.cos(a)*1.414,gr=g*Math.sin(a)*1.414,rv=.3*v.mx[1]/100,ton=v.mx[2]/50,ec=v.mx[3]/100*.5,tc=ton<0?.6*.3**-ton:.3;let y=0;
      for(let j=0;j<n;j++){let w=x[i0+j];y+=tc*(w-y);w=ton<0?y*(1-ton*.4):w+(w-y)*ton*1.3;const f=Math.min(1,j/441,(n-j)/1323);w*=f;const k=st+j;if(k<0)continue;L[k]+=w*gl;Rr[k]+=w*gr;W[k]+=w*g*rv;if(EC)EC[k]+=w*g*ec}}}
  if(EC){const n=Math.round(song.spb*.75*SR),A=new Float32Array(n),Z=new Float32Array(n);let i=0,l=0,q=0;for(let j=0;j<len;j++){const a=A[i],z=Z[i];l+=.4*(a-l);q+=.4*(z-q);L[j]+=l;Rr[j]+=q;W[j]+=(l+q)*.08;A[i]=EC[j]+q*.42;Z[i]=l*.8;if(++i>=n)i=0}}
  // riverbero
  const AM=[[.62,.84,.75],[1,1,1],[1.35,1.07,1.05],[1.7,1.13,1.1]][song.amb??1],dim=AM[0]*(song.genere==='rock'?1.15:song.genere==='jazz'?1.05:.85),fb=(song.genere==='jazz'?.8:.77)*AM[1],wet=.42*AM[2];
  for(const[out,sp]of[[L,0],[Rr,23]]){const Cb=[1116,1277,1422,1617].map(n=>({b:new Float32Array(Math.round((n+sp)*dim)),i:0,l:0})),Al=[556,341].map(n=>({b:new Float32Array(n+sp),i:0}));
    for(let j=0;j<len;j++){const v=W[j];let o=0;for(let c=0;c<4;c++){const k=Cb[c],z=k.b[k.i];k.l+=.65*(z-k.l);k.b[k.i]=v+k.l*fb;if(++k.i>=k.b.length)k.i=0;o+=z}
      for(let c=0;c<2;c++){const k=Al[c],z=k.b[k.i],t=z-o;k.b[k.i]=o+z*.5;if(++k.i>=k.b.length)k.i=0;o=t}out[j]+=o*wet}if(prog)prog(sp?.95:.82)}
  if(giro){for(let j=giro;j<len;j++){L[(j-giro)%giro]+=L[j];Rr[(j-giro)%giro]+=Rr[j]}len=giro}
  // volume finale uniforme e limitatore morbido
  if(!guad){let e=0;for(let j=0;j<len;j+=4)e+=L[j]*L[j]+Rr[j]*Rr[j];guad=TARGET[song.genere]/Math.max(1e-4,Math.sqrt(e/(len/4)/2))}
  const rip=giro?Math.max(1,Math.ceil(40*SR/giro)):1,buf=new ArrayBuffer(44+len*4*rip),dv=new DataView(buf),str=(o,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(o+i,s.charCodeAt(i))};str(0,'RIFF');dv.setUint32(4,36+len*4*rip,true);str(8,'WAVEfmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,2,true);dv.setUint32(24,SR,true);dv.setUint32(28,SR*4,true);dv.setUint16(32,4,true);dv.setUint16(34,16,true);str(36,'data');dv.setUint32(40,len*4*rip,true);
  const pcm=new Int16Array(buf,44),soft=v=>{const a=Math.abs(v);return a<.6?v:Math.sign(v)*(.6+.38*Math.tanh((a-.6)/.38))},fd=SR*1.5;
  for(let j=0;j<len;j++){let f=(giro?1:Math.min(1,(len-j)/fd))*guad;if(song.sfuma){const q=(len-j)/(len-song.sfuma*SR);if(q<1)f*=q}pcm[j*2]=soft(L[j]*f)*32767;pcm[j*2+1]=soft(Rr[j]*f)*32767}
  for(let k=1;k<rip;k++)pcm.copyWithin(k*len*2,0,len*2);
  return{wav:buf,guad,vs};
}
const api={MIXV,SCENE,scena,posizione,arrangia,nuovo,nuovaSez,pulisci,daBrano,giri,ritmo,RITMI,CH,NOMI,LEAD,PARTI,scalaMel,componi,suona,prepara,SR};if(typeof module!=='undefined')module.exports=api;else root.Motore=api;
// uso come Worker
if(typeof WorkerGlobalScope!=='undefined'&&root instanceof WorkerGlobalScope){const smp={};root.onmessage=({data:m})=>{try{if(m.smp){for(const k in m.smp)smp[k]=prepara(k,m.info[k],m.smp[k]);return}if(m.voce){for(const k in m.voce){if(m.voce[k])smp[k]={x:m.voce[k]};else delete smp[k]}return}
  const o=suona(m.song,smp,{muti:m.muti,guad:m.guad,vs:m.song.vs,prog:p=>root.postMessage({id:m.id,prog:p})});root.postMessage({id:m.id,...o},[o.wav])}catch(e){root.postMessage({id:m.id,err:String(e.message||e)})}}}
})(typeof self!=='undefined'?self:globalThis);
