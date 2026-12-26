"""Estrae da FluidR3 (licenza MIT) le note usate dall'app: un mp3 per strumento, note a passo fisso."""
import struct,subprocess,json,pathlib,wave,sys
import numpy as np
from concurrent.futures import ThreadPoolExecutor
SF='/usr/share/sounds/sf2/FluidR3_GM.sf2';OUT=pathlib.Path(__file__).parent/'suoni';TMP=pathlib.Path(sys.argv[1]);TMP.mkdir(exist_ok=True)
R=lambda a,b,s:list(range(a,b+1,s))
DR=[36,38,37,42,46,44,51,53,49,45,48,41]  # cassa rullante bordo hh-chiuso hh-aperto hh-piede ride campana crash tom
# nome: (programma, canale batteria, note, secondi, velocita)
I={'piano':(0,0,R(36,84,4),3.0,96),'organo':(18,0,R(48,80,4),2.4,90),
'chjazz':(26,0,R(40,76,3),2.4,96),'acustica':(25,0,R(40,76,3),2.4,100),'pulita':(27,0,R(40,76,3),2.4,96),
'crunch':(29,0,R(40,82,3),3.0,104),'distorta':(30,0,R(38,68,3),3.0,104),
'contrab':(32,0,R(28,55,3),1.9,104),'basso':(33,0,R(28,55,3),2.2,104),'plettro':(34,0,R(28,55,3),2.0,108),
'sax':(66,0,R(46,79,3),2.8,100),'tromba':(56,0,R(55,82,3),2.6,96),'sordina':(59,0,R(55,82,3),2.6,96),'armonica':(22,0,R(58,88,3),2.6,100),
'brock':(16,1,DR,2.0,112),'bblues':(0,1,DR,2.0,106),'bjazz':(32,1,DR,2.0,104),'bspazz':(40,1,DR,2.0,104)}
def vl(n):
    b=[n&127];n>>=7
    while n:b.insert(0,n&127|128);n>>=7
    return bytes(b)
def one(k):
    p,dr,notes,sec,v=I[k];gap=sec+1.2;ch=9 if dr else 0;T=lambda s:int(s*960)
    tr=vl(0)+bytes([0xC0|ch,p]);last=0
    for i,n in enumerate(notes):
        a=T(.5+i*gap);z=T(.5+i*gap+sec+.1);tr+=vl(a-last)+bytes([0x90|ch,n,v])+vl(z-a)+bytes([0x80|ch,n,0]);last=z
    tr+=vl(T(1))+b'\xff\x2f\x00'
    m=TMP/f'{k}.mid';w=TMP/f'{k}.wav';m.write_bytes(b'MThd'+struct.pack('>IHHH',6,0,1,480)+b'MTrk'+struct.pack('>I',len(tr))+tr)
    subprocess.run(['fluidsynth','-ni','-q','-R','0','-C','0','-g','0.5','-r','44100','-F',w,SF,m],check=True,capture_output=True)
    f=wave.open(str(w));x=np.frombuffer(f.readframes(f.getnframes()),'<i2').reshape(-1,2).mean(1)/32768
    L=int(sec*44100);S=L+4410;out=np.zeros(S*len(notes)+4410);info=[]
    for i,n in enumerate(notes):
        s=int((.5+i*gap)*44100);c=x[s:s+int(44100*(sec+.2))];pk=np.abs(c).max();on=int(np.argmax(np.abs(c)>pk*.03));c=c[max(0,on-44):][:L].copy()
        c[-6000:]*=np.linspace(1,0,6000);info.append((n,round(float(pk),3),on));out[i*S+2205:i*S+2205+len(c)]=c
    # livello comune per strumento, le differenze tra una nota e l'altra vengono attenuate (non nella batteria)
    if not dr:
        rms=[np.sqrt((out[i*S+2205:i*S+2205+22050]**2).mean()) for i in range(len(notes))];md=np.median(rms)
        for i in range(len(notes)):out[i*S:i*S+S]*=(md/rms[i])**.7
    out*=.89/np.abs(out).max();o=TMP/f'{k}_o.wav';g=wave.open(str(o),'wb');g.setparams((1,2,44100,0,'NONE',''));g.writeframes((out*32767).astype('<i2').tobytes());g.close()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',o,'-b:a','80k' if dr else '64k',OUT/f'{k}.mp3'],check=True)
    return k,info
with ThreadPoolExecutor(3) as e:
    for k,info in e.map(one,I):print(k,'picchi',min(i[1] for i in info),max(i[1] for i in info),'ritardo max ms',round(max(i[2] for i in info)/44.1),(OUT/f'{k}.mp3').stat().st_size//1024,'KB')
(OUT/'suoni.json').write_text(json.dumps({k:{'n':v[2],'s':v[3]} for k,v in I.items()}))
