import re
def load(p):
    s=open(p).read(); i=s.index('slides:[\n')+len('slides:[\n'); j=s.rindex('\n]});')
    parts=re.split(r',\n(?=\{stage:)', s[i:j]); return s[:i],parts,s[j:]
def save(p,head,parts,tail): open(p,'w').write(head+',\n'.join(parts)+tail)
def find(parts,title):
    hits=[k for k,x in enumerate(parts) if f"title:'{title}'" in x or f'title:"{title}"' in x]
    assert len(hits)==1,(title,hits); return hits[0]
