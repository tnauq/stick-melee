# status.py REPO "ID=TEXT" ... : sets the status line of a ROADMAP item. A TEXT that starts with "+" keeps the old status behind "Earlier: ".
import sys,re
R=sys.argv[1]; p=R+'/ROADMAP.md'; L=open(p,encoding='utf-8').read().split('\n')
for a in sys.argv[2:]:
    i,t=a.split('=',1); k=[n for n,l in enumerate(L) if l.startswith('### '+i+' ')]; assert len(k)==1,(i,len(k)); n=k[0]+1; assert L[n].startswith('status:'),(i,L[n][:60])
    old=L[n][7:].strip(); L[n]='status: '+(t[1:]+' Earlier: '+old if t.startswith('+') else t); print(i,'|',L[n][:120])
open(p,'w',encoding='utf-8').write('\n'.join(L))
