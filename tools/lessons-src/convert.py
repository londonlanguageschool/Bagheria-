"""Convert an LLS 'named-shape' PowerPoint deck into a lesson-page source (tools/lessons-src/<id>.js).
Usage: python3 convert.py deck.pptx OUTID "CODE" "Title" "Book line" course plan [italian]
- chrome shapes (title_, ins_, insIT_, note_, foot_, logo_, br*, bd_ slide badge) → slide fields
- other shapes → rows (grouped by vertical position), R<n>_ shapes hidden until revealed
- embedded audio → audio/<OUTID>/s<slide>[-k].mp3 (+ -slow)
"""
import sys, re, os, json, html, subprocess
from pptx import Presentation
from pptx.util import Emu

deck, out, code, title, book, course, plan = sys.argv[1:8]
italian = len(sys.argv) > 8
p = Presentation(deck)
AUD = f'/home/claude/bagheria-/lessons/audio/{out}'
os.makedirs(AUD, exist_ok=True)
esc = lambda s: html.escape(s, quote=False).replace('`', '\\`').replace('${', '\\${')
CHROME = ('title_', 'ins_', 'insIT_', 'note_', 'foot_', 'logo_', 'brY_', 'brP_', 'brp_', 'bry_')
SKIP_PREFIX = ('ph_', 'Media', 'ii_')

def flat(shapes):
    for sh in shapes:
        if sh.shape_type == 6:
            yield from flat(sh.shapes)
        else:
            yield sh

def text_of(sh):
    if not sh.has_text_frame: return ''
    return '\n'.join(pp.text for pp in sh.text_frame.paragraphs).strip()

def dur(f):
    try:
        return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip() or 0)
    except Exception: return 0

