# Every SEARCH text of the open and [READY] items in REVIEW.md: how often does it occur in the file it names? Prints one line per text; compare two trees with diff.
import re,sys,os,glob
R=sys.argv[1]; t=open(R+'/REVIEW.md',encoding='utf-8').read()
order=[l.split('\t')[0] for l in open(R+'/tools/pass-order.txt') if l.strip() and not l.startswith('#')]
ready=re.findall(r'^\d{3}\. \[READY\] ([A-Z0-9a-z-]+):',t,re.M); ids=[]
for i in order+ready:
    if i not in ids: ids.append(i)
files={'index.html':open(R+'/index.html',encoding='utf-8').read()}
for p in glob.glob(R+'/src/**/*.js',recursive=True): files[os.path.relpath(p,R)]=open(p,encoding='utf-8').read()
blocks=re.split(r'\n(?=### \d+\. |\d{3}\. \[|## )',t); n=bad=0
for i in ids:
    seen=set()
    for b in blocks:
        h=b.split('\n')[0]
        if re.search(r'\b'+re.escape(i)+r'\b(?!-)',h[:140]) and 'SEARCH' in b:
            for m in re.finditer(r'SEARCH `((?:[^`]|`(?=[^`\n]*\$\{))*)`',b):
                s=m.group(1)
                if s in seen: continue
                seen.add(s); c={k:v.count(s) for k,v in files.items() if s in v}; tot=sum(c.values()); n+=1
                if tot!=1: bad+=1
                print(i,tot,','.join(c),'|',s[:90])
    if not seen: print(i,'no SEARCH text found')
print('total',n,'not exactly once',bad)
