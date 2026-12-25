# mkquick.py TREE "[[667, 375, true]]" : tools/bcq.js = the browser check with these sizes only, without the parts that have nothing to do with the menus
import sys,re
T,S=sys.argv[1],sys.argv[2]; L=open(T+'/tools/browser-check.js').read().split('\n')
def sub(prefix,new):
    i=[k for k,l in enumerate(L) if l.startswith(prefix)]; assert len(i)==1,(prefix,i); L[i[0]]=new
sub("  for (const [w, h] of [[844, 390], [667, 375], [1280, 720]]) {","  for (const [w, h] of [[844, 390]]) {")
sub("  for (const [w, h] of [[844, 390], [667, 375], [932, 430], [915, 412], [1024, 768], [1180, 820]]) {","  for (const [w, h] of []) {")
sub("  for (const [w, h, touch] of [[667, 375, true]","  for (const [w, h, touch] of "+S+") {")
sub("  for (const [w, h] of [[667, 375], [844, 390], [932, 430], [390, 844], [1024, 768], [1180, 820]]) {","  for (const [w, h] of []) {")
s='\n'.join(L)
i=s.index("  // M4-DET-04: the same seeded match"); j=s.index("  await b.close(); srv.close(); out.forEach"); s=s[:i]+s[j:]
i=s.index("  // M3-ENG-03: with 4 players no plate lies"); a=s.index("\n  {\n",i); b=s.index("  // 1.0.3: a part of the game does not arrive"); s=s[:a+1]+s[b:]
open(T+'/tools/bcq.js','w').write(s)