slides = []
for si, s in enumerate(p.slides, 1):
    sh_all = list(flat(s.shapes))
    get = lambda pre: next((text_of(x) for x in sh_all if x.name.startswith(pre)), '')
    ttl = get('title_'); ins = get('ins_'); it = get('insIT_'); note_line = get('note_'); foot = get('foot_')
    notes = s.notes_slide.notes_text_frame.text.strip() if s.has_notes_slide else ''
    m = re.search(r'(\d+)\s*min', note_line); mins = int(m.group(1)) if m else 0
    mode = ''
    mm = re.search(r'min\s+(.+?)(?:\n|$)', note_line)
    if mm: mode = re.sub(r'^[^\w]+', '', mm.group(1)).strip()
    mode = re.sub(r'\s*🎯.*', '', mode)
    stage, ref = foot, ''
    if '📖' in foot:
        stage, ref = foot.split('📖', 1)
    stage = re.sub(r'^\S+\s·\s', '', stage.strip().rstrip('·').strip())
    stage = re.sub(r'\s{2,}', ' ', stage).strip(' ·')
    ref = ref.strip()
    if not ttl and not stage:
        # divider slide (e.g. "Optional extensions")
        ttl = next((text_of(x) for x in sh_all if text_of(x) and len(text_of(x)) > 3), '')
    # audio
    rels = s.part.rels
    mp3 = [r.target_part for r in rels.values() if getattr(r, 'reltype', '').endswith('/media') and getattr(r.target_part, 'partname', '').endswith('.mp3')]
    seen = []; aud_html = ''
    for part in mp3:
        if part.partname in [x.partname for x in seen]: continue
        seen.append(part)
    if seen:
        files = []
        for k, part in enumerate(seen):
            fn = f'{AUD}/tmp{si}-{k}.mp3'; open(fn, 'wb').write(part.blob); files.append((fn, dur(fn)))
        label = re.sub(r'\s*(▶\s*normal|🐢\s*slower)', '', next((text_of(x) for x in sh_all if x.name.startswith('ah_') and '🎧' in text_of(x)), '')).replace('🎧', '').strip()
        pairs = [files[i:i + 2] for i in range(0, len(files), 2)]
        for k, pr in enumerate(pairs):
            pr = sorted(pr, key=lambda t: t[1])
            tid = f's{si}' + (f'-{k+1}' if len(pairs) > 1 else '')
            os.replace(pr[0][0], f'{AUD}/{tid}.mp3')
            if len(pr) > 1: os.replace(pr[1][0], f'{AUD}/{tid}-slow.mp3')
            else: subprocess.run(['cp', f'{AUD}/{tid}.mp3', f'{AUD}/{tid}-slow.mp3'])
            lab = ('Audio ' + label) if label else 'Audio'
            if len(pairs) > 1: lab += f' ({k+1} of {len(pairs)})'
            aud_html += f"${{audio('{out}','{tid}',{json.dumps(lab)})}}"
    # content shapes → rows
    items = []
    for x in sh_all:
        n = x.name
        if n.startswith(CHROME) or n.startswith(SKIP_PREFIX) or n.startswith('ah_'): continue
        t = text_of(x)
        if not t: continue
        if re.match(r'^bd_', n) and t.isdigit() and x.top is not None and x.top < Emu(914400 * 0.9) and int(t) == si:
            continue  # slide-number badge
        if re.match(r'^R\d+_rdE', n): continue  # highlighted duplicate of the reading text
        if x.top is None: continue
        items.append((x.top, x.left, x.height or 0, n, t))
    ex = [a for a in items if re.match(r'^(ih_|il_)', a[3])]
    items = [a for a in items if a not in ex]
    ex_html = ''
    if ex:
        ex.sort(key=lambda a: (a[0], a[1]))
        ex_html = '<div class="exbox">' + ''.join(f'<span class="{"exh" if a[3].startswith("ih_") else "exl"}">' + esc(a[4]).replace(chr(10), '<br>') + '</span>' for a in ex) + '</div>'
    heads = sorted([a for a in items if re.match(r'^rh_', a[3])], key=lambda a: a[1])
    col_html = ''
    if len(heads) >= 2:
        top = min(h[0] for h in heads)
        lefts = [h[1] for h in heads]
        cols = {i: [] for i in range(len(heads))}
        rest = []
        for a in items:
            if a[0] >= top - 50000 and not re.match(r'^(R\d+_)?w_', re.sub(r'\d+$','',a[3])) and not a[4].startswith('⚠'):
                i = min(range(len(lefts)), key=lambda k: abs((a[1]) - lefts[k]))
                cols[i].append(a)
            else: rest.append(a)
        def ccell(a):
            n, t = a[3], a[4]
            rev = bool(re.match(r'^R\d+_', n))
            if n.startswith('rh_'): return f'<h3>{esc(t)}</h3>'
            return f'<p class="{"r" if rev else ""}">' + esc(t).replace(chr(10), '<br>') + '</p>'
        col_html = '<div class="boxes">' + ''.join('<div class="box">' + ''.join(ccell(a) for a in sorted(cols[i], key=lambda a: (a[0], a[1]))) + '</div>' for i in cols) + '</div>'
        items = rest
    items.sort(key=lambda a: (a[0], a[1]))
    rows = []
    for it_ in items:
        if rows and abs(it_[0] - rows[-1][0]) < 200000:
            rows[-1][1].append(it_)
        else:
            rows.append([it_[0], [it_]])
    def cell(n, t):
        rev = bool(re.match(r'^R\d+_', n))
        base = re.sub(r'^R\d+_', '', re.sub(r'\d+$', '', n))
        cls = 'c'
        if base in ('bd_',) and len(t) <= 3: cls = 'cn'
        elif base in ('ih_', 'rh_', 'h_', 'sh_', 'th_'): cls = 'ch'
        elif base.startswith(('rd_', 'rd')) or len(t) > 220: cls = 'cp'
        elif base.startswith(('w_',)) or t.startswith('⚠'): cls = 'cw'
        body = esc(t).replace('\n', '<br>')
        return f'<span class="{cls}{" r" if rev else ""}">{body}</span>'
    body = ''.join('<div class="row">' + ''.join(cell(n, t) for (_, _, _, n, t) in sorted(r[1], key=lambda a: a[1])) + '</div>' for r in rows)
    slides.append(dict(stage=stage or (code if si == 1 else ''), title=ttl or f'Slide {si}', mode=mode, min=mins, inst=ins, it=it, ref=ref, note=notes, body=aud_html + ex_html + col_html + body))

js = ["const {qa,cards,boxes,chips,video,strip,warn,deck,audio,img,news,match,steps}=LLS.H;",
      f"LLS.start({{course:{json.dumps(course)},plan:{json.dumps(plan)},code:{json.dumps(code)},title:{json.dumps(title)},book:{json.dumps(book)},slides:["]
parts = []
for s in slides:
    parts.append('{' + ','.join([
        f"stage:{json.dumps(s['stage'], ensure_ascii=False)}", f"title:{json.dumps(s['title'], ensure_ascii=False)}",
        f"mode:{json.dumps(s['mode'], ensure_ascii=False)}", f"min:{s['min']}", f"inst:{json.dumps(s['inst'], ensure_ascii=False)}",
        f"it:{json.dumps(s['it'], ensure_ascii=False)}", f"ref:{json.dumps(s['ref'], ensure_ascii=False)}",
        f"note:{json.dumps(s['note'], ensure_ascii=False)}", f"body:`{s['body']}`"]) + '}')
js.append(',\n'.join(parts))
js.append(']});')
open(f'/home/claude/lessons-src/{out}.js', 'w').write('\n'.join(js))
print(out, len(slides), 'slides; audio files:', len(os.listdir(AUD)))
