import json,sys
notes=json.load(open('notes.json'))
for src,key,out,it in [('B1-10A','09cba19e','B1-10A-idols-and-icons',0),('B2-8B','9dc8528d','B2-8B-fake-news',1),('EFE-4B','70a7ed8a','EFE-4B-morning-to-night',1),('B1-8A-2','dd','B1-8A-2-dragons-den',1)]:
    try: body=open(f'lessons-src/{src}.js').read()
    except FileNotFoundError: continue
    if it: body=body.replace("LLS.start({","LLS.start({italian:true,",1)
    html=f'''<!DOCTYPE html>
<html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>LLS lesson</title><meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Poppins:wght@700;800&family=Nunito:wght@500;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="lesson.css?v=3"></head><body>
<p style="padding:20px">Loading lesson…</p>
<script src="lesson.js?v=3"></script>
<script>
const NOTES={json.dumps(notes[key],ensure_ascii=False)};
{body}
</script></body></html>'''
    open(f'bagheria-/lessons/{out}.html','w').write(html); print('built',out)
