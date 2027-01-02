# 重算 js/beat.js：在 repo 根目錄執行 python3 canto/beat.py（需要 ffmpeg 與 numpy）
import re,json,base64,subprocess
import numpy as np
ids=re.findall(r"\{id:'(\w+)'",open('canto/js/text.js',encoding='utf-8').read());out={}
E=np.geomspace(70,7000,13);fps=15;sr=22050;N=2048;h=sr/fps;w=np.hanning(N);f=np.fft.rfftfreq(N,1/sr)
for n in ids:
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'home/song-{n}.mp3','-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
    m=int((len(x)-N)/h);A=np.zeros((m,12))
    for i in range(m):
        s=np.abs(np.fft.rfft(x[int(i*h):int(i*h)+N]*w))
        for b in range(12):
            q=(f>=E[b])&(f<E[b+1]);A[i,b]=np.log1p(s[q].mean() if q.any() else s[np.argmin(abs(f-E[b]))])
    lo=np.percentile(A,12,0);hi=np.percentile(A,98,0);B=np.clip((A-lo)/(hi-lo+1e-6),0,1)
    avg=np.array([B[max(0,i-5):i+1].mean(0) for i in range(m)]);B=np.clip(.45*B**1.4+1.5*np.maximum(0,B-avg),0,1)
    out[n]=base64.b64encode((B*255).astype(np.uint8).tobytes()).decode()
open('canto/js/beat.js','w',encoding='utf-8').write('// 每首歌 12 段頻率的強弱，每秒 15 格，由 canto/beat.py 算出\nexport const FPS=15,BEAT='+json.dumps(out)+';\n')
