# hints.py REPO SHA: brings the "UPDATED at" part of REVIEW.md's "Chunks at" lines (open and [READY] items) in step with view/ after a landing by hand.
import re,sys,glob,os,datetime
R,sha=sys.argv[1:3]; p=R+'/REVIEW.md'; t=open(p,encoding='utf-8').read(); V={os.path.relpath(f,R):open(f,encoding='utf-8').read() for f in sorted(glob.glob(R+'/view/*.txt'))}
top=lambda n:re.compile(r'^(?:export\s+)?(?:async\s+)?(?:function|const|let|var|class)\s+'+re.escape(n)+r'\b',re.M)
def where(key):
    k=key.strip('`'); 
    if key.startswith('`'):
        k=k[:-3] if k.endswith('...') else k
        for f,s in V.items():
            if k in s: return f
        return None
    for f,s in V.items():
        if top(k).search(s): return f
    for f,s in V.items():
        if re.search(r'\b'+re.escape(k)+r'\b',s): return f
    return None
open_ids=[l.split('\t')[0] for l in open(R+'/tools/pass-order.txt') if l.strip() and not l.startswith('#')]+re.findall(r'^\d{3}\. \[READY\] ([A-Za-z0-9-]+):',t,re.M)
parts=re.split(r'(\n(?=### \d+\. |\d{3}\. \[|## ))',t); n=0; bad=[]
for q in range(len(parts)):
    b=parts[q]; h=b.split('\n')[0]
    if not any(re.search(r'\b'+re.escape(i)+r'\b(?!-)',h[:140]) for i in open_ids) or 'Chunks at' not in b: continue
    L=b.split('\n')
    for i,l in enumerate(L):
        if not l.startswith('- Chunks at '): continue
        keys=[]; m=re.search(r' UPDATED at \S+ \(owner landing; the numbers above are old\): (.*)$',l)
        if m: keys=[k for k,_ in re.findall(r'(`[^`]*`|[A-Za-z_][\w]*) (view/[\w.-]+\.txt)',m.group(1))]; l=l[:m.start()]
        for s in re.findall(r'SEARCH `((?:[^`])*)`',b):
            s=s.strip(); k='`'+s[:34]+('...' if len(s)>34 else '')+'`'
            if not any(x.strip('`').rstrip('.')[:24]==k.strip('`').rstrip('.')[:24] for x in keys): keys.append(k)
        out=[]
        for k in keys:
            f=where(k); (out.append(k+' '+f) if f else bad.append((h[:40],k)))
        L[i]=l+(' UPDATED at %s (owner landing; the numbers above are old): %s.'%(sha,'; '.join(out)) if out else ''); n+=1
    parts[q]='\n'.join(L)
t=''.join(parts); day=datetime.datetime.now().strftime('%Y-%m-%d')
t,k=re.subn(r'^Owner landing \S+ \([^)]*\):',f'Owner landing {sha} ({day}, [MANUAL]):',t,count=1,flags=re.M)
open(p,'w',encoding='utf-8').write(t); print('hint lines',n,'header',k,'not found',bad[:6])
