import json,sys
notes=json.load(open('notes.json'))
import urllib.parse
try: PICS=json.load(open('lessons-src/pics.json'))
except FileNotFoundError: PICS={}
try: UX=json.load(open('lessons-src/ux.json'))
except FileNotFoundError: UX={}
def pics_for(src):
    lib=PICS.get('_lib',{});out={}
    for n,k in PICS.get(src,{}).items():
        f,alt,who,lic=lib[k];q=urllib.parse.quote(f.replace(' ','_'))
        out[n]={'src':'https://commons.wikimedia.org/wiki/Special:FilePath/'+q+'?width=900','alt':alt,'credit':' · '.join(x for x in [who,lic,'Wikimedia Commons'] if x),'link':'https://commons.wikimedia.org/wiki/File:'+q}
    return out
for src,key,out,it in [('B1-10A','09cba19e','B1-10A-idols-and-icons',0),('B2-8B','9dc8528d','B2-8B-fake-news',1),('EFE-4B','70a7ed8a','EFE-4B-morning-to-night',1),('B1-8A-2','dd','B1-8A-2-dragons-den',1),('B1-8B-1',None,'B1-8B-1-have-a-nice-day',0),('B1-4A-2',None,'B1-4A-2-bad-manners',0),('B1-4B-1',None,'B1-4B-1-yes-i-can',0),('EFE-4C',None,'EFE-4C-blue-zones',0),('BIO-17',None,'BIO-17-variation-and-selection',0),('BIO-18',None,'BIO-18-organisms-and-environment',0),('PREP-4A-4B',None,'PREP-4A-4B-champions',1),('CONV-01',None,'CONV-01-will-a-robot-take-your-job',0),('B1-10A-2',None,'B1-10A-2-british-design-icons',1),('A2B1-4C',None,'A2B1-4C-weekendvy',1),('KB3-U1-3',None,'KB3-U1-3-family-matters',1),('KB3-U1-4',None,'KB3-U1-4-aunt-mays-a-doctor',1),('KB3-U1-5',None,'KB3-U1-5-the-pet-thief',1),('KB3-U1-6',None,'KB3-U1-6-how-big-is-your-family',1),('KB3-U2-1',None,'KB3-U2-1-home-sweet-home',1),('KB3-U2-2',None,'KB3-U2-2-meera-moves-house',1),('KB3-U2-3',None,'KB3-U2-3-the-monster-in-the-basement',1),('KB3-U2-4',None,'KB3-U2-4-how-are-our-homes-unique',1),('KB3-R1-2',None,'KB3-R1-2-review-units-1-2',1),('PREP-4B',None,'PREP-4B-champions-2',1),('PREP-4C',None,'PREP-4C-keeping-fit',1),('B1-10B-1',None,'B1-10B-1-and-the-murderer-is',1),('B2-R7-8',None,'B2-R7-8-revise-and-check',0),('BIO-02',None,'BIO-02-cells',0),('BIO-07',None,'BIO-07-human-nutrition',0),('EFE-R3-4',None,'EFE-R3-4-revise-and-check',1),('A2B1-R3-4',None,'A2B1-R3-4-revise-and-check',0),('BIO-03',None,'BIO-03-movement-in-and-out-of-cells',0),('BIO-08',None,'BIO-08-transport-in-plants',0),('B1-8B-2',None,'B1-8B-2-going-the-extra-mile',0)]:
    try: body=open(f'lessons-src/{src}.js').read()
    except FileNotFoundError: continue
    if it or ('it:"' in body and 'it:""' not in body[:5000]): body=body.replace("LLS.start({","LLS.start({italian:true,",1)
    html=f'''<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>LLS lesson</title><meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Lilita+One&family=Comic+Neue:wght@400;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="lesson.css?v=18"></head><body>
<p style="padding:20px">Loading lesson…</p>
<script src="../tension-clock.js?v=1"></script>
<script src="lesson.js?v=20"></script>
<script>
window.LLS_PICS={json.dumps(pics_for(src),ensure_ascii=False)};
window.LLS_UX={json.dumps(UX.get(src,{}),ensure_ascii=False)};
const NOTES={json.dumps(notes.get(key,[]) if key else [],ensure_ascii=False)};
{body}
</script></body></html>'''
    open(f'bagheria-/lessons/{out}.html','w').write(html); print('built',out)
