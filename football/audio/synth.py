import numpy as np, wave
from scipy.signal import butter, sosfilt
SR=44100; D=16.0; N=int(SR*D); rng=np.random.default_rng(7)
t=np.arange(N)/SR
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,hi],btype='band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,btype='low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return sosfilt(butter(o,f,btype='high',fs=SR,output='sos'),x)
def sm(pts,tt=t): 
    xs,ys=zip(*pts); return np.interp(tt,xs,ys)
def stereo_noise(): return rng.standard_normal(N), rng.standard_normal(N)
# ---- crowd bed: low wide murmur, slow swells, a few chant-like formant bands
def crowd(level_env):
    chans=[]
    for ch in range(2):
        n=rng.standard_normal(N)
        body=bp(n,120,700)*1.0 + bp(rng.standard_normal(N),500,1800)*0.55 + bp(rng.standard_normal(N),1800,4000)*0.18
        mod=1+0.25*lp(rng.standard_normal(N),1.2,1)*6
        mod=np.clip(mod,0.5,1.6)
        chans.append(body*mod*level_env)
    x=np.stack(chans,1); x/=np.sqrt(np.mean(x**2))+1e-9
    return x
base=sm([(0,.55),(8,.6),(9.8,.62),(11.2,.8),(12.4,.9),(12.45,1.0),(13.4,1.35),(14.6,1.1),(16,1.0)])
# faint extra cheer layer on the goal (voices: higher bands, rising then decaying)
cr=crowd(base)*0.14
goal_t=12.45
env=np.where(t<goal_t,0,np.minimum(1,(t-goal_t)/0.7)*np.exp(-np.clip(t-goal_t-0.9,0,None)/1.5))
cheer=np.stack([bp(rng.standard_normal(N),300,3200)*(1+0.3*np.sin(2*np.pi*(5+ch)*t)) for ch in range(2)],1)
cheer/=np.sqrt(np.mean(cheer**2))
cr=cr+cheer*env[:,None]*0.03
out=cr.copy()
def add(x,at,gain=1.0,pan=0.0):
    i=int(at*SR); n=min(len(x),N-i)
    if n<=0: return
    l=gain*(1-max(pan,0)); r=gain*(1+min(pan,0))
    out[i:i+n,0]+=x[:n]*l; out[i:i+n,1]+=x[:n]*r
def kick(power=1.0):
    power=power*2.6
    n=int(0.35*SR); tt=np.arange(n)/SR
    body=np.sin(2*np.pi*(150*np.exp(-tt*18)+55)*tt)*np.exp(-tt*22)
    click=hp(rng.standard_normal(n),1500)*np.exp(-tt*320)
    slap=bp(rng.standard_normal(n),700,3500)*np.exp(-tt*90)
    return power*(0.85*body+0.55*click+0.35*slap)
def trap():
    n=int(0.2*SR); tt=np.arange(n)/SR
    return 0.45*(np.sin(2*np.pi*(90*np.exp(-tt*25)+60)*tt)*np.exp(-tt*30)+0.5*bp(rng.standard_normal(n),300,1500)*np.exp(-tt*60))
def whistle(dur):
    n=int(dur*SR); tt=np.arange(n)/SR
    f1,f2=2880,3260
    trill=0.5+0.5*np.sign(np.sin(2*np.pi*24*tt))*0.6
    x=(np.sin(2*np.pi*f1*tt)+np.sin(2*np.pi*f2*tt)*0.9)*trill
    x+=bp(rng.standard_normal(n),2500,4500)*0.25
    a=np.minimum(1,tt/0.02)*np.minimum(1,(dur-tt)/0.06)
    return 0.30*x*a
def net(dur=0.9):
    n=int(dur*SR); tt=np.arange(n)/SR
    x=bp(rng.standard_normal(n),1800,7000)*np.exp(-tt*4.5)*(0.6+0.4*np.sin(2*np.pi*9*tt)**2)
    return 0.5*x
def step(): 
    n=int(0.07*SR); tt=np.arange(n)/SR
    return 0.07*bp(rng.standard_normal(n),200,2200)*np.exp(-tt*70)
add(whistle(0.55),0.45,1.0,0.0)
add(kick(0.8),1.65,1.0,-0.1); add(trap(),2.65,1,-0.2)
add(kick(0.85),2.95,1.0,-0.25)
add(trap(),4.40,0.9,0.2)
add(kick(0.9),10.45,1,0.45); add(kick(1.0),11.45,1,0.6)
add(net(),12.45,1,0.65)
# light boots-on-grass, only a few close-by moments (runner near camera around the dribble)
for k in np.arange(6.0,9.2,0.31): add(step(),k+rng.uniform(-.02,.02),0.5+0.5*rng.random(),rng.uniform(-.2,.2))
out*=np.minimum(1,t/0.3)[:,None]*np.minimum(1,(D-t)/0.4)[:,None]
pk=np.abs(out).max(); out=out/pk*0.9
print('peak',pk)
w=wave.open('stadium_raw.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(out,-1,1)*32767).astype('<i2').tobytes()); w.close()
