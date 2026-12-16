const {qa,cards,boxes,chips,video,strip,warn,img,news,match,steps}=LLS.H;
/* IGCSE Biology Ch7 Human nutrition – web page built 16 Dec 2026 from the Daily Leaf deck (2 Dec, SB pp.126–146, page refs from the photographed pages).
   Diagrams are our own schematics (not Fig 7.8 / 7.10). p.141 (villi) was not photographed. */
const CH=(q,a)=>`<details class="chal" style="margin-top:10px;background:#fff6d1;border:2px dashed #d62828;border-radius:12px;padding:6px 12px"><summary style="cursor:pointer;font-weight:700">★ Challenge (tap if the class is ready)</summary><p>${q}</p><details style="margin-top:4px"><summary style="cursor:pointer">Show the answer</summary><p><b>${a}</b></p></details></details>`;
const F='font-family="Comic Neue,Comic Sans MS,sans-serif"';
const T=(x,y,t,a='start')=>`<text x="${x}" y="${y}" ${F} font-size="17" text-anchor="${a}">${t}</text>`;
const GUT=`<svg viewBox="0 0 480 380" role="img" aria-label="Schematic digestive system with labels"><rect width="480" height="380" fill="#fff"/><text x="10" y="20" ${F} font-size="16" font-weight="700">Digestive system (schematic)</text>
<path d="M200 40 L200 110" stroke="#c0392b" stroke-width="10" fill="none"/>
<path d="M200 110 C250 105 270 140 245 170 C225 190 190 175 185 150" fill="#f6b8b8" stroke="#c0392b" stroke-width="3"/>
<path d="M120 95 C150 85 185 95 190 120 C175 135 130 130 120 95Z" fill="#a0522d" opacity=".8"/>
<ellipse cx="240" cy="190" rx="34" ry="10" fill="#f9e79f" stroke="#b7950b" stroke-width="2"/>
<path d="M185 160 C170 175 175 190 200 195" stroke="#e67e22" stroke-width="7" fill="none"/>
<path d="M200 200 c30 0 40 15 10 22 c-30 7 -40 22 -5 25 c35 3 35 20 0 25 c-30 5 -30 20 5 22" stroke="#e67e22" stroke-width="7" fill="none"/>
<path d="M120 300 L120 205 L290 205 L290 300" stroke="#8e44ad" stroke-width="12" fill="none" opacity=".75"/>
<path d="M200 300 L200 340" stroke="#8e44ad" stroke-width="12" opacity=".75"/>
${T(210,55,'oesophagus')}${T(260,130,'stomach (acid, pH ≈ 2)')}${T(45,90,'liver (makes bile)')}${T(280,190,'pancreas')}${T(60,170,'duodenum','start')}${T(250,262,'ileum (absorption)')}${T(300,300,'colon (absorbs water)')}${T(210,345,'rectum → anus')}${T(200,38,'mouth ↓','middle')}
<line x1="105" y1="168" x2="175" y2="175" stroke="#111"/></svg>`;
const TOOTH=`<svg viewBox="0 0 300 300" role="img" aria-label="Schematic incisor cross-section"><rect width="300" height="300" fill="#fff"/><path d="M110 30 L190 30 L205 150 L185 280 L160 280 L150 200 L140 280 L115 280 L95 150Z" fill="#fff" stroke="#111" stroke-width="3"/><path d="M110 30 L190 30 L200 110 L100 110Z" fill="#eaf2ff" stroke="#2a6bb0" stroke-width="2"/><path d="M135 60 L165 60 L172 150 L160 250 L140 250 L128 150Z" fill="#f8c1c1" stroke="#c0392b" stroke-width="2"/><line x1="70" y1="130" x2="230" y2="130" stroke="#2d7a46" stroke-width="3" stroke-dasharray="6 4"/>${T(205,40,'enamel')}${T(205,95,'dentine')}${T(175,190,'pulp (nerves + blood)')}${T(30,125,'gum line')}${T(205,240,'cement')}</svg>`;
LLS.start({bio:{ch:7,classes:['1G','2G','4G']},code:'BIO 7',title:'Human nutrition',book:'Cambridge IGCSE Biology Coursebook · Chapter 7 · pp.126–146',
booklet:`EFL booklet used for task design and classroom language only – science content follows the Cambridge IGCSE syllabus and the coursebook.
• pp.22–23 Instructions – numbered steps, worked example, ICQs.
• pp.44–45 Review – memory list shown in full first, then recalled (slide 2; “What's missing?” rule).
• p.23 Eliciting – choose A/B/C before any definition (slide 3).
• pp.16–17 Structuring speaking – pairs diagnose case files and must agree (slide 5); partner explains, the other checks.
• pp.12–13 Reading support – read the book page first, then match (slides 7–8).
• p.16 Visual organisers – digestive system map and enzyme table (slides 7, 10).
• pp.40–41 Checking answers – votes, peer marking with a mark scheme (slides 12–13).`,
slides:[
{stage:'WARM-UP · SB p.127',title:'Remember Chapter 4?',mode:'Alone, then pairs',min:4,page:'127',
 who:'Alone (1 min), then pairs',make:'5 short answers',steps:['Think alone for 1 minute.','Tell your partner.','Tap for each answer.'],
 model:'What is starch? → a carbohydrate',
 body:qa([['What smaller units is starch made of?','glucose'],['What smaller units is a protein made of?','amino acids'],['Lipase digests fats. What are the products?','fatty acids and glycerol'],['What type of molecule is lipase?','a protein (an enzyme)']],{stack:true})+CH('Why must starch be digested before it can be absorbed?','Starch molecules are large and insoluble – they cannot pass through the gut wall into the blood; glucose is small and soluble.'),
 icq:['Alone first or partner first? (alone)'],bk:'pp.44–45 Review – retrieval of earlier learning',
 note:'WARM-UP (4 min). Getting started, p.127. Stomach acid box (p.127): lions/hyenas – stronger acid kills more bacteria in raw meat (optional 2-min discussion).'},
{stage:'NUTRIENTS · SB p.128',title:'The six nutrients – look, then recall',mode:'Alone',min:3,page:'128',
 who:'Alone',make:'a list of 6',steps:['Look at the six nutrients for 30 seconds.','The teacher taps the list – it disappears.','Write all six from memory. Then tap each box.'],
 model:'1 carbohydrates…',
 body:`<div class="box" style="cursor:pointer" title="Tap to hide" onclick="event.stopPropagation();this.style.visibility='hidden'"><p class="big">carbohydrates · proteins · fats · vitamins · minerals · water</p><p>+ fibre – needed, but NOT absorbed (not one of the six)</p></div>`+qa([['1','carbohydrates'],['2','proteins'],['3','fats'],['4','vitamins'],['5','minerals'],['6','water']],{cols:3,nonum:true}),
 icq:['Do you write during the 30 seconds? (no – just look)'],bk:'p.45 Review – show the full set first, then recall',
 note:'MEMORY (3 min). After 30 s scroll down / cover the first box. Why is fibre not on the list? (not absorbed).'},
{stage:'BALANCED DIET · SB p.128',title:'What is a balanced diet?',mode:'Class',min:4,page:'128',
 who:'Whole class',make:'1, 2 or 3 fingers + a reason',steps:['Read A, B and C.','Show 1, 2 or 3 fingers.','Say what is wrong with the other two.'],
 model:'Not A – we need some fat.',
 body:qa([['A lots of fruit and vegetables and no fat'],['B all the required nutrients, in suitable proportions, and the right amount of energy'],['C the same amount of every type of food']],{nonum:true,stack:true})+`<div class="box k r"><h3>B</h3><p>We need different AMOUNTS of each nutrient. Fat has about twice the energy per gram of carbohydrate or protein.</p></div>`+CH('Fig 7.2: a teenage boy needs more energy per day than a woman doing office work. Give two reasons.','He is growing (building new cells) and is usually more active / larger body mass → more respiration.'),
 icq:['How many answers are correct? (one)'],bk:'p.23 Eliciting – ask before you define',
 note:'DEFINITION (4 min). Key words p.128.'},
{stage:'NUTRIENT JOBS · SB pp.128–131',title:'The Sicilian kitchen',mode:'Pairs',min:5,page:'129',
 who:'Pairs',make:'C, F or P for 8 foods + the job of each',steps:['Write C (carbohydrate), F (fat) or P (protein) – the MAIN nutrient.','Say what that nutrient is FOR.','Tap to check.'],
 model:'pasta → C → energy',
 body:qa([['pasta','C – energy'],['olive oil','F – energy, membranes, insulation'],['tuna','P – growth, new cells, enzymes, antibodies'],['bread','C'],['eggs','P (also fat)'],['butter','F'],['chickpeas','P (also carbohydrate)'],['rice','C']],{cols:2})+CH('Plan a Sicilian lunch with all six nutrients AND fibre. Justify one choice.','e.g. pasta con le sarde + salad + orange + water: pasta = carbohydrate, sardines = protein/fat/calcium, salad = fibre/vitamins, orange = vitamin C…'),
 icq:['One letter or many for each food? (the MAIN one)'],bk:'p.16 Visual organisers (sorting)',
 note:'SORT (5 min). Activity 7.1 p.131, Figs 7.3–7.5 p.129.'},
{stage:'CASE FILES · SB p.130',title:'Doctor\'s desk: what\'s missing?',mode:'Pairs',min:5,page:'130',
 who:'Pairs (agree on one diagnosis)',make:'nutrient + disease for 4 patients',steps:['Read Tables 7.1 and 7.2, SB p.130.','Agree: which vitamin or mineral is missing?','Name the disease.'],
 model:'bleeding gums, no fresh vegetables → vitamin C → scurvy',
 body:chips(['vitamin C','vitamin D','calcium','iron','scurvy','rickets','anaemia','weak bones and teeth'])+qa([['A child who never goes out in the sun: soft, bent leg bones.','vitamin D → rickets'],['A teenager always tired: not enough red blood cells.','iron → anaemia'],['An adult with weak bones and teeth, no dairy.','calcium (and vitamin D) → weak bones and teeth'],['A sailor long ago: bleeding gums, joint pain.','vitamin C → scurvy']],{stack:true})+CH('Why does lack of vitamin D cause rickets even if the diet has enough calcium?','Vitamin D is needed to absorb calcium from the gut; without it, bones cannot get enough calcium.'),
 icq:['Do you need one answer each or one per pair? (one per pair – agree)'],bk:'pp.16–17 Structuring speaking – pairs must agree',
 note:'CASE FILES (5 min).'},
{stage:'FROM PLATE TO TOILET · SB pp.132–133',title:'Five processes',mode:'Pairs',min:4,page:'132–133',
 who:'Pairs',make:'5 matches in order',steps:['Match each word to its meaning.','Put them in order: food in → food out.'],
 model:'ingestion → taking food and drink into the body',
 body:qa([['ingestion','taking food and drink into the body'],['digestion','the breakdown of food'],['absorption','nutrients move from the alimentary canal into the blood'],['assimilation','cells take up and use the nutrients'],['egestion','removing undigested food as faeces']],{stack:true})+CH('Egestion vs excretion – what is the difference?','Egestion removes undigested food that was never inside cells; excretion removes waste made BY cells (e.g. urea, CO₂).'),
 icq:['How many processes? (five)'],bk:'pp.12–13 vocabulary support · p.10 CCQ',
 note:'KEY WORDS (4 min). Order ingestion → digestion → absorption → assimilation → egestion.'},
{stage:'DIGESTIVE SYSTEM · SB pp.133–135',title:'Jobs in the digestive system',mode:'Pairs',min:7,page:'134–135',
 who:'Pairs',make:'organ + job',steps:['Read SB pp.134–135.','Use the diagram: say each organ and its job.','Name two parts food does NOT pass through.'],
 model:'oesophagus → takes food from the mouth to the stomach',
 fig:GUT,
 body:qa([['mouth','teeth grind food; saliva contains amylase'],['stomach','churns food; hydrochloric acid + protease'],['small intestine (duodenum + ileum)','digestion continues; the ileum absorbs nutrients'],['pancreas','makes pancreatic juice with enzymes'],['large intestine (colon + rectum)','absorbs water; rectum stores faeces'],['Food does NOT pass through…','liver and pancreas (and gall bladder)']],{stack:true}),
 icq:['Is the liver part of the alimentary canal? (no)'],bk:'p.16 Visual organisers · pp.12–13 reading support',
 note:'ORGANS (7 min). Order: mouth → oesophagus → stomach → duodenum → ileum → colon → rectum → anus (Fig 7.8 p.133, Q6 p.136).'},
{stage:'DIGESTION · SB pp.132, 136, 140',title:'Physical or chemical?',mode:'Pairs',min:4,page:'136',
 who:'Pairs',make:'P or C for 6 events',steps:['Physical = smaller PIECES, same molecules.','Chemical = enzymes make NEW, smaller molecules.','Write P or C. Tap.'],
 model:'Teeth grind bread → P',
 body:qa([['The stomach walls churn food.','P'],['Amylase breaks starch into maltose.','C'],['Bile breaks big fat drops into tiny droplets.','P – the molecules don\'t change'],['Protease breaks protein into amino acids.','C'],['Lipase breaks fat into fatty acids and glycerol.','C']],{stack:true})+CH('Explain how emulsification by bile helps lipase.','Smaller droplets → larger surface area → more fat exposed to lipase → faster chemical digestion.'),
 icq:['Does physical digestion make new molecules? (no)'],bk:'p.10 CCQs',
 note:'SORT (4 min).'},
{stage:'TEETH · SB pp.136–137',title:'Teeth: types and inside an incisor',mode:'Pairs',min:5,page:'137',
 who:'Pairs',make:'4 teeth + 4 parts',steps:['Name each tooth from its description.','Use the diagram: name the 4 parts of a tooth.','Explain tooth decay in 3 steps.'],
 model:'chisel-shaped, at the front, bites → incisor',
 fig:TOOTH,
 body:qa([['Pointed, either side of the incisors','canines'],['Broad, ridged, between canines and molars – grind','premolars'],['Large, broad, at the back – grind','molars'],['Tooth decay in 3 steps','bacteria feed on sugar → make acid → acid dissolves enamel']],{stack:true}),
 icq:['How many steps for tooth decay? (three)'],bk:'p.22 worked example · p.17 partner checks',
 note:'TEETH (5 min). Fig 7.10 p.136, Fig 7.11 p.137 (our diagram is a simplified schematic).'},
{stage:'ENZYMES · SB pp.136, 138',title:'Three enzymes, three jobs',mode:'Pairs',min:5,page:'136–138',
 who:'Pairs',make:'a completed table',steps:['Copy the table.','Complete it with Table 7.3 (p.136) and 7.4 (p.138).','Tap one row at a time.'],
 model:'starch → amylase → maltose (simple reducing sugar)',
 body:qa([['protein → ? → amino acids','protease · made in stomach + pancreas · works in stomach + duodenum'],['fat → lipase → ?','fatty acids + glycerol · lipase made by the pancreas, works in the duodenum'],['amylase: made where? (2)','salivary glands and pancreas'],['Best temperature for these enzymes?','about 37–38 °C (body temperature)']],{stack:true})+CH('Stomach protease works at pH 2; amylase works best near pH 7. What happens to amylase when food reaches the stomach? Explain.','Activity drops – the acid changes the shape of its active site (denatured) so it no longer fits starch.'),
 icq:['Which tables do you use? (7.3 and 7.4)'],bk:'p.16 Visual organisers (table)',
 note:'ENZYMES (5 min). Pepsin/trypsin/maltase are Extended names.'},
{stage:'ABSORPTION · SB pp.140, 142',title:'Where does it all go?',mode:'Pairs',min:4,page:'140',
 who:'Pairs',make:'3 answers',steps:['Read SB p.140 and the summary on p.142.','Answer the 3 questions.','Tap to check.'],
 model:'Where are most nutrients absorbed? → the ileum',
 body:qa([['Which part absorbs more water from what is left?','the colon'],['Villi and microvilli increase the ___ so absorption is ___.','surface area · faster'],['Why is bile alkaline?','to neutralise stomach acid → right pH for enzymes in the duodenum']],{stack:true})+CH('Suggest how a disease that flattens the villi would affect a person.','Smaller surface area → less absorption of nutrients → weight loss / deficiency symptoms (e.g. anaemia).'),
 icq:['Which pages? (140 and 142)'],bk:'pp.12–13 Reading support',
 note:'ABSORPTION (4 min). p.141 (villi) not photographed – use the book.'},
{stage:'EXAM PRACTICE · SB pp.143–144',title:'Exam-style: quick five',mode:'Alone',min:5,page:'143–144',
 who:'Alone',make:'A, B, C or D × 5',steps:['Open SB pp.143–144, questions 1–5.','4 minutes, alone.','Tap one at a time.'],
 model:'1 → write one letter',
 body:qa([['1 What causes scurvy?','B – lack of vitamin C'],['2 Where are protease enzymes secreted?','B – stomach and pancreas'],['3 From which part is most water absorbed into the blood?','C – small intestine'],['4 What is assimilation?','C – small molecules move into cells, where they are used'],['5 What is a function of bile?','D – increasing pH']],{stack:true}),
 icq:['Alone or pairs? (alone)'],bk:'pp.40–41 Checking answers',
 note:'EXAM (5 min).'},
{stage:'EXAM CHALLENGE · SB p.145',title:'The 6-mark question',mode:'Alone',min:8,page:'145',
 who:'Alone, then mark with a partner',make:'an answer to Q8c',steps:['Plan: WHICH enzyme? WHERE made? WHERE does it work? WHAT does it make?','Write your answer (6 minutes).','Swap and mark with the scheme.'],
 model:'Amylase is made in the salivary glands…',
 body:qa([['8a State two sources of carbohydrate. [1]','any two: bread, pasta, rice, potatoes'],['8b Outline the importance of carbohydrate. [2]','provides energy ✓ · main/staple energy source, released by respiration ✓'],['8c Describe how and where carbohydrates are chemically digested. [6]','amylase ✓ from salivary glands ✓ in the mouth ✓ starch → maltose ✓ amylase from the pancreas ✓ works in the duodenum ✓ (Extended: maltase → glucose on the small-intestine lining)']],{stack:true}),
 icq:['How many points for [6]? (six separate points)'],bk:'pp.40–41 – peer marking with a mark scheme',
 note:'EXAM (8 min). Mark scheme written from the chapter text – the book has none on these pages.'},
{stage:'EXIT · SB p.146',title:'Stop the press! 3 · 2 · 1',mode:'Alone',min:3,page:'146',
 who:'Alone',make:'an exit ticket',steps:['3 organs food passes through.','2 differences: physical vs chemical digestion.','1 enzyme + what it makes.'],
 model:'amylase → maltose',
 body:boxes([{h:'Homework',html:'<p>Activity 7.3, SB p.140: draw and annotate the digestive system (physical digestion in one colour, chemical in another).</p><p>Questions 12–15, SB p.140.</p>'}]),
 icq:['How many organs? (three)'],bk:'booklet pp.4–21 set – reflection (exact page not noted)',
 note:'EXIT (3 min). Self-check with the checklist p.146.'}
]});
