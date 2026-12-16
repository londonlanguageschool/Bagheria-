const {qa,cards,boxes,chips,video,strip,warn,img,news,match,steps}=LLS.H;
/* IGCSE Biology Ch8 Transport in plants – SB pp.147–167 (Cole's photos, Drive 16 Dec). Built 16 Dec 2026.
   Page refs from the photo names (148–149 xylem+phloem, 150–151 xylem structure+vascular bundles, 152–153 root hairs, 154–155 transpiration+celery,
   156–157 transpiration pull+potometers, 158–159 rates+translocation, 160–161 sources/sinks+summary, 162–167 exam questions).
   Exam answers worked out by us (the book has no key): Q1 B · Q2 C · Q4 C · Q5 B · Q6c 2.4 mm/min. Q3, Q7a, Q8 use photos/diagrams – not used. Own diagrams. */
const CH=(q,a)=>`<details class="chal" style="margin-top:10px;background:#fff6d1;border:2px dashed #d62828;border-radius:12px;padding:6px 12px"><summary style="cursor:pointer;font-weight:700">★ Challenge (tap if the class is ready)</summary><p>${q}</p><details style="margin-top:4px"><summary style="cursor:pointer">Show the answer</summary><p><b>${a}</b></p></details></details>`;
const F='font-family="Comic Neue,Comic Sans MS,sans-serif"';
const T=(x,y,t,a='start',c='#111')=>`<text x="${x}" y="${y}" ${F} font-size="16" text-anchor="${a}" fill="${c}">${t}</text>`;
const BUNDLES=`<svg viewBox="0 0 560 250" role="img" aria-label="Positions of xylem and phloem in a root and a stem (schematic)"><rect width="520" height="250" fill="#fff"/>${T(120,20,'ROOT (cross-section)','middle')}${T(390,20,'STEM (cross-section)','middle')}<circle cx="120" cy="130" r="95" fill="#f3f8ee" stroke="#2d7a46" stroke-width="3"/><path d="M120 100 L128 122 L150 122 L132 135 L140 158 L120 144 L100 158 L108 135 L90 122 L112 122Z" fill="#2a6bb0"/>${[[95,105],[145,105],[95,155],[145,155]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="7" fill="#e67e22"/>`).join('')}<circle cx="390" cy="130" r="95" fill="#f3f8ee" stroke="#2d7a46" stroke-width="3"/>${[0,1,2,3,4,5,6,7].map(i=>{const a=i*Math.PI/4,x=390+62*Math.cos(a),y=130+62*Math.sin(a);return `<g transform="translate(${x},${y}) rotate(${i*45})"><ellipse cx="-6" cy="0" rx="9" ry="12" fill="#2a6bb0"/><ellipse cx="9" cy="0" rx="7" ry="11" fill="#e67e22"/></g>`}).join('')}<rect x="20" y="232" width="14" height="12" fill="#2a6bb0"/>${T(40,243,'xylem (water + mineral ions, UP)')}<rect x="290" y="232" width="14" height="12" fill="#e67e22"/>${T(310,243,'phloem (sucrose, amino acids)')}</svg>`;
const PATH=`<svg viewBox="0 0 520 260" role="img" aria-label="Pathway of water from soil to leaf"><rect width="520" height="260" fill="#fff"/>${['soil water','root hair cell','root cortex cells','xylem in root','xylem in stem','xylem in leaf','mesophyll cells','air spaces','stomata → air'].map((t,i)=>{const x=10+(i%3)*172,y=20+Math.floor(i/3)*80;return `<rect x="${x}" y="${y}" width="160" height="50" rx="12" fill="${['#f6e3b4','#e3f2d9','#e3f2d9','#d6ecff','#d6ecff','#d6ecff','#e3f2d9','#fff','#fff6d1'][i]}" stroke="#111"/><text x="${x+80}" y="${y+31}" ${F} font-size="16" text-anchor="middle" font-weight="700">${i+1}. ${t}</text>`}).join('')}${T(260,255,'osmosis in → up the xylem → evaporates + diffuses out','middle','#2a6bb0')}</svg>`;
const POT=`<svg viewBox="0 0 460 240" role="img" aria-label="Simple potometer"><rect width="460" height="240" fill="#fff"/><rect x="60" y="150" width="140" height="70" fill="#d6ecff" stroke="#111" stroke-width="2"/><line x1="130" y1="150" x2="130" y2="60" stroke="#2d7a46" stroke-width="5"/><ellipse cx="105" cy="55" rx="28" ry="12" fill="#3ea04f"/><ellipse cx="160" cy="45" rx="28" ry="12" fill="#3ea04f"/><line x1="130" y1="170" x2="420" y2="170" stroke="#111" stroke-width="6"/><line x1="130" y1="170" x2="420" y2="170" stroke="#d6ecff" stroke-width="3"/><circle cx="300" cy="170" r="6" fill="#fff" stroke="#111"/>${[...Array(12)].map((_,i)=>`<line x1="${200+i*20}" y1="182" x2="${200+i*20}" y2="${i%5?190:196}" stroke="#111"/>`).join('')}${T(300,155,'air bubble','middle')}${T(330,215,'ruler (mm)','middle')}${T(230,40,'leaves lose water → bubble moves ←','start','#d62828')}${T(60,140,'water')}</svg>`;
LLS.start({bio:{ch:8,classes:['1G','2G','4G']},code:'BIO 8',title:'Transport in plants',book:'Cambridge IGCSE Biology Coursebook · Chapter 8 · pp.147–167',
booklet:`EFL booklet used only for task design and classroom language – science follows the Cambridge IGCSE syllabus and the coursebook.
• pp.22–23 Instructions + eliciting – numbered steps, worked example, ICQs; celery prediction before any explanation (slide 1).
• pp.12–13 Vocabulary support – key words with Italian (slide 2).
• p.16 Visual organisers – the 9-step water pathway put in order (slide 5).
• pp.16–17 Structuring speaking – A/B explain xylem vs phloem to each other (slide 3); listener checks the diagram.
• pp.18–19 Speaking ideas – predict-and-explain the potometer (slides 7–8).
• pp.40–41 Checking answers – votes, mark schemes, peer marking (slides 9–10).
• pp.4–21 set: quiet solo stage + reflection at the end (exact page not noted).`,
slides:[
{stage:'STARTER · SB pp.154–155',title:'The blue celery',mode:'Pairs',min:4,page:'154–155',
 who:'Pairs',make:'a prediction + one reason',steps:['A celery stalk stands in blue-coloured water for a few hours.','Predict: what will we see when we cut it across?','Give ONE reason. Then tap.'],
 model:'I think we\'ll see blue dots because…',
 body:qa([['What do you see?','small blue dots / tubes in the stalk – blue reaches the leaves'],['Why?','water (with the dye) moves up through the xylem vessels']],{stack:true})+CH('Why does the blue move faster on a hot, windy day?','More transpiration from the leaves → more water pulled up the xylem.'),
 icq:['Do you just guess, or give a reason too? (a reason too)'],bk:'p.23 Eliciting – predict before explaining',
 note:'STARTER (4 min). Celery investigation pp.154–155 – do it for real the lesson before if you can.'},
{stage:'KEY WORDS · SB pp.148–149',title:'Two transport tissues',mode:'Pairs',min:4,page:'148–149',
 who:'Pairs',make:'5 matches',steps:['Tap a word, then its meaning.','Say the Italian word too.'],
 model:'xylem → carries water and mineral ions up the plant',
 body:match([['xylem','transports water and mineral ions from the roots upwards; also supports the plant'],['phloem','transports sucrose and amino acids around the plant'],['vascular bundle','a group of xylem and phloem together (in stems and leaves)'],['transpiration','loss of water vapour from leaves'],['root hair cell','long extension of a root cell – large surface area for absorbing water and ions']])+strip('🇮🇹 xilema · floema · fascio vascolare · traspirazione · pelo radicale'),
 icq:['How many words? (five)'],bk:'pp.12–13 Target vocabulary',
 note:'KEY WORDS (4 min).'},
{stage:'XYLEM + PHLOEM · SB pp.148–151',title:'Where are they and what do they carry?',mode:'Pairs (A and B)',min:7,page:'148–151',
 who:'Pairs: A = xylem, B = phloem',make:'3 facts each',steps:['A reads about xylem, B about phloem (SB pp.148–151).','Tell your partner: what it carries · which direction · where it is in a root and in a stem.','Partner checks with the diagram. Tap.'],
 model:'Xylem carries water and mineral ions UP from the roots…',
 fig:BUNDLES,
 body:qa([['Xylem carries…','water and mineral ions, upwards from roots to leaves (one direction)'],['Phloem carries…','sucrose and amino acids, up or down (from sources to sinks)'],['Xylem structure','dead cells, no end walls → long hollow tubes; walls strengthened with lignin'],['Root vs stem','root: xylem in the centre (star shape), phloem between its arms · stem: vascular bundles in a ring, xylem inside, phloem outside']],{stack:true})+CH('Exam Q1 p.162: what is a function of phloem but NOT xylem? A supporting the plant · B transporting amino acids · C transporting mineral ions · D transporting water','B – xylem does A, C and D.'),
 icq:['Who reads about phloem? (B)','Do you read it out? (no – explain it)'],bk:'pp.16–17 information exchange + listener checks the diagram',
 note:'XYLEM/PHLOEM (7 min). Diagram is our simplified version of the book figures.'},
{stage:'WATER UPTAKE · SB pp.152–153',title:'Root hairs',mode:'Pairs',min:5,page:'152–153',
 who:'Pairs',make:'2 explanations',steps:['Read SB pp.152–153.','Explain how a root hair takes in water.','Explain why it is long and thin.'],
 model:'Water moves into the root hair by ___ because…',
 body:qa([['How does water enter a root hair cell?','by osmosis – from the soil water (more dilute) into the cell (more concentrated)'],['Why so many long, thin root hairs?','large surface area → more water and mineral ions absorbed'],['How are mineral ions (e.g. nitrate) taken in?','by active transport (link to Ch3)']],{stack:true})+CH('Why do gardeners water a plant before moving it to a new pot?','Moving it damages/breaks root hairs; extra water helps it take up enough water with fewer root hairs (and prevents wilting).'),
 icq:['Osmosis or active transport for water? (osmosis)'],bk:'pp.12–13 reading support · p.10 CCQs',
 note:'ROOTS (5 min). Link to Ch3 if 2G haven\'t done it: osmosis = water through a partially permeable membrane.'},
{stage:'THE PATHWAY · SB pp.152–157',title:'From soil to air: put it in order',mode:'Pairs',min:5,page:'152–157',
 who:'Pairs',make:'the order 1–9 + the process at each step',steps:['Look at the 9 boxes – they are in the right order.','Cover the screen. Can you say them in order from memory?','Say HOW water moves at the start and at the end.'],
 model:'soil water → root hair cell (osmosis) → …',
 fig:PATH,
 body:qa([['How does water get into the root hair?','osmosis'],['How does it go up the stem?','through the xylem (pulled up by transpiration)'],['How does it leave the leaf?','evaporates from mesophyll cell surfaces into the air spaces, then diffuses out through the stomata']],{stack:true})+CH('Exam Q2 p.162: water evaporates from the ___ cells in the leaves and then diffuses out of the stomata. A epidermal · B guard · C mesophyll · D xylem','C – mesophyll'),
 icq:['Do you look at the screen when you say it? (no – cover it)'],bk:'p.16 Visual organisers · pp.44–45 recall',
 note:'PATHWAY (5 min). Exam Q7c p.165 asks exactly this [3].'},
{stage:'TRANSPIRATION · SB pp.154–158',title:'What makes plants lose water faster?',mode:'Pairs',min:6,page:'156–158',
 who:'Pairs',make:'4 factors + reasons',steps:['Read about transpiration rates, SB pp.156–158.','For each factor say: faster or slower?','Explain why. Tap.'],
 model:'Higher temperature → faster, because water evaporates more quickly',
 body:qa([['Higher temperature','faster – faster evaporation and diffusion'],['Higher humidity','slower – smaller difference in water vapour between leaf and air'],['Wind','faster – moves water vapour away from the leaf'],['Brighter light','faster – stomata open wider'],['Wilting','more water lost than taken up → cells lose turgor → leaves droop']],{stack:true})+CH('Exam Q4 p.163: leaves covered with petroleum jelly – P upper surface, Q lower surface, R both, S none. Which sequence shows increasing loss of mass? A P,Q,R,S · B Q,R,P,S · C R,Q,P,S · D S,P,Q,R','C – R loses least (no stomata open), then Q (lower surface – most stomata – covered), then P, then S (nothing covered).'),
 icq:['Faster or slower in humid air? (slower)'],bk:'pp.18–19 predict-and-explain',
 note:'FACTORS (6 min). Most stomata are on the lower surface – key for Q4.'},
{stage:'POTOMETER · SB pp.156–157, 164',title:'Measuring water uptake',mode:'Pairs',min:6,page:'164',
 who:'Pairs',make:'one calculation + one explanation',steps:['Look at the potometer and the table (Exam Q6, SB p.164).','Explain why the bubble moves.','Calculate the mean rate WITH the fan. Show your working.'],
 model:'No fan: (25 − 8) ÷ 10 = 1.7 mm per minute',
 fig:POT,
 body:qa([['6a Which tissue carries water from roots to leaves?','xylem'],['6b Explain why the bubble moved. [2]','water lost from the leaves by transpiration ✓ water is pulled up the xylem / taken up from the tube, so the bubble moves ✓'],['6c Mean rate with the fan? [2]','(34 − 10) ÷ 10 ✓ = 2.4 mm per minute ✓'],['6d One other factor that would increase the rate. [2]','higher temperature / brighter light / lower humidity ✓ + reason ✓']],{stack:true}),
 icq:['Do you need to show working? (yes)'],bk:'p.22 worked example first · p.40 mark scheme',
 note:'POTOMETER (6 min). A potometer measures water UPTAKE (≈ water lost).'},
{stage:'TRANSLOCATION · SB pp.159–160',title:'Sources and sinks',mode:'Pairs',min:5,page:'159–160',
 who:'Pairs',make:'2 sources + 3 sinks',steps:['Read about translocation, SB pp.159–160.','Sort the plant parts: SOURCE (makes/releases sucrose) or SINK (uses/stores it)?','Tap.'],
 model:'a leaf in sunlight → source',
 body:qa([['leaf photosynthesising in summer','source'],['growing root tip','sink'],['potato tuber in spring (sprouting)','source – stored starch → sucrose'],['developing fruit / seed','sink'],['flower','sink']],{stack:true})+CH('Exam Q5 p.163: a ring of tissue is removed from a stem; after two days sucrose above the ring (X) is much higher than below (Y). Why? A phloem removed – sucrose can\'t move from sink to source · B phloem removed – sucrose can\'t move from source to sink · C xylem removed – water can\'t move down · D xylem removed – water can\'t dilute the sucrose','B'),
 icq:['Source: makes or uses sucrose? (makes/releases it)'],bk:'p.16 sorting organiser',
 note:'TRANSLOCATION (5 min). Translocation is Extended – 2G can treat it as the challenge if time is short.'},
{stage:'EXAM PRACTICE',title:'Exam-style questions',mode:'Alone',min:7,page:'165',
 who:'Alone, then mark with a partner',make:'answers for 5 marks',steps:['6 minutes alone. [ ] = number of points.','Swap and mark with the scheme.'],
 model:'[3] → three separate points',
 body:qa([['7b Describe how water is taken up into a root hair from the soil. [2]','by osmosis ✓ from a dilute solution in the soil to a more concentrated solution in the cell / down a water potential gradient ✓'],['7c Outline the pathway taken by water from the root hair to the leaves. [3]','root hair → root cortex cells ✓ → xylem (in root, then stem) ✓ → leaf (mesophyll cells) ✓']],{stack:true}),
 icq:['Alone or pairs first? (alone)'],bk:'pp.40–41 – peer marking with the mark scheme',
 note:'EXAM (7 min). Mark schemes written by us from the chapter (the book has no key). Q7a and Q8 use photomicrographs – use the book.'},
{stage:'EXIT TICKET',title:'Stop the press! 3 · 2 · 1',mode:'Alone',min:3,page:'161',
 who:'Alone, in silence',make:'an exit ticket',steps:['3 things xylem does or is.','2 factors that increase transpiration.','1 difference between xylem and phloem.'],
 model:'xylem has no end walls',
 body:boxes([{h:'Homework',html:'<p>Read the Summary, SB p.161.</p><p>Exam-style questions 1, 2, 4, 5 and 6, SB pp.162–164.</p><p>Self-evaluation checklist, SB p.167.</p>'}]),
 icq:['How many differences? (one)'],bk:'booklet pp.4–21 set – reflection (exact page not noted)',
 note:'EXIT (3 min). Next: Ch9 Transport in animals.'}
]});
