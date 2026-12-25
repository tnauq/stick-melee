# words_edit.py TREE < edits.json : [[old key or null, new key or null, note, {de,es,fr,pt,ja}]...]: puts new texts where the old ones stood (or before the joints at the end), takes unused ones out
import json,sys
T=sys.argv[1]; ED=json.load(sys.stdin); P=T+'/app/lang/%s.json'
for k in ['en','de','es','fr','pt','ja']:
    raw=open(P%k).read(); D=json.loads(raw); assert json.dumps(D,ensure_ascii=False,indent=0)==raw.rstrip('\n'),k
    I=list(D.items())
    for old,new,note,W in ED:
        val=note if k=='en' else (W or {}).get(k)
        if new: assert val is not None,(k,new); assert new not in dict(I) or new==old,new
        if k in('fr','de','es') and val: val=val.replace(' %','\u00a0%')
        if k=='fr' and val:
            import re; val=re.sub(r' ([!?:;»])','\u00a0\\1',val).replace('« ','«\u00a0')
        at=next((i for i,(a,_) in enumerate(I) if a==old),None) if old else None
        if old: assert at is not None,(k,old); I.pop(at)
        if new:
            if at is None: at=next(i for i,(a,_) in enumerate(I) if a==': ')
            I.insert(at,(new,val))
    D=dict(I); assert len(D)==len(I); open(P%k,'w').write(json.dumps(D,ensure_ascii=False,indent=0)+('\n' if raw.endswith('\n') else '')); print(k,len(D))
