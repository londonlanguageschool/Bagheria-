const {qa,cards,boxes,chips,video,strip,warn,img,news,match,steps}=LLS.H;
/* IGCSE Biology Ch2 Cells – web page built 16 Dec 2026 from the Daily Leaf v2 deck (2 Dec, SB pp.34–41).
   Diagrams are our own (not the book's figures). Pages: animal/plant cell pp.34–37, bacterium p.40, tissues/organs p.41
   (page refs from the v2 deck; specialised cells and magnification sit inside pp.34–41 – exact page not on file). */
const CH=(q,a)=>`<details class="chal" style="margin-top:10px;background:#fff6d1;border:2px dashed #d62828;border-radius:12px;padding:6px 12px"><summary style="cursor:pointer;font-weight:700">★ Challenge (tap if the class is ready)</summary><p>${q}</p><details style="margin-top:4px"><summary style="cursor:pointer">Show the answer</summary><p><b>${a}</b></p></details></details>`;
const F='font-family="Comic Neue,Comic Sans MS,sans-serif"';
const L=(x1,y1,x2,y2,t,ax='start')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#111" stroke-width="1.5"/><text x="${ax==='end'?x2-4:x2+4}" y="${y2+5}" ${F} font-size="19" text-anchor="${ax}">${t}</text>`;
const ANIMAL=`<svg viewBox="-100 0 560 300" role="img" aria-label="Labelled animal cell"><rect x="-100" width="560" height="300" fill="#fff"/><text x="10" y="22" ${F} font-size="17" font-weight="700">Animal cell (diagram)</text><path d="M80 150 C70 80 170 50 230 70 C310 85 330 150 300 210 C270 265 150 265 110 230 C85 210 85 180 80 150Z" fill="#fde2cf" stroke="#c0392b" stroke-width="3"/><circle cx="200" cy="150" r="34" fill="#c9b8f0" stroke="#5b3fb0" stroke-width="2"/><circle cx="205" cy="148" r="10" fill="#5b3fb0"/><ellipse cx="135" cy="125" rx="18" ry="9" fill="#f4a261" stroke="#9a4d12" stroke-width="1.5"/><ellipse cx="260" cy="205" rx="18" ry="9" fill="#f4a261" stroke="#9a4d12" stroke-width="1.5"/>${[[150,190],[160,200],[245,110],[255,118],[120,170]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#222"/>`).join('')}${L(205,148,330,40,'nucleus')}${L(300,150,340,150,'cell membrane')}${L(135,125,40,60,'mitochondrion','end')}${L(160,200,60,275,'ribosomes','end')}${L(230,215,330,270,'cytoplasm')}</svg>`;
const PLANT=`<svg viewBox="-110 0 600 300" role="img" aria-label="Labelled plant cell"><rect x="-110" width="600" height="300" fill="#fff"/><text x="10" y="22" ${F} font-size="17" font-weight="700">Plant cell (diagram)</text><rect x="90" y="45" width="220" height="230" rx="6" fill="#e3f2d9" stroke="#2d7a46" stroke-width="7"/><rect x="98" y="53" width="204" height="214" rx="4" fill="none" stroke="#c0392b" stroke-width="2"/><rect x="150" y="95" width="120" height="140" rx="20" fill="#d6ecff" stroke="#2a6bb0" stroke-width="2"/><circle cx="125" cy="80" r="20" fill="#c9b8f0" stroke="#5b3fb0" stroke-width="2"/>${[[118,140],[118,190],[285,75],[285,255],[130,250]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="13" ry="7" fill="#3ea04f" stroke="#1d5e2a" stroke-width="1.5"/>`).join('')}<ellipse cx="280" cy="160" rx="11" ry="6" fill="#f4a261" stroke="#9a4d12"/>${L(90,200,30,230,'cell wall','end')}${L(98,120,30,110,'cell membrane','end')}${L(210,165,330,175,'large vacuole (cell sap)')}${L(125,80,40,40,'nucleus','end')}${L(285,75,330,45,'chloroplast')}${L(280,160,340,120,'mitochondrion')}${L(200,255,330,285,'cytoplasm')}</svg>`;
const BACT=`<svg viewBox="-150 0 620 240" role="img" aria-label="Labelled bacterial cell"><rect x="-150" width="620" height="240" fill="#fff"/><text x="10" y="22" ${F} font-size="17" font-weight="700">Bacterial cell (diagram)</text><rect x="90" y="80" width="240" height="100" rx="50" fill="#fff4c2" stroke="#b8860b" stroke-width="9" opacity=".9"/><rect x="100" y="90" width="220" height="80" rx="40" fill="#fde9a6" stroke="#2d7a46" stroke-width="4"/><rect x="106" y="96" width="208" height="68" rx="34" fill="#fff8e1" stroke="#c0392b" stroke-width="1.5"/><path d="M170 130 c10 -25 40 -25 50 0 s40 25 50 0" fill="none" stroke="#5b3fb0" stroke-width="3"/><circle cx="140" cy="115" r="9" fill="none" stroke="#d62828" stroke-width="2.5"/><circle cx="285" cy="148" r="7" fill="none" stroke="#d62828" stroke-width="2.5"/><path d="M330 130 q20 -20 40 0 t40 0" fill="none" stroke="#111" stroke-width="2.5"/>${L(220,130,250,210,'circular DNA (no nucleus)')}${L(140,115,60,40,'plasmid','end')}${L(370,130,380,90,'flagellum')}${L(150,174,40,210,'cell wall (not cellulose)','end')}${L(200,82,220,45,'slime capsule')}${L(300,165,350,200,'cell membrane')}</svg>`;
const LEVELS=`<svg viewBox="0 0 440 150" role="img" aria-label="Cell to tissue to organ to organ system to organism"><rect width="440" height="150" fill="#fff"/>${['cell','tissue','organ','organ system','organism'].map((t,i)=>`<rect x="${8+i*86}" y="${60-i*8}" width="78" height="${30+i*16}" rx="10" fill="${['#ffd23f','#ffb36b','#ff8a8a','#b9a7f0','#8fd48a'][i]}" stroke="#111"/><text x="${47+i*86}" y="${80+i*0}" ${F} font-size="14" text-anchor="middle" font-weight="700">${t}</text>${i<4?`<text x="${88+i*86}" y="82" font-size="18">→</text>`:''}`).join('')}<text x="10" y="140" ${F} font-size="14" fill="#555">e.g. stomach-lining cell → lining tissue → stomach → digestive system → you (SB p.41)</text></svg>`;
const TRI=`<svg viewBox="0 0 300 220" role="img" aria-label="Magnification triangle"><rect width="300" height="220" fill="#fff"/><polygon points="150,15 280,200 20,200" fill="#fff6d1" stroke="#111" stroke-width="3"/><line x1="70" y1="120" x2="230" y2="120" stroke="#111" stroke-width="3"/><line x1="150" y1="120" x2="150" y2="200" stroke="#111" stroke-width="3"/><text x="150" y="95" ${F} font-size="34" text-anchor="middle" font-weight="700">I</text><text x="100" y="175" ${F} font-size="34" text-anchor="middle" font-weight="700">M</text><text x="200" y="175" ${F} font-size="34" text-anchor="middle" font-weight="700">A</text><text x="150" y="215" ${F} font-size="13" text-anchor="middle">M = I ÷ A · same units first!</text></svg>`;
LLS.start({bio:{ch:2,classes:['1G','2G','4G']},code:'BIO 2',title:'Cells',book:'Cambridge IGCSE Biology Coursebook · Chapter 2 · pp.34–41',
booklet:`EFL booklet used for task design and classroom language only – the science follows the Cambridge IGCSE syllabus and the coursebook.
• pp.22–23 Giving + checking instructions – numbered steps, a worked example, ICQs instead of “Do you understand?”.
• p.23 Eliciting – poll and guessing before any definition (slides 1, 4).
• pp.10–11 CCQs – on cell / tissue / organ, release vs make energy.
• pp.16–17 Visual organisers – sorting grid (slide 5) and the cell → organism chain (slide 9).
• pp.16–17 Active listening – partner explains, the other checks with the diagram.
• pp.40–41 Checking answers – votes, mark schemes, pairs check before the class.
• pp.42–49 Review games – quick-fire match (slide 13).
• pp.12–13 Vocabulary support – key terms with Italian, max 6–7 new words per stage.`,
slides:[
/* ===== HOUR 1 · pp.34–40 ===== */
{stage:'FRONT PAGE',title:'A whale, a mushroom, an oak tree and you',mode:'Pairs',min:3,page:'34–41',
 who:'Pairs',make:'a letter + a reason',steps:['Read the 4 options.','Choose the ONE thing all four have in common.','Say WHY the others are wrong.'],
 model:'Not D – an oak tree doesn\'t move from place to place.',
 body:qa([['A They all have a skeleton.'],['B They all make their own food.'],['C They are all made of cells.'],['D They all move from place to place.']],{nonum:true})+`<div class="box k r" style="margin-top:10px"><h3>C – all living things are made of cells</h3><p><b>cell</b> = the smallest unit of life (cellula) · <b>unicellular</b> (one cell, e.g. a bacterium) · <b>multicellular</b> (many cells, e.g. you)</p></div>`+CH('A red blood cell has no nucleus. Is it still alive? Use MRS GREN from Chapter 1 in your answer.','Arguably not fully – it cannot grow or reproduce (no nucleus/DNA), but it still respires. Living organisms show all seven characteristics; a single cell type may not.'),
 icq:['Do you just choose a letter? (no – a reason too)'],bk:'p.23 Eliciting · p.40 votes with reasons',
 note:'STARTER (3 min). Hands-up vote, then tap.'},
{stage:'MICROSCOPE',title:'How do we see a cell?',mode:'Pairs',min:4,page:'34–41',
 who:'Pairs',make:'2 parts + 1 calculation',steps:['Which part do you look THROUGH?','Which parts CHANGE the magnification?','Calculate: eyepiece ×10, objective ×40 → total?'],
 model:'eyepiece ×10, objective ×4 → ×40',
 body:chips(['objective lenses','stage','eyepiece','light source','focus knob'])+qa([['You look through the…','eyepiece (oculare)'],['Magnification changes with the…','objective lenses (obiettivi)'],['×10 eyepiece and ×40 objective = ?','×400 (eyepiece × objective)']],{stack:true})+CH('Why can\'t a light microscope show you a ribosome clearly?','Ribosomes are too small – smaller than the resolution of a light microscope (you need an electron microscope).'),
 icq:['Do you add or multiply the two lenses? (multiply)'],bk:'p.22 worked example first',
 note:'MICROSCOPE (4 min). Use a real microscope if you have one.'},
{stage:'ANIMAL CELL · SB pp.34–37',title:'Jobs inside an animal cell',mode:'Pairs',min:8,page:'34–37',
 who:'Pairs',make:'5 matches (number + letter)',steps:['Read SB pp.34–37 (3 minutes).','Match each worker 1–5 to its job advert a–e.','Use the diagram to check where each part is.'],
 model:'cell wall → “Strong wall needed – made of cellulose” (a plant part – not in this list!)',
 fig:ANIMAL,
 body:qa([['1 Nucleus','d · controls the cell\'s activities; contains the genetic material (DNA)'],['2 Cytoplasm','e · where most chemical reactions take place'],['3 Cell membrane','b · controls what enters and leaves the cell'],['4 Mitochondria','c · release energy by aerobic respiration'],['5 Ribosomes','a · make proteins (protein synthesis)']],{nonum:true,stack:true})+boxes([{c:'y',h:'Job adverts',html:'<p>a protein builder · b security guard: what enters and leaves · c power station: release energy · d boss: control the cell, keep the DNA · e workspace: most chemical reactions</p>'}])+CH('Muscle cells have many more mitochondria than skin cells. Suggest why.','Muscle cells need a lot of energy for contraction; more mitochondria → more aerobic respiration → more energy released.'),
 icq:['Write the letter or the whole job? (the letter)','Where are the answers? (SB pp.34–37)'],bk:'pp.12–13 Reading support · p.10 CCQ: Do mitochondria MAKE energy? (no – they release it)',
 note:'ANIMAL CELL (8 min). Exam wording on the answers. Common error: mitochondria “make” energy.'},
{stage:'PLANT CELL · SB pp.34–37',title:'Plant cells have 3 extras',mode:'Pairs',min:5,page:'34–37',
 who:'Pairs',make:'3 names',steps:['Books closed. Read the 3 clues.','Name each extra part.','Open the book and check with the diagram.'],
 model:'Controls what enters and leaves → cell membrane (animal cells have this too)',
 fig:PLANT,
 body:qa([['A strong layer outside the membrane. Made of cellulose. Gives support.','cell wall (parete cellulare)'],['A big space full of cell sap. Keeps the cell firm.','large permanent vacuole (vacuolo)'],['Where photosynthesis happens.','chloroplast (cloroplasto)']],{stack:true})+CH('A root hair cell is a plant cell but has NO chloroplasts. Explain why.','It is underground – no light, so no photosynthesis; chloroplasts would be useless there.'),
 icq:['Books open or closed first? (closed)'],bk:'p.23 Eliciting with clues',
 note:'PLANT CELL (5 min).'},
{stage:'SORTING DESK',title:'Animal, plant or both?',mode:'Pairs',min:4,page:'34–37',
 who:'Pairs',make:'a 3-column sort',steps:['Draw 3 columns: ANIMAL ONLY · BOTH · PLANT ONLY.','Sort the 8 parts.','Tap to check – one column is a trick!'],
 model:'cell wall → PLANT ONLY',
 body:chips(['nucleus','chloroplast','ribosomes','vacuole (large, permanent)','cell membrane','mitochondria','cytoplasm'])+qa([['ANIMAL ONLY','nothing! (at IGCSE level)'],['BOTH','nucleus · cytoplasm · cell membrane · mitochondria · ribosomes'],['PLANT ONLY','cell wall · chloroplast · large permanent vacuole']],{stack:true})+CH('Under a microscope you see a cell with a nucleus and a membrane but no wall. Animal or plant? How sure can you be?','Almost certainly animal – no cell wall; but you should also check for chloroplasts/large vacuole (absence of wall is the key feature).'),
 icq:['How many columns? (three)'],bk:'p.16 Visual organisers – a grid makes the comparison visible',
 note:'SORT (4 min).'},
{stage:'BACTERIA · SB p.40',title:'I have no nucleus. What am I?',mode:'Pairs',min:8,page:'40',
 who:'Pairs',make:'one line per part',steps:['Guess: what has no nucleus but can swim?','Read SB p.40.','Write one line for each part. Tap to check.'],
 model:'flagellum → helps the bacterium move',
 fig:BACT,
 body:qa([['cell wall','protects, gives shape – NOT made of cellulose'],['cell membrane','controls what enters and leaves'],['cytoplasm','most chemical reactions'],['circular DNA','main genetic material – free in the cytoplasm, no nucleus'],['plasmids','small loops of DNA (extra genes, e.g. antibiotic resistance)'],['flagellum / slime capsule (if present)','movement / protection']],{stack:true})+CH('Why are plasmids useful to genetic engineers? (link to Ch20)','They are small loops of DNA that can be cut, have a gene inserted and be put back into bacteria, which then make the protein.'),
 icq:['Do ALL bacteria have a flagellum? (no – “if present”)'],bk:'pp.12–13 Reading support · p.40 tap-check',
 note:'BACTERIA (8 min).'},
{stage:'FACT CHECK',title:'True or fake news?',mode:'Pairs',min:4,page:'34–40',
 who:'Pairs',make:'T/F + a correction',steps:['Read each headline.','True or fake?','Correct the fake ones – use the correct biology words.'],
 model:'“Plant cells have no mitochondria.” → FAKE: plant cells have mitochondria too.',
 body:qa([['“Bacteria have a nucleus.”','FAKE – DNA is free in the cytoplasm'],['“Bacterial cell walls are made of cellulose.”','FAKE – only plant cell walls are cellulose'],['“Plant and bacterial cells both have a cell wall.”','TRUE – different materials'],['“Mitochondria make energy.”','FAKE – they RELEASE energy (aerobic respiration)'],['“Plasmids are small loops of DNA.”','TRUE']],{stack:true}),
 icq:['What do you do with a fake headline? (correct it)'],bk:'p.40 votes · pp.44–45 review (error correction)',
 note:'FACT CHECK (4 min).'},
/* ===== HOUR 2 · specialised cells, levels, magnification ===== */
{stage:'SPECIALISED CELLS',title:'Where and why?',mode:'Pairs',min:8,page:'34–41',
 who:'Pairs',make:'cell – place – job (+ one adaptation)',steps:['Match each cell to WHERE it is and its JOB.','Add ONE adaptation that helps it do the job.','Tap to check.'],
 model:'ciliated cell – trachea – moves mucus upwards – cilia beat',
 body:qa([['neurone','nervous system · conducts electrical impulses · long, thin'],['red blood cell','blood · transports oxygen · no nucleus, full of haemoglobin, biconcave'],['sperm cell','testes · male gamete · tail to swim, many mitochondria'],['egg cell','ovaries · female gamete · large, food store'],['root hair cell','plant roots · absorbs water and mineral ions · long hair = large surface area'],['palisade mesophyll cell','leaves · photosynthesis · many chloroplasts']],{stack:true})+CH('A red blood cell has no nucleus. Give one advantage and one disadvantage.','Advantage: more room for haemoglobin → carries more oxygen. Disadvantage: cannot divide or repair itself – short life (about 120 days).'),
 icq:['How many things for each cell? (three – place, job, adaptation)'],bk:'p.22 worked example · p.17 partner checks the adaptation',
 note:'SPECIALISED CELLS (8 min). Pitch for 4G-level: insist on an ADAPTATION, not just the job.'},
{stage:'CELL → ORGANISM · SB p.41',title:'Tissues? Not this type!',mode:'Pairs',min:5,page:'41',
 who:'Pairs',make:'5 levels in order + 1 example',steps:['Put the 5 levels in order, smallest first.','Use the stomach example on SB p.41.','Make your own example with another organ.'],
 model:'1 cell …',
 fig:LEVELS,
 body:qa([['tissue','a group of cells with similar structures working together for a shared function (tessuto)'],['organ','a structure made of a group of tissues working together'],['organ system','a group of organs with related functions working together']],{stack:true})+CH('Is blood a tissue or an organ? Explain.','A tissue – a group of cells (plus plasma) with a shared function; it is not made of several different tissues.'),
 icq:['Smallest first or biggest first? (smallest)'],bk:'p.16 Visual organisers · p.10 CCQ: Is the stomach a tissue? (no – an organ)',
 note:'LEVELS (5 min). Laugh at the tissue box first.'},
{stage:'MAGNIFICATION',title:'How big is it really?',mode:'Class',min:5,page:'34–41',
 who:'Whole class',make:'the formula + a worked example',steps:['Cover the letter you want: M = I ÷ A.','Same units FIRST (mm or µm).','Magnification has no units – just ×.'],
 model:'spider: image 40 mm, actual 8 mm → M = 40 ÷ 8 = ×5',
 fig:TRI,
 body:qa([['2 mm = ? µm','2000 µm'],['0.5 mm = ? µm','500 µm'],['3000 µm = ? mm','3 mm'],['25 µm = ? mm','0.025 mm']],{cols:2}),
 icq:['mm → µm: multiply or divide? (multiply by 1000)'],bk:'p.22 demonstrate first · p.10 CCQs',
 note:'MAGNIFICATION (5 min). Spider = Figure 2.17 in the book – students can measure it (print sizes vary ±1 mm).'},
{stage:'EXAM PRACTICE',title:'Calculate it',mode:'Alone',min:8,page:'34–41',
 who:'Alone, then compare',make:'4 answers with working',steps:['Show your working.','Same units first!','Compare with your partner, then tap for the mark scheme.'],
 model:'Image 60 mm, actual 2 mm → 60 ÷ 2 = ×30',
 body:qa([['Image 45 mm, magnification ×15. Find the actual size. [2]','45 ÷ 15 = 3 mm ✓✓'],['Actual 0.05 mm, magnification ×400. Find the image size. [2]','0.05 × 400 = 20 mm ✓✓'],['A cell is 80 µm long. Its image is 40 mm. Find the magnification. [2]','40 mm = 40 000 µm ✓ → 40 000 ÷ 80 = ×500 ✓'],['A cell is 0.02 mm long; its image is 30 mm. Calculate the magnification. [2]','30 ÷ 0.02 ✓ = ×1500 ✓']],{stack:true})+CH('A student says the magnification is ×0.002. What mistake did they make?','They divided actual by image (A ÷ I) instead of image by actual – or forgot to convert units.'),
 icq:['Alone or with a partner first? (alone)','Do you write units after a magnification? (no – just ×)'],bk:'pp.40–41 Checking answers – mark scheme, pairs first',
 note:'EXAM (8 min). 1 mark working, 1 mark answer.'},
{stage:'EXAM CHALLENGE',title:'Exam questions',mode:'Alone',min:7,page:'34–41',
 who:'Alone',make:'answers for 6 marks',steps:['7 minutes. The marks [ ] tell you how many points to write.','Swap with a partner and mark with the scheme.'],
 model:'[2] → write TWO separate points',
 body:qa([['State the function of the cell membrane. [1]','controls what enters and leaves the cell (accept: partially permeable)'],['Name TWO structures in plant cells but not animal cells. [2]','any two: cell wall · chloroplast · large permanent vacuole'],['State where the DNA is found in a bacterial cell. [1]','free in the cytoplasm – one circular chromosome (and plasmids)'],['Explain how a root hair cell is adapted to absorb water. [2]','long extension/hair ✓ → large surface area for absorption ✓']],{stack:true}),
 icq:['How many points for a [2] question? (two)'],bk:'pp.40–41 – peer marking with the mark scheme',
 note:'EXAM (7 min + 3 marking).'},
{stage:'QUICKFIRE',title:'Match the term – 60 seconds',mode:'Teams',min:2,page:'34–41',
 who:'Two teams',make:'4 matches',steps:['60 seconds.','Match 1–4 with A–D.','Fastest correct team wins.'],
 model:'1 organ → D',
 body:qa([['organ','D · a group of tissues working together'],['tissue','A · a group of similar cells doing the same job'],['specialised cell','B · a cell adapted for a particular function'],['magnification','C · how many times larger an image is']],{stack:true}),
 icq:['How long? (60 seconds)'],bk:'pp.42–49 Review games',
 note:'QUICKFIRE (2 min).'},
{stage:'EXIT TICKET',title:'Stop the press! 3 · 2 · 1',mode:'Alone',min:3,page:'34–41',
 who:'Alone',make:'an exit ticket',steps:['3 parts of a plant cell + their jobs.','2 differences between a bacterium and a plant cell.','1 calculation: image 50 mm, actual 0.1 mm.'],
 model:'chloroplast – photosynthesis',
 body:boxes([{h:'Homework',html:'<p>Chapter 2 end-of-chapter questions (teacher chooses).</p><p>Practise magnification calculations.</p>'},{c:'y',h:'Answer to 1',html:'<p class="r">50 ÷ 0.1 = ×500</p>'}]),
 icq:['How many calculations? (one)'],bk:'booklet pp.4–21 set – reflection (exact page not noted)',
 note:'EXIT (3 min). Collect – shows who needs magnification practice next lesson. Next: Ch3 Movement into and out of cells.'}
]});
