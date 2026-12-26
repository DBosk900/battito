// da WAV stereo 16 bit a MP3 160 kbps, in un Worker
importScripts('lame.js');
onmessage=({data:wav})=>{try{const x=new Int16Array(wav,44),n=x.length/2,e=new lamejs.Mp3Encoder(2,44100,160),P=1152,L=new Int16Array(P),R=new Int16Array(P),out=[];
  for(let i=0,k=0;i<n;i+=P,k++){const m=Math.min(P,n-i);for(let j=0;j<m;j++){L[j]=x[(i+j)*2];R[j]=x[(i+j)*2+1]}const b=e.encodeBuffer(m<P?L.subarray(0,m):L,m<P?R.subarray(0,m):R);if(b.length)out.push(new Uint8Array(b));if(k%400===0)postMessage({p:i/n})}
  const z=e.flush();if(z.length)out.push(new Uint8Array(z));let l=0;for(const b of out)l+=b.length;const r=new Uint8Array(l);l=0;for(const b of out){r.set(b,l);l+=b.length}postMessage({mp3:r.buffer},[r.buffer])}catch(err){postMessage({err:String(err)})}};
