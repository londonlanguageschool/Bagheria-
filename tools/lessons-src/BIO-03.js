const {qa,cards,boxes,chips,video,strip,warn,img,news,match,steps}=LLS.H;
/* IGCSE Biology Ch3 Movement into and out of cells – SB pp.49–63 (Cole's photos, Drive 16 Dec). Built 16 Dec 2026.
   Content from the coursebook pages + Cole's old Ch3 deck (vocab with Italian, perfume starter, video link). Own diagrams, not the book's figures.
   Extended material (water potential, turgor/plasmolysis detail, how carrier proteins work) = ★ challenge for 1G (Core). */
const CH=(q,a)=>`<details class="chal" style="margin-top:10px;background:#fff6d1;border:2px dashed #d62828;border-radius:12px;padding:6px 12px"><summary style="cursor:pointer;font-weight:700">★ Challenge (tap if the class is ready)</summary><p>${q}</p><details style="margin-top:4px"><summary style="cursor:pointer">Show the answer</summary><p><b>${a}</b></p></details></details>`;
const F='font-family="Comic Neue,Comic Sans MS,sans-serif"';
const dots=(pts,c='#d62828',r=6)=>pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
const DIFF=`<svg viewBox="0 0 460 210" role="img" aria-label="Diffusion: particles spread from high to low concentration"><rect width="460" height="210" fill="#fff"/><rect x="10" y="30" width="190" height="140" fill="#f7f7f7" stroke="#111" stroke-width="2"/><rect x="260" y="30" width="190" height="140" fill="#f7f7f7" stroke="#111" stroke-width="2"/>${dots([[25,45],[38,52],[50,40],[30,65],[45,70],[60,55],[22,85],[40,90],[58,78],[70,68]])}${dots([[280,50],[330,45],[400,60],[430,95],[300,110],[360,90],[420,150],[290,150],[350,140],[390,120]])}<text x="225" y="105" font-size="30" text-anchor="middle">→</text><text x="105" y="22" ${F} font-size="16" text-anchor="middle">start: HIGH concentration in one corner</text><text x="355" y="22" ${F} font-size="16" text-anchor="middle">later: spread out evenly</text><text x="230" y="195" ${F} font-size="16" text-anchor="middle">random movement → net movement from high to low (down the concentration gradient)</text></svg>`;
const OSM=`<svg viewBox="0 0 460 230" role="img" aria-label="Osmosis: water molecules pass through a partially permeable membrane, sugar molecules cannot"><rect width="460" height="230" fill="#fff"/><rect x="10" y="30" width="440" height="160" fill="#eef6ff" stroke="#111" stroke-width="2"/>${[50,90,130,170].map(y=>`<rect x="226" y="${y-14}" width="8" height="24" fill="#e8b500"/>`).join('')}${dots([[40,60],[70,90],[100,140],[150,70],[180,160],[60,170],[130,110],[200,120],[90,50],[170,40],[30,120],[110,175]],'#2a6bb0',4)}${dots([[260,60],[300,150],[350,90],[420,160]],'#2a6bb0',4)}${dots([[60,100]],'#d62828',12)}${dots([[290,80],[340,140],[400,70],[380,120],[430,100]],'#d62828',12)}<text x="120" y="22" ${F} font-size="15" text-anchor="middle">dilute sugar solution (lots of water)</text><text x="345" y="22" ${F} font-size="15" text-anchor="middle">concentrated sugar solution</text><text x="230" y="208" ${F} font-size="15" text-anchor="middle">partially permeable membrane: small water ✓ · big sugar ✗</text><text x="230" y="225" ${F} font-size="15" text-anchor="middle" fill="#2a6bb0">net movement of WATER → (osmosis)</text></svg>`;
const CELLS=`<svg viewBox="0 0 520 260" role="img" aria-label="Animal and plant cells in pure water and in concentrated solution"><rect width="520" height="260" fill="#fff"/><text x="130" y="20" ${F} font-size="16" text-anchor="middle" font-weight="700">in PURE water</text><text x="390" y="20" ${F} font-size="16" text-anchor="middle" font-weight="700">in CONCENTRATED solution</text><line x1="260" y1="10" x2="260" y2="250" stroke="#bbb"/><circle cx="70" cy="80" r="45" fill="#fde2cf" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 3"/><circle cx="70" cy="80" r="10" fill="#5b3fb0"/><text x="140" y="70" ${F} font-size="14">animal: swells</text><text x="140" y="88" ${F} font-size="14">→ BURSTS</text><path d="M330 80 q10 -30 30 -20 q20 -15 25 10 q20 10 0 25 q-10 20 -30 10 q-25 5 -25 -25z" fill="#fde2cf" stroke="#c0392b" stroke-width="3"/><circle cx="355" cy="80" r="8" fill="#5b3fb0"/><text x="400" y="75" ${F} font-size="14">animal: shrinks</text><rect x="30" y="150" width="90" height="90" fill="#e3f2d9" stroke="#2d7a46" stroke-width="5"/><rect x="40" y="160" width="70" height="70" fill="#d6ecff" stroke="#2a6bb0"/><text x="140" y="185" ${F} font-size="14">plant: TURGID</text><text x="140" y="203" ${F} font-size="14">(wall stops bursting)</text><rect x="290" y="150" width="90" height="90" fill="#e3f2d9" stroke="#2d7a46" stroke-width="5"/><path d="M315 170 q25 -10 45 5 q10 25 -5 45 q-25 10 -40 -10 q-10 -20 0 -40z" fill="#d6ecff" stroke="#c0392b" stroke-width="2"/><text x="400" y="185" ${F} font-size="14">plant: FLACCID →</text><text x="400" y="203" ${F} font-size="14">PLASMOLYSED</text></svg>`;
const ACT=`<svg viewBox="0 0 460 210" role="img" aria-label="Active transport: carrier protein uses energy to move an ion against the concentration gradient"><rect width="460" height="210" fill="#fff"/><rect x="0" y="85" width="460" height="40" fill="#f6e3b4"/><text x="10" y="40" ${F} font-size="15">outside (soil water): FEW nitrate ions</text><text x="10" y="180" ${F} font-size="15">inside root hair cell: MANY nitrate ions</text>${dots([[300,40],[400,55]],'#d62828',7)}${dots([[120,150],[160,170],[200,155],[260,165],[320,150],[380,170],[420,155]],'#d62828',7)}<path d="M215 85 l-15 40 h20 l10 -20 l10 20 h20 l-15 -40z" fill="#8b4513"/><text x="300" y="110" ${F} font-size="15">carrier protein</text><text x="300" y="75" ${F} font-size="15" fill="#d62828">⚡ energy from respiration</text><path d="M230 50 L230 145" stroke="#2a6bb0" stroke-width="4" marker-end="url(#a)"/><defs><marker id="a" markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#2a6bb0"/></marker></defs><text x="10" y="205" ${F} font-size="14" fill="#2a6bb0">moves AGAINST the gradient: low → high</text></svg>`;
LLS.start({bio:{ch:3,classes:['1G','2G','4G']},code:'BIO 3',title:'Movement into and out of cells',book:'Cambridge IGCSE Biology Coursebook · Chapter 3 · pp.49–63',
booklet:`EFL booklet used only for task design and classroom language – science follows the Cambridge IGCSE syllabus and the coursebook.
• pp.22–23 Instructions + eliciting – numbered steps, worked example, ICQs; perfume question before any definition (slide 1).
• pp.12–13 Vocabulary support – 4 key terms with Italian and an example each (slide 2).
• pp.16–17 Structuring speaking – pairs describe a diagram to each other; listener checks against it (slide 7).
• p.10 CCQs – “Does osmosis need energy?” style checks throughout.
• pp.18–19 Speaking ideas – predict-and-explain in pairs (slides 4, 8).
• pp.40–41 Checking answers – votes, mark schemes, peer marking (slides 10–11).
• pp.4–21 set: calm solo stage + reflection at the end (exact page not noted).`,
slides:[
{stage:'STARTER · SB p.51',title:'Why can everyone smell the perfume?',mode:'Pairs',min:4,page:'50–51',
 who:'Pairs',make:'one explanation using “particles”',steps:['Someone sprays perfume in one corner of the room.','After a few minutes everyone can smell it. Why?','Use the word “particles”. Then tap.'],
 model:'The perfume particles move…',
 fig:DIFF,
 body:qa([['Why can everyone smell it?','perfume particles move randomly and spread out from where there are many (high concentration) to where there are few (low concentration)'],['Getting started p.50: which particle statements describe a GAS?','far apart, rarely collide · move freely in all directions']],{stack:true})+CH('Why does the smell spread faster in a warm room?','Higher temperature → particles have more kinetic energy → move faster → faster diffusion.'),
 icq:['Do you use the word particles? (yes)'],bk:'p.23 Eliciting – a real situation before the definition',
 note:'STARTER (4 min). Rotten-egg example in the book (Fig 3.2 p.51).'},
{stage:'KEY WORDS · SB pp.51, 55',title:'Four words for today',mode:'Pairs',min:4,page:'51, 55',
 who:'Pairs',make:'4 matches',steps:['Tap a word, then its meaning.','Say each word once in Italian too.'],
 model:'concentration gradient → a difference in concentration',
 body:match([['diffusion','net movement of particles from high to low concentration, by random movement'],['concentration gradient','a difference in concentration between two areas'],['osmosis','net movement of water molecules through a partially permeable membrane'],['partially permeable membrane','lets some molecules through, but not others']])+strip('🇮🇹 diffusione · gradiente di concentrazione · osmosi · membrana parzialmente permeabile'),
 icq:['How many words? (four)'],bk:'pp.12–13 Target vocabulary – max 6–7 per stage, with Italian',
 note:'KEY WORDS (4 min). Key Words boxes pp.51 and 55.'},
{stage:'DIFFUSION · SB pp.51–53',title:'Diffusion in living organisms',mode:'Pairs',min:6,page:'52–53',
 who:'Pairs',make:'3 examples + where the energy comes from',steps:['Read “Diffusion in living organisms”, SB pp.52–53.','Find THREE examples of diffusion in organisms.','Answer Q4 p.53: where does the energy for diffusion come from?'],
 model:'oxygen diffuses out of a leaf through the stomata',
 body:qa([['Example 1','carbon dioxide diffuses into a leaf (low CO₂ inside because it is used in photosynthesis)'],['Example 2','oxygen diffuses out of a leaf / into cells for respiration'],['Example 3','CO₂ diffuses out of cells (gas exchange)'],['Q4 Where does the energy for diffusion come from?','the kinetic energy of the particles themselves – no energy from the cell']],{stack:true})+CH('Q2 p.53: when substances diffuse into and out of cells, which part of the cell must they move through?','The cell membrane (partially permeable).'),
 icq:['How many examples? (three)'],bk:'pp.12–13 reading support · p.22 example first',
 note:'Activity 3.1 p.52 (people = particles) is a good 3-minute option if you have space.'},
{stage:'RATE OF DIFFUSION · SB pp.53–55',title:'What makes diffusion faster?',mode:'Pairs',min:6,page:'53–55',
 who:'Pairs',make:'4 predictions + reasons',steps:['Read Experimental skills 3.1 (agar cubes, p.53).','For each pair, predict which is FASTER.','Explain with: surface area, temperature, concentration gradient, distance.'],
 model:'4 small cubes or 1 big cube? → 4 small cubes – bigger surface area',
 body:qa([['Higher or lower temperature?','higher – particles move faster (more kinetic energy)'],['Big or small difference in concentration?','big – steeper concentration gradient'],['Large or small surface area?','large – more places for particles to cross'],['Thick or thin membrane (distance)?','thin – shorter distance (e.g. dialysis tubing, Q5d p.55)']],{stack:true})+CH('Experimental skills 3.2 p.54: you investigate temperature. Name the independent variable, the dependent variable and two variables you keep the same.','Independent: temperature · dependent: time for cubes to change colour · keep the same: cube size, acid concentration (and volume).'),
 icq:['Do you just choose, or also explain? (explain)'],bk:'pp.18–19 predict-and-explain in pairs',
 note:'RATES (6 min). Q5 p.55 a–d.'},
{stage:'OSMOSIS · SB p.55',title:'Osmosis = diffusion of water',mode:'Class',min:5,page:'55',
 who:'Whole class',make:'3 rules',steps:['Look at the diagram.','Which molecules can pass the membrane? Which can\'t?','Which way does the water move? Tap.'],
 model:'small water molecules → through the holes ✓',
 fig:OSM,
 body:qa([['What can pass through the membrane?','water molecules (small)'],['What can\'t?','sugar molecules (too big)'],['Which way does water move overall?','from the dilute solution (more water) to the concentrated solution (less water)']],{stack:true})+CH('Q8–9 p.56: what is the solvent in the sugar solution, and where does the energy for this movement come from?','Water is the solvent; energy = kinetic energy of the water molecules (no energy from the cell).'),
 icq:['Does osmosis need energy from the cell? (no)','Only water, or water and sugar? (only water)'],bk:'p.10 CCQs',
 note:'OSMOSIS (5 min). Water potential (p.56) is Extended – keep it for the challenge on slide 9.'},
{stage:'DIALYSIS TUBING · SB p.57',title:'Watch the liquid climb',mode:'Pairs',min:6,page:'57',
 who:'Pairs',make:'a prediction + an explanation',steps:['Look at Figure 3.7, SB p.57: tubing full of sugar solution, in a beaker of water.','Predict: what happens to the liquid in the glass tube?','Explain using the word osmosis. Then tap.'],
 model:'I think the liquid will go up/down because…',
 body:qa([['What happens?','the liquid moves UP the glass tube'],['Why?','water moves into the tubing by osmosis (from the water in the beaker to the more concentrated sugar solution); sugar can\'t get out'],['How would a more concentrated solution change it?','it would rise faster (steeper gradient)']],{stack:true}),
 icq:['Do you need the word osmosis? (yes)'],bk:'pp.18–19 predict, then explain',
 note:'Experimental skills 3.3 p.57. Q1–3 p.58 if you did it practically.'},
{stage:'CELLS · SB pp.58–60',title:'Pure water vs concentrated solution',mode:'Pairs (A and B)',min:8,page:'58–60',
 who:'Pairs: A = animal cell, B = plant cell',make:'two descriptions',steps:['A reads p.58 (animal cells), B reads p.59 (plant cells).','Tell your partner what happens in PURE water and in a CONCENTRATED solution. Don\'t read it out!','Partner checks with the diagram. Then tap.'],
 model:'In pure water, water moves INTO the animal cell by osmosis, so it…',
 fig:CELLS,
 body:qa([['Animal cell in pure water','water enters by osmosis → swells → bursts'],['Animal cell in concentrated solution','water leaves → shrinks'],['Plant cell in pure water','water enters → swells but the cell wall stops it bursting → turgid (firm)'],['Plant cell in concentrated solution','water leaves → flaccid (soft); a lot → plasmolysed (membrane pulls away from the wall)']],{stack:true})+CH('Q14 p.60: what fills space X between the cell wall and the membrane in a plasmolysed cell? Explain.','The concentrated solution from outside – the cell wall is fully permeable, so the solution passes through it.'),
 icq:['Who reads about plant cells? (B)','Do you read it out to your partner? (no – explain it)'],bk:'pp.16–17 Structuring speaking – information exchange; listener checks',
 note:'CELLS (8 min). Turgid / flaccid / plasmolysed key words pp.59–60. Q11–13 p.60.'},
{stage:'POTATO STRIPS · SB pp.60–61',title:'Predict the potato',mode:'Pairs',min:5,page:'60–61',
 who:'Pairs',make:'3 predictions with reasons',steps:['Potato strips 40 mm long go into 3 liquids for 20 minutes.','Predict: longer, shorter or the same?','Explain each one with osmosis.'],
 model:'distilled water → longer, because water moves into the cells…',
 body:qa([['distilled water','longer and firmer – water enters the cells by osmosis'],['dilute sugar solution','about the same (small change) – similar concentration to the cells'],['concentrated sugar solution','shorter and floppy – water leaves the cells by osmosis']],{stack:true})+CH('Calculate the % change: a strip goes from 40 mm to 44 mm. [2]','(44 − 40) ÷ 40 × 100 ✓ = +10% ✓'),
 icq:['How many liquids? (three)'],bk:'pp.18–19 predict-and-explain',
 note:'Experimental skills 3.4 pp.60–61.'},
{stage:'ACTIVE TRANSPORT · SB pp.61–62',title:'Going UP the gradient',mode:'Class',min:5,page:'61–62',
 who:'Whole class',make:'the definition in your words',steps:['Root hair cells need nitrate ions. There are MORE inside the cell than in the soil.','Can diffusion bring them in? Why not?','Look at the diagram: what does the cell use? Tap.'],
 model:'Diffusion goes from high to low, but here…',
 fig:ACT,
 body:qa([['Can diffusion bring nitrate in?','no – diffusion would move ions OUT (high → low)'],['Active transport is…','movement of particles across a membrane from low to high concentration (against the gradient), using energy from respiration'],['What carries the ions?','carrier proteins in the cell membrane']],{stack:true})+CH('Root hair cells have many mitochondria. Explain why. [2]','Active transport needs energy ✓ which is released by (aerobic) respiration in mitochondria ✓.'),
 icq:['Does active transport need energy? (yes)'],bk:'p.10 CCQs · p.23 eliciting',
 note:'ACTIVE TRANSPORT (5 min). Fig 3.14 p.62 shows the carrier protein steps (Extended).'},
{stage:'SORT IT',title:'Diffusion, osmosis or active transport?',mode:'Teams',min:4,page:'49–63',
 who:'Two teams',make:'D, O or A for 6 cases',steps:['Read the case.','Write D, O or A.','Fastest correct team = 1 point.'],
 model:'Oxygen enters a red blood cell in the lungs → D',
 body:qa([['Water enters a root hair cell from the soil.','O'],['A root hair cell takes in magnesium ions from soil with very few ions.','A (against the gradient)'],['CO₂ enters a leaf through the stomata.','D'],['A slug dies when salt is put on it.','O – water leaves its cells'],['Glucose is taken into cells in the gut when there is already more inside.','A'],['A raisin swells in water.','O']],{stack:true}),
 icq:['How many letters for each case? (one)'],bk:'pp.42–43 Using games – a language purpose: explain your choice',
 note:'SORT (4 min). Ask for the reason with every answer.'},
{stage:'EXAM PRACTICE',title:'Exam-style questions',mode:'Alone',min:8,page:'49–63',
 who:'Alone, then mark with a partner',make:'answers for 8 marks',steps:['Work alone for 6 minutes. [ ] = number of points.','Swap with your partner and mark with the scheme.'],
 model:'[2] → write two separate points',
 body:qa([['Define diffusion. [2]','net movement of particles from a high to a low concentration ✓ as a result of their random movement ✓'],['State two ways the rate of diffusion can be increased. [2]','any two: higher temperature · steeper concentration gradient · larger surface area · shorter distance'],['Explain why a plant cell placed in pure water does not burst. [2]','water enters by osmosis and the cell swells ✓ the strong cell wall resists/stops it bursting (turgid) ✓'],['Explain why active transport is needed by root hair cells. [2]','ions are at a lower concentration in the soil than in the cell ✓ so they must be moved against the gradient using energy ✓']],{stack:true}),
 icq:['Alone or with a partner first? (alone)'],bk:'pp.40–41 – peer marking with a mark scheme',
 note:'EXAM (8 min). Mark schemes written from the chapter text (no end-of-chapter questions in the photographed pages).'},
{stage:'EXIT TICKET',title:'One sentence challenge',mode:'Alone',min:3,page:'62',
 who:'Alone',make:'one complete sentence',steps:['Complete the sentence in silence.','Check with the summary, SB p.62.'],
 model:'Osmosis is the movement of ___ from ___ to ___ through a ___ membrane.',
 body:qa([['Osmosis is the net movement of ___ from ___ to ___ through a ___ membrane.','water molecules · a dilute solution (high water potential) · a concentrated solution (low water potential) · partially permeable']],{stack:true})+boxes([{h:'Homework',html:'<p>Read the Summary, SB p.62.</p><p>Questions 11–15, SB p.60.</p><p>Optional project p.63: making a good cup of tea – plan one investigation.</p>'}]),
 icq:['Speaking or writing? (writing, in silence)'],bk:'booklet pp.4–21 set – calm stage + reflection (exact page not noted)',
 note:'EXIT (3 min). Next: Ch4 Biological molecules.'}
]});
