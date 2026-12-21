const {qa,cards,boxes,chips,video,strip,warn,img,news,match,steps}=LLS.H;
/* pyramid: rows top→bottom [label, width %, colour, text inside, reveal?] */
const pyr=(rows,o={})=>`<div style="display:grid;gap:4px;margin:6px 0">${rows.map(([lab,w,col,txt,rv])=>`<div style="display:grid;grid-template-columns:${o.lw||'9em'} 1fr;align-items:center;gap:10px"><b style="font-size:.85em">${lab}</b><div style="display:flex;justify-content:center"><div class="${rv?'r':''}" style="width:${w}%;min-width:5.5em;background:${col};color:#111;border-radius:8px;padding:6px 8px;text-align:center;font-weight:700;box-shadow:0 0 0 2px rgba(0,0,0,.25) inset">${txt}</div></div></div>`).join('')}</div>`;
/* 20 Dec 2026: re-pitched for 4G after Cole's 14 Dec feedback (too easy, repeated recall): application questions, ★ challenge cards, exam questions with marks, Extended content taught normally. */
const CH=(q,a)=>`<details class="chal" style="margin-top:10px;background:#fff6d1;border:2px dashed #d62828;border-radius:12px;padding:6px 12px"><summary style="cursor:pointer;font-weight:700">★ Challenge (tap if the class is ready)</summary><p>${q}</p><details style="margin-top:4px"><summary style="cursor:pointer">Show the answer</summary><p><b>${a}</b></p></details></details>`;
const G='#8fd48a',P='#b9a7f0',O='#ffb36b',Rd='#ff8a8a';
const H1=s=>`<span style="background:#ffd23f;color:#111;border-radius:8px;padding:0 6px;font-weight:700">${s}</span>`;
LLS.start({bio:{ch:18,classes:['1G','2G','4G']},code:'BIO 18',title:'Organisms and their environment',book:'Cambridge IGCSE Biology Coursebook · Chapter 18 · pp.370–391',slides:[

/* ================= HOUR 1 · ENERGY, FOOD WEBS, PYRAMIDS (pp.370–379) ================= */
{stage:'FRONT PAGE',title:'Where did the chameleon\'s energy come from?',mode:'Alone, then pairs',min:3,page:'370',
 inst:'Look at the chameleon on p.370. It gets energy from the insect. But where did that energy come from FIRST? Choose A, B or C, then tell a partner why.',
 body:qa([['A the soil'],['B the Sun'],['C the water']],{nonum:true})+`<div class="box k r" style="margin-top:12px"><h3>B – the Sun</h3><p>Sun → plant (photosynthesis) → insect eats the plant → chameleon eats the insect. Today we follow that energy.</p></div>`+'<h3 style="margin-top:14px">This chapter</h3>'+chips(['1 Food chains and food webs','2 Where energy goes','3 Pyramids of numbers and biomass','4 The carbon cycle','5 How populations grow']),
 note:`FRONT PAGE (3 min). Vote, then tap the answer.
CCQ: "Can the chameleon make its own food?" (no) "Who can?" (plants).
THIS PAGE = 2 LESSONS. Hour 1: slides 1–19 (pp.370–379). Hour 2: slides 20–36 (pp.379–391). Use ⏸ I stopped here – it saves the book page per class.
HOUR 1 TIMING: 1 · 2 · (3 optional) · 4–5 words · 6–8 energy + chains · 9–10 food webs · 11–12 energy losses · 13–16 pyramids · 17–18 energy pyramid + efficiency · 19 exam check.
QUESTION LEVEL (20 Dec, all IGCSE classes): each fact is asked once; later slides USE it. ★ Challenge cards = harder Extended / multi-step questions – open them if the class is ready, skip if not. 4G: Extended slides (17, 18, 27, 31) are taught normally, not optional.
Page 383 (yeast curve Fig 18.18) was not photographed – slide 29 works without it.`},

{stage:'GETTING STARTED',title:'Build the biggest food web!',mode:'Teams',min:5,page:'371',
 inst:'1 Team A writes a plant or animal on the board. 2 Team B adds something that EATS it or IS EATEN by it, with an arrow. 3 Keep going, taking turns. A team that can\'t add one in 10 seconds loses the point.',
 body:`<div class="exbox"><span class="exh">Example</span><span class="exl">grass → rabbit → fox &nbsp;·&nbsp; grass → sheep</span></div>`+boxes([{h:'The arrow rule',html:'<p class="big">The arrow points to the one that EATS.</p><p>It shows where the ENERGY goes.</p>'},{c:'y',h:'Ideas',html:'<p>Sicily: sea (plankton, fish, tuna, dolphins), countryside (grass, olive tree, rabbit, fox, hawk)…</p>'}])+`<div class="box k r" style="margin-top:12px"><h3>Check the board</h3><p>Every arrow from FOOD → EATER. Wrong way round = no point!</p></div>`,
 note:`TEAM GAME (5 min). Teacher draws the arrows students say. Give +1 for each correct link.
Watch the most common mistake: arrows drawn "eats" (fox → rabbit). Correct it now – it is in every exam.`},

{stage:'OPTIONAL · DETECTIVES',title:'Fossil food chain: what did it eat?',mode:'Pairs',min:4,page:'371',
 inst:'Scientists only have skeletons and teeth from 250 million years ago. Read the clues and decide: herbivore or carnivore?',
 body:qa([['Broad, flat teeth with ridges – good for grinding plants','Herbivore (Scutosaurus)'],['Pointed, sharp teeth – canines up to 15 cm long','Carnivore (Inostrancevia – the top predator)']],{stack:true})+strip('Today scientists can also WATCH what animals eat, look at their faeces or stomach contents. With fossils they only have bones and teeth – so we can\'t be sure.'),
 note:`OPTIONAL (4 min). Book Discussion questions 1–2 p.371. Skip if short of time.`},

{stage:'WORDS YOU\'LL MEET',title:'Ecology words: match them',mode:'Pairs',min:4,page:'372–373',
 inst:'These words are in the book on pp.372–373. Tap a word, then its meaning.',
 body:match([['ecology','the study of organisms in their environment'],['habitat','the place where an organism lives'],['population','one species, living in the same area at the same time'],['community','ALL the populations of ALL the species in an area'],['ecosystem','a community + its environment, interacting together'],['niche','the role of an organism – how it lives and what it does']]),
 note:`PRE-TEACH (4 min). Pairs match, then a student taps on the board.
Italian: habitat = habitat · popolazione · comunità · ecosistema · nicchia ecologica.
CCQ: "All the tadpoles in a pond – population or community?" (population – one species).`},

{stage:'THE POND',title:'Population, community, habitat or ecosystem?',mode:'Alone, then check',min:3,page:'372',
 inst:'Look at Fig 18.2 on p.372. Say the right word for each one.',
 body:qa([['All the tadpoles in the pond','population'],['The pond','habitat'],['All the plants and animals in the pond','community'],['The pond animals and plants + the water, stones and mud, all interacting','ecosystem'],['Tadpoles eat algae, breathe out CO₂ and excrete ammonia into the water','their niche']])+CH('A farmer drains the pond to make a field. Explain why the tadpole POPULATION disappears even though the frogs\' food (insects) is still in the area.','The habitat (water) is gone, so the tadpoles\' niche no longer exists – frogs need water to breed and tadpoles need water to live and feed on algae.'),
 note:`CHECK (3 min). Ask one student per line. Exam Q1 p.389 tests "community" – they will meet it again in the quiz.`},

{stage:'ENERGY FLOW',title:'How does energy get into a food chain?',mode:'Whole class',min:3,page:'373',
 inst:'Put the 4 steps in order. Say the number for each.',
 body:qa([['Animals eat plants – and get the energy in the food.','3'],['Plants capture some of the light energy (photosynthesis).','2'],['Energy comes from the Sun as light.','1'],['When a cell needs energy, respiration releases it from the food.','4']],{nonum:true})+`<div class="box k r" style="margin-top:12px"><h3>Remember</h3><p>The energy is stored as CHEMICAL energy in glucose, starch, fats and proteins (organic nutrients).</p></div>`,
 note:`TASK (3 min). Tap each box to show its number. Link to Ch6 photosynthesis and Ch11 respiration.
CCQ: "Do animals get energy directly from the Sun?" (no – from food).`},

{stage:'FOOD CHAINS',title:'Which way do the arrows go?',mode:'Thumbs',min:3,page:'373–374',
 inst:'Fig 18.3 p.373. Thumbs up = correct, thumbs down = wrong.',
 body:qa([['plants → grasshopper → flycatcher','👍 correct – arrows show the flow of energy'],['flycatcher → grasshopper → plants','👎 wrong – arrows go from food to eater'],['A student writes: sun → grass → rabbit. Is the Sun part of the food chain?','No – the Sun is the energy SOURCE, not an organism. A food chain starts with a producer (grass).']],{stack:true})+boxes([{h:'producer',html:'<p>makes its own organic nutrients, using energy from sunlight (photosynthesis)</p>'},{h:'consumer',html:'<p>gets its energy by feeding on other organisms</p>'}]),
 note:`TASK (3 min). Key words box p.374. Arrow meaning for the exam: "the direction of energy flow" (Q6a p.390).`},

{stage:'WHO\'S WHO?',title:'Name the job',mode:'Teams',min:4,page:'374',
 inst:'Read the clue. First team to say the right word wins the point.',
 body:cards([['An animal that eats plants','herbivore'],['An animal that eats other animals','carnivore'],['Feeds on dead bodies and waste (e.g. fungi, bacteria)','decomposer'],['The first consumer in a food chain','primary consumer'],['Eats a primary consumer','secondary consumer'],['Eats a secondary consumer','tertiary consumer']])+strip('A primary consumer = a herbivore. You can be both! You are a primary consumer when you eat vegetables and a secondary consumer when you eat meat (p.376).')+CH('In Fig 18.4 p.373, find an animal that is at TWO different trophic levels. Explain how.','e.g. the ocelot: a secondary consumer when it eats a squirrel (herbivore), a tertiary consumer when it eats a snake/bird that ate a herbivore. (Accept any animal that eats both a herbivore and a carnivore in the web.)'),
 note:`TEAM QUIZ (4 min). Tap the card after the point.
CCQ: "A fox eats a rabbit. Primary or secondary consumer?" (secondary – and a carnivore).`},

{stage:'FOOD WEB',title:'Into the rainforest',mode:'Pairs',min:5,page:'373',
 inst:'Open the book at p.373, Fig 18.4. A food web = many food chains joined together. Answer with a partner.',
 body:qa([['Name the producer.','the plant material (leaves, fruits and seeds)'],['Name 3 herbivores (primary consumers).','squirrel, iguana, grasshopper (or caterpillar)'],['What does the flycatcher eat?','grasshoppers and caterpillars'],['Write ONE food chain with 3 organisms.','e.g. plant → squirrel → ocelot'],['All the grasshoppers die. What happens to the flycatchers – and why?','They eat more caterpillars → fewer caterpillars; or there are fewer flycatchers (less food).']],{stack:true})+CH('Predict what happens to the PLANTS if all the grasshoppers die. Give two different effects with a reason for each. [4]','1 More plants – fewer herbivores eating them. 2 Flycatchers eat more caterpillars → fewer caterpillars → even more plants (or: other herbivores increase with more food, so the plants may not change much).'),
 note:`TASK (5 min). Last question = the exam skill "predict and explain" (Q6d p.390). Accept any answer with a reason.`},

{stage:'BOOK QUESTIONS',title:'Desert food chain',mode:'Alone',min:5,page:'375',
 inst:'Read Question 1 on p.375 (kangaroo rats). Write the answers to a–d in your notebook.',
 body:qa([['a Write the food chain.','creosote bush → kangaroo rat → kit fox → coyote'],['b Name the producer.','creosote bush'],['c Primary, secondary and tertiary consumer?','kangaroo rat · kit fox · coyote'],['d Herbivores? Carnivores?','herbivore: kangaroo rat · carnivores: kit fox, coyote']],{stack:true})+`<div class="box y" style="margin-top:12px"><h3>Optional 1e – make it a web</h3><p class="r">creosote → grasshopper, jackrabbit · jackrabbit → kit fox · grasshopper → tarantula (+ the chain above)</p></div>`,
 note:`BOOK TASK (5 min). 1e for fast finishers.`},

{stage:'WHERE DOES IT GO?',title:'Why doesn\'t the flycatcher get all the energy?',mode:'Pairs',min:4,page:'374',
 inst:'The grasshopper eats a plant. Only a little of the plant\'s energy reaches the flycatcher. Think of 3 reasons. Clues: 🔥 💩 🌱',
 body:qa([['🔥 Respiration','Energy released in respiration is lost as HEAT.'],['🌱 Not all eaten','The grasshopper doesn\'t eat the roots – that energy never moves on.'],['💩 Not all digested','Some food passes out in the FAECES – that energy is lost too.']],{stack:true})+strip('Energy flows: Sun (light) → food chain (chemical energy) → environment (heat). Energy does NOT go round in a cycle.')+CH('Mammals and birds lose MORE energy between levels than insects or fish. Suggest why.','Mammals and birds keep their body temperature constant, so they respire more and lose more energy as heat; insects and fish don\'t.'),
 note:`TASK (4 min). Book p.374 + Fig 18.5 p.375. Give clue emojis one at a time if they are stuck.`},

{stage:'THINK!',title:'Why are food chains so short?',mode:'Pairs',min:3,page:'375',
 inst:'Book Q3 p.375: food chains rarely have more than 5 links. Explain why. Then Q2: write a food chain that ends with YOU.',
 body:qa([['Q3 Why so few links?','Energy is lost at every step, so after 4–5 steps there is not enough energy left to support another population.'],['Q2 A chain with a human','e.g. grass → cow → human · wheat → human · plankton → anchovy → tuna → human']],{stack:true})+CH('About 10% of the energy passes from one level to the next. Producers capture 100 000 kJ. How much energy reaches the tertiary consumers? Explain why a 6th level is unlikely.','100 000 → 10 000 → 1 000 → 100 kJ (tertiary). Level 5 gets 10 kJ, level 6 only 1 kJ – too little to support a population.'),
 note:`TASK (3 min). Q2: ask students to label producer / primary / secondary consumer on their chain. Note: wheat → human = human is a PRIMARY consumer.`},

{stage:'PYRAMIDS',title:'Pyramid of numbers',mode:'Whole class',min:3,page:'375–376',
 inst:'In a field there are many plants, fewer grasshoppers and very few flycatchers. Draw it as blocks: which block is the biggest?',
 body:pyr([['3 secondary consumers',8,O,'flycatchers',1],['2 primary consumers',35,P,'grasshoppers',1],['1 producers',90,G,'plants',1]],{lw:'11em'})+`<div class="box k r" style="margin-top:12px"><h3>Trophic level</h3><p>Each step in the pyramid = a TROPHIC LEVEL (= feeding level). The width of the bar shows the NUMBER of organisms.</p></div>`,
 note:`PRESENTATION (3 min). Fig 18.7 p.376. Why this shape? Less energy at each level → fewer organisms.
Italian: livello trofico.`},

{stage:'PREDICT',title:'One tree, hundreds of caterpillars',mode:'Pairs',min:4,page:'376',
 inst:'1 tree → hundreds of caterpillars → a few birds. Predict: what shape is the pyramid of NUMBERS? Then: how can we fix it?',
 body:'<h3>Pyramid of numbers (Fig 18.8)</h3>'+pyr([['birds',25,O,'birds',1],['caterpillars',90,P,'caterpillars',1],['tree',3,G,'1 tree',1]],{lw:'7em'})+'<h3 style="margin-top:10px">Pyramid of biomass (Fig 18.9)</h3>'+pyr([['birds',4,O,'birds',1],['caterpillars',12,P,'caterpillars',1],['tree',90,G,'a tree',1]],{lw:'7em'})+`<div class="box k r"><h3>Biomass = mass of the organisms</h3><p>The tree is HUGE. Use mass instead of numbers → the pyramid is the right shape again. Biomass pyramids take the SIZE of each organism into account.</p></div>`+CH('Draw the pyramid of NUMBERS for: 1 oak tree → 5000 aphids → 200 ladybirds → 10 birds → 2000 fleas on the birds. What shape is it, and would a biomass pyramid fix it?','Narrow at the bottom (1 tree), wide (aphids), narrower (ladybirds, birds), then WIDE again at the top (fleas). Biomass pyramid: normal shape – the tree is huge and the fleas are tiny.'),
 note:`TASK (4 min). Reveal the inverted pyramid first – let them be surprised – then the biomass pyramid.
CCQ: "Why is a pyramid of biomass better?" (it takes size into account).`},

{stage:'ACTIVITY 18.2 · TASK 1',title:'Desert pyramid of numbers',mode:'Pairs',min:5,page:'377',
 inst:'For every 122 creosote bushes there are 21 kangaroo rats, 5 kit foxes and 1 coyote. Sketch the pyramid in your notebook (1 square = 1 organism). Then check.',
 body:pyr([['4 · coyote',1,Rd,'1',1],['3 · kit foxes',4,O,'5',1],['2 · kangaroo rats',17,P,'21',1],['1 · creosote bushes',100,G,'122',1]],{lw:'11em'})+strip('Peer check (p.377): bars drawn with a ruler? · stacked symmetrically? · correct length? · fully labelled?'),
 note:`TASK (5 min). Bars are to scale (122 = full width). Students do it on graph paper or squared notebook paper.`},

{stage:'ACTIVITY 18.2 · TASK 2',title:'Now use the mass',mode:'Pairs',min:6,page:'377',
 inst:'Biomass = number × mean mass. Work out each level. Calculators allowed.',
 body:qa([['creosote bush: 122 × 24 kg','2928 kg'],['kangaroo rat: 21 × 0.9 kg','18.9 kg'],['kit fox: 5 × 2.5 kg','12.5 kg'],['coyote: 1 × 15 kg','15 kg']],{cols:2})+`<div class="r" style="margin-top:10px"><p><b>To scale, the plants are 150 times bigger than the rats – so here we zoom in on the animals only:</b></p>${pyr([['coyote',79,Rd,'15 kg'],['kit foxes',66,O,'12.5 kg'],['kangaroo rats',100,P,'18.9 kg']],{lw:'8em'})}</div>`+`<div class="box y r"><h3>Surprise! The coyote bar (15 kg) is bigger than the kit fox bar (12.5 kg). Why?</h3><p>Only one, big coyote was counted, and in real life coyotes also eat other animals – a single food chain doesn't show all their food (Book Q4 p.377).</p></div>`,
 note:`CALCULATION (6 min). Creosote = 2928 kg, about 150× the rats: almost all the biomass is in the plants. The zoomed pyramid shows only the animals.
Q4 p.377: kangaroo rats eat seeds of MANY plants, not only creosote – a single chain gives a misleading pyramid.`},

{stage:'EXTENDED',title:'The best pyramid: energy',mode:'Whole class',min:4,page:'378',
 inst:'Fig 18.11 p.378 shows energy in kJ per m² per year. Why is a pyramid of energy the best – but rarely drawn?',
 body:pyr([['4',0.1,Rd,'88'],['3',2,O,'1602'],['2',16,P,'14 091'],['1',100,G,'87 069 kJ m⁻² year⁻¹']],{lw:'3em'})+qa([['Why is it the best?','It shows exactly how much energy passes through each level – 1 g of one species may have more energy than 1 g of another.'],['Why is it rarely drawn?','Very difficult: find every link, collect samples, kill, dry and BURN them to measure the energy.'],['Calculate the % of energy that passes from level 1 to level 2. Show your working. [2]','14 091 ÷ 87 069 × 100 = 16.2% (1 mark working, 1 mark answer)']],{stack:true})+CH('Calculate the efficiency from level 2 to 3 and from 3 to 4. What pattern do you see, and why?','1602 ÷ 14 091 = 11.4% · 88 ÷ 1602 = 5.5%. Efficiency gets lower higher up – animals at higher levels move more (hunting) and respire more, losing more energy as heat.'),
 note:`EXTENDED (5 min) – teach normally with 4G (20 Dec rule). Calculators out. Efficiency = energy in the level above ÷ energy in the level below × 100.`},

{stage:'EFFICIENCY DEBATE',title:'Soya for cows – or soya for us?',mode:'Teams',min:5,page:'378–379',
 inst:'Q6 p.379: a desert dairy farm feeds its cows on soya beans. Team A: it\'s a good idea. Team B: it\'s a waste of energy. 1 minute to prepare, then 3 reasons each.',
 body:boxes([{h:'Useful facts (p.378)',html:'<p>We can\'t digest cellulose in grass – cows can.</p><p>Soya beans give a lot of protein, cheaply.</p><p>Energy is lost at every step of a food chain.</p>'},{c:'y',h:'Model answer',html:'<p class="r">Soya → cow → human has one more step than soya → human. At each step energy is lost (respiration heat, faeces, parts not eaten). So humans get much more energy by eating the soya themselves.</p>'}]),
 note:`DEBATE (5 min) – Extended point (efficiency). With 4G, insist on the word "energy loss at each trophic level" in the model answer.`},

{stage:'QUICK QUIZ',title:'Exam check: 3 MCQs + 1 written',mode:'Teams',min:4,page:'389',
 inst:'Exam-style questions 1, 2 and 4 on p.389. Read them in the book. Teams show A, B, C or D with fingers.',
 body:qa([['Q1 What is a community?','B – all the populations of different species living in the same area at the same time'],['Q2 It kills and eats animals that eat grass.','B – carnivore, secondary consumer'],['Q4 Why are animals at level 5 rarer than at level 4?','A – energy is lost each time it is transferred'],['Written [3]: Explain why a pyramid of numbers can be a misleading picture of a food chain.','Shows numbers only, not size/mass (1) · one large producer (e.g. a tree) can feed many consumers (1) → the pyramid can be inverted / wrong shape; a pyramid of biomass or energy is more accurate (1)']],{stack:true})+strip('END OF HOUR 1 – tap ⏸ I stopped here. Homework: Activity 18.2 peer check or Q5 p.379 (sketch a pyramid of energy for the tree food chain).'),
 note:`QUIZ (4 min). If the hour ends earlier, save where you stopped.`},

/* ================= HOUR 2 · CYCLES AND POPULATIONS (pp.379–391) ================= */
{stage:'HOUR 2 · REVISION',page:'373–379 (review)',title:'Remember last time?',mode:'Teams',min:4,
 inst:'Use what you learnt last lesson – no books! Work it out in teams; first correct answer with a reason wins the point.',
 body:qa([['A rabbit eats 500 kJ of grass. 300 kJ leaves in faeces and 150 kJ is used in respiration. How much is left to pass to a fox?','50 kJ (500 − 300 − 150)'],['Where did the 150 kJ go?','lost to the environment as heat'],['In a sea, 1 kg of tuna needs about 10 kg of small fish. Why?','energy is lost at each trophic level, so a lot of prey biomass supports a little predator biomass'],['Is it more energy-efficient for humans to eat anchovies or tuna? Why?','anchovies – one level lower, so less energy has been lost']]),
 note:`RETRIEVAL (4 min). Start of hour 2.
HOUR 2 TIMING: 20 · 21 decomposers · 22–25 carbon cycle · 26 exam gap-fill · (27 nitrogen, Extended) · 28–32 populations · 33–35 exam practice · 36 exit.`},

{stage:'DECOMPOSERS',title:'What happens to a dead leaf?',mode:'Pairs',min:3,page:'379',
 inst:'A leaf falls in October. By spring it has gone. Where did it go? Choose A, B or C.',
 body:qa([['A It turned into soil by itself.'],['B Decomposers (fungi and bacteria) fed on it and released its substances.'],['C The wind blew it away.']],{nonum:true})+`<div class="box k r" style="margin-top:12px"><h3>B – decomposers</h3><p>They feed on dead bodies and waste, and RELEASE substances that other organisms can use again – for example CARBON and NITROGEN. Without them, nothing would be recycled.</p></div>`,
 note:`TASK (3 min). Link: energy flows ONE way, but CARBON and NITROGEN go round in CYCLES. That is the big idea of 18.2.`},

{stage:'THE CARBON CYCLE',title:'Match the process',mode:'Pairs',min:5,page:'379–380',
 inst:'Open p.379, Fig 18.13. Tap a process, then what it does to carbon.',
 body:match([['photosynthesis','takes CO₂ out of the air into plants'],['respiration','puts CO₂ back into the air (plants, animals, decomposers)'],['eating (feeding)','moves carbon from plants into animals'],['death and decay','moves carbon into decomposers in the soil'],['fossilisation','dead remains → coal, oil, gas (millions of years)'],['combustion','burning fuels puts CO₂ back into the air']])+strip('About 0.04% of the air is carbon dioxide (p.380).'),
 note:`TASK (5 min). Then ask: "Which ONE process removes CO₂ from the air?" (photosynthesis) "Which put it back?" (respiration, combustion) = Q7 p.380.`},

{stage:'FOSSIL FUELS',title:'How is coal made?',mode:'Pairs',min:4,page:'380',
 inst:'Put the story in order. Say the number for each.',
 body:qa([['Over millions of years, heat and pressure change them into coal, oil or natural gas.','4'],['Plants and animals die in a place with little oxygen (seabed, waterlogged ground).','1'],['People burn the fuel (combustion) – the carbon joins with oxygen → CO₂ in the air.','5'],['Decomposers can\'t respire there, so the bodies don\'t decay.','2'],['The remains are buried in sediments.','3']],{nonum:true})+strip('"Fossil" fuel: made from organisms that lived millions of years ago – not because it contains fossils.'),
 note:`TASK (4 min). This is exam Q7b p.390 [4 marks] – they will use it on slide 26.`},

{stage:'ACTIVITY 18.3',title:'Be a carbon atom!',mode:'Whole class',min:6,page:'380',
 inst:'1 Five corners of the room = AIR (CO₂) · PLANTS · ANIMALS · DECOMPOSERS · FOSSIL FUELS. 2 Everyone is a carbon atom – stand in a corner. 3 The teacher calls a process. Some atoms move along that arrow. 4 Say where you are now!',
 body:`<div class="exbox"><span class="exh">Example</span><span class="exl">"COMBUSTION!" → 2 atoms in FOSSIL FUELS walk to AIR.</span></div>`+cards([['PHOTOSYNTHESIS','air → plants'],['EATING','plants → animals'],['RESPIRATION','plants / animals / decomposers → air'],['DEATH','plants / animals → decomposers'],['FOSSILISATION','decomposers (no oxygen) → fossil fuels'],['COMBUSTION','fossil fuels → air']])+`<div class="box y" style="margin-top:10px"><h3>Reflect (p.380)</h3><p>Did the model help? What does it NOT show? (e.g. fossilisation takes millions of years; carbon is in molecules, not walking about!)</p></div>`,
 note:`ACTIVITY (6 min). Teacher calls processes at random; only SOME atoms move each time. Tap each card to check the move.
Small class: use the five corners and only 6–8 atoms.`},

{stage:'BOOK QUESTIONS',title:'From a lion to a grass plant',mode:'Alone',min:4,page:'380',
 inst:'Q7 and Q8 p.380. Write the answers in your notebook.',
 body:qa([['7a Processes that REMOVE CO₂ from the air','photosynthesis'],['7b Processes that ADD CO₂ to the air','respiration (plants, animals, decomposers) and combustion'],['8 How can a carbon atom in a lion become part of a grass plant?','The lion respires → CO₂ into the air → the grass takes in CO₂ for photosynthesis → glucose. (Or: the lion dies → decomposers respire → CO₂ → photosynthesis.)']],{stack:true}),
 note:`BOOK TASK (4 min). Q8: accept either route if each step is named.`},

{stage:'EXAM PRACTICE',title:'Carbon cycle gap-fill',mode:'Pairs',min:5,page:'390',
 inst:'Exam Q7a p.390. Choose words from the box. Not all words are used.',
 body:chips(['0.04%','0.4%','decomposers','glycogen','herbivores','photosynthesis','respiration','root hairs','starch','stomata'])+qa([['Approximately ___ of the air is carbon dioxide.','0.04%'],['It diffuses into plants through their ___','stomata'],['…and is used to make glucose in ___','photosynthesis'],['Carbon atoms become part of molecules such as ___ in animals\' bodies.','glycogen'],['When the animals die, they are broken down by ___','decomposers'],['Plants, animals and decomposers return CO₂ to the air through ___','respiration']]),
 note:`EXAM (5 min) [6 marks]. Trap: starch is in PLANTS; animals store glycogen.
7b [4 marks] = slide 23 story: no decay (little oxygen) → buried → heat + pressure, millions of years → coal/oil/gas → burnt (combustion) → CO₂.`},

{stage:'EXTENDED',title:'The nitrogen cycle',mode:'Whole class',min:6,page:'381–382',
 inst:'Air is 78% nitrogen gas (N₂), but plants and animals can\'t use it – it\'s too unreactive. Fig 18.15 p.381: tap a process, then what it does.',
 body:match([['nitrogen fixation','N₂ → ammonia or nitrate (bacteria in root nodules, lightning)'],['feeding','proteins in plants → proteins in animals'],['decomposition','dead bodies and waste → ammonia'],['nitrification','ammonium ions → nitrate ions (nitrifying bacteria)'],['denitrification','nitrate → N₂ back to the air (denitrifying bacteria)']])+qa([['Q9a p.382 Why is nitrogen fixation important?','It turns unreactive N₂ into ammonium/nitrate that plants can use to make amino acids and proteins.'],['Q9b p.382 Why is nitrification important?','It turns ammonium ions (from decomposition and excretion) into nitrates that plants can absorb and use again.']],{stack:true})+strip('Why do living things need nitrogen? To make PROTEINS (and DNA). Artificial fertilisers: N₂ + H₂ → ammonia in a factory.')+CH('A field floods and the soil becomes waterlogged (no oxygen). Farmers find the crops grow badly afterwards. Use the nitrogen cycle to explain why.','Without oxygen, denitrifying bacteria thrive and turn nitrate back into N₂ gas, while nitrifying bacteria (need oxygen) stop working → less nitrate in the soil → plants make less protein → poor growth.'),
 note:`EXTENDED (6 min) – taught normally with 4G; skip only with Core-only groups. p.382: nitrogen-fixing bacteria live in the soil and in root nodules of peas, beans and clover. Q10 p.382 (4 microbe steps): fixation, decomposition, nitrification, denitrification. Exam Q5 p.389 = C nitrification. Q9b p.391 uses this.`},

{stage:'18.3 POPULATIONS',title:'Why isn\'t the world full of greenfly?',mode:'Pairs',min:3,page:'382',
 inst:'If ALL the babies of ONE female greenfly survived and reproduced, in one year she could have 600 000 000 000 descendants (p.382). Why doesn\'t this happen? Think of 3 reasons.',
 body:`<p class="big" style="text-align:center">1 greenfly → <span style="color:#D62828">600 000 000 000</span> in a year?</p>`+qa([['Reason 1','not enough FOOD for all of them'],['Reason 2','PREDATORS eat them (e.g. ladybirds)'],['Reason 3','DISEASE kills some']],{stack:true})+strip('Most populations go up and down (fluctuate) but stay about the same size over many years.'),
 note:`HOOK (3 min). Pairs think, then tap the 3 reasons. These are the three factors on the hares-and-lynx slide – link forward.`},
{stage:'POPULATIONS',title:'The S-shaped curve',mode:'Pairs',min:6,page:'384',
 inst:'A few organisms arrive in a new place. Their population grows like this. Match each part of the curve (A–D) to its name.',
 body:`<svg viewBox="0 0 520 230" style="width:100%;max-width:420px;background:#fff;border-radius:14px;display:block;margin:0 auto 10px" role="img" aria-label="S-shaped population growth curve with four parts A to D"><line x1="40" y1="200" x2="500" y2="200" stroke="#111" stroke-width="2"/><line x1="40" y1="200" x2="40" y2="15" stroke="#111" stroke-width="2"/><text x="270" y="224" font-size="14" text-anchor="middle">time</text><text x="16" y="110" font-size="14" transform="rotate(-90 16 110)" text-anchor="middle">population size</text><path d="M40 195 C90 194 110 190 140 175 C190 140 200 70 250 50 C290 38 340 36 390 38 C430 42 460 80 495 120" fill="none" stroke="#2D7A46" stroke-width="5"/><g font-size="22" font-weight="700" fill="#D62828"><text x="80" y="180">A</text><text x="188" y="120">B</text><text x="320" y="28">C</text><text x="470" y="80">D</text></g></svg>`+qa([['A slow start – few organisms to reproduce','lag phase'],['B grows very fast – reproducing at the maximum rate','log (exponential) phase'],['C levels off – birth rate = death rate','stationary phase'],['D falls – death rate is higher than birth rate','death phase']],{nonum:true})+strip('This S-shaped curve is a SIGMOID growth curve ("sigma" = Greek letter s).')+CH('Yeast is grown in a flask of sugar solution. Suggest TWO reasons for the death phase and say what you would change to delay it.','Sugar (food) runs out · ethanol (toxic waste) builds up. Delay it: add more sugar / remove the ethanol / use a bigger volume.'),
 note:`PRESENTATION + TASK (6 min). p.383 (yeast in a flask, Fig 18.18) was not photographed – this slide uses p.384 + the summary on p.387. Curve drawn by us, not the book figure.
Why does it level off? Not enough food, competition, toxins (yeast make ethanol). Why D? Food runs out / poisoned by waste.`},

{stage:'WHAT CONTROLS IT?',title:'Hares and lynx',mode:'Pairs',min:5,page:'384–385',
 inst:'Fig 18.19 p.385: hares (prey) and lynx (predator) in Canada, 1845–1935. 1 What happens to the lynx soon after the hares go up? 2 Why?',
 body:qa([['When the hares increase, the lynx…','…increase soon after.'],['Why?','More hares = more food for lynx → more lynx survive and breed.'],['Then the hares fall. Why?','More lynx eat more hares (predation) – and the hares may run out of food.']],{stack:true})+`<div class="box k r" style="margin-top:12px"><h3>3 things that change the rate of population growth</h3><p>FOOD SUPPLY · PREDATION · DISEASE (p.387)</p></div>`+CH('Exam style [3]: The lynx peaks always come a year or two AFTER the hare peaks. Explain why.','Lynx need time to breed (1) · more food (hares) means more lynx young survive (1) · so the lynx population rises only after the hare population has risen (1)'),
 note:`TASK (5 min). Data = fur skins sold to the Hudson Bay Company – a good guess of population size.
Book Q14 p.386 (three factors) = the box. Q15 (two y-axis scales): hares in thousands up to ~160, lynx up to ~20 thousand – far fewer predators than prey (energy, like the pyramids!).
EXTENDED: limiting factor = the factor in short supply that stops faster growth (key words p.384).`},

{stage:'EXTENDED',title:'Age pyramids: growing or stable?',mode:'Pairs',min:4,page:'385',
 inst:'Fig 18.20 p.385. Which population will GROW? How do you know?',
 body:boxes([{h:'a – bottom-heavy',html:'<p>Many young, few old.</p><p class="r">INCREASING – birth rate is higher than death rate.</p>'},{h:'b – even spread',html:'<p>Young groups only a little bigger than old ones.</p><p class="r">STABLE – birth rate ≈ death rate (e.g. France).</p>'}])+strip('Age pyramid = a diagram showing the numbers of individuals of different ages in a population.'),
 note:`EXTENDED (4 min) – taught normally with 4G. Ask: "What would Italy's look like?" (top-heavy – more old than young – shrinking). Discuss, no figures needed.`},

{stage:'THE HUMAN POPULATION',title:'Why so many of us now?',mode:'Teams',min:5,page:'386',
 inst:'Fig 18.21 p.386: 7.9 billion people in 2020. The big growth started about 300 years ago. Choose the TWO main reasons the book gives.',
 body:qa([['A more disease, famine and war'],['B less disease (clean water, sewage, hygiene, vaccines, antibiotics)'],['C more food (more farmland, better farming)'],['D people live in bigger houses']],{nonum:true})+`<div class="box k r" style="margin-top:12px"><h3>B and C</h3><p>Main reason: the reduction of DISEASE. Second: an increase in FOOD SUPPLY. Disease, famine and war used to keep human numbers in check.</p></div>`,
 note:`TASK (5 min). Teams vote. Link back: food supply, predation, disease – humans have reduced two of them.
Book Q13 p.386: population = one species; community = all the species in an area.`},

{stage:'EXAM PRACTICE',title:'Two more multiple choice',mode:'Teams',min:3,page:'389',
 inst:'Exam-style questions 3 and 5, p.389. Fingers up: A, B, C or D.',
 body:qa([['Q3 How is carbon returned to the air?','D – respiration and combustion'],['Q5 (Extended) Which term: ammonium ions → nitrate ions?','C – nitrification']],{stack:true}),
 note:`QUIZ (3 min). Q3 trap: photosynthesis REMOVES carbon dioxide.`},

{stage:'EXAM PRACTICE',title:'Food web: grass to kestrel',mode:'Alone, then pairs',min:7,page:'390',
 inst:'Exam Q6 p.390 [8 marks]. Look at the food web in the book. Write your answers, then compare with a partner.',
 body:qa([['a Explain what the arrows represent. [1]','the direction of energy flow (from the food to the organism that eats it)'],['b Name ONE producer. [1]','grass or ladysmock'],['c A food chain with FOUR organisms. [2]','ladysmock → caterpillar → robin → kestrel'],['d Predict 2 ways fewer voles could affect the rabbits. [4]','1 Foxes eat MORE rabbits (fewer voles to eat) → fewer rabbits. 2 Less competition for grass → more food for rabbits → more rabbits.']],{stack:true}),
 note:`EXAM (7 min). d = "predict and explain": each way needs the effect AND the reason (2 marks each).
Check c against the book diagram before class – I could not read every arrow in the photo, so only the clearest chain is given.`},

{stage:'OPTIONAL · EXAM PRACTICE',title:'A pyramid under the sea',mode:'Alone',min:8,page:'391',
 inst:'Exam Q8 p.391 [10 marks]. Use the table to answer a, b and c.',
 body:pyr([['carnivores',1,Rd,'4 (grouper 3 + barracuda 1)',1],['herbivores',63,P,'7009 (sea fans 7000, parrot fish 5, surgeon fish 4)',1],['producers',100,G,'11 200 (phytoplankton 10 000 + algae 700 + seaweed 500)',1]],{lw:'7em'})+qa([['b Is it a true picture of the ENERGY at each level? [2]','No – it shows numbers, not size. 10 000 tiny phytoplankton have much less mass/energy than the numbers suggest; one fish is much bigger than one plankton.'],['c Why are there fewer carnivores than herbivores? [4]','Energy is lost at each level – heat from respiration, parts not eaten, faeces – so less energy reaches the carnivores; it can only support a few of them.']],{stack:true}),
 note:`OPTIONAL (8 min) – or homework. a [4]: three bars labelled producers / herbivores / carnivores with the numbers.`},

{stage:'EXIT TICKET',title:'3 · 2 · 1 before you go',mode:'Alone',min:3,page:'387',
 inst:'Write on a piece of paper and give it to the teacher at the door.',
 body:boxes([{h:'3',html:'<p>processes in the carbon cycle</p>'},{h:'2',html:'<p>reasons energy is lost in a food chain</p>'},{h:'1',html:'<p>phase of the S-shaped curve – and what happens in it</p>'}])+`<div class="box y" style="margin-top:12px"><h3>Homework</h3><p>Read the Summary p.387. Do exam Q9a and Q9c p.391 (Q9b only for Extended).</p><p class="r">Q9a: carbon, hydrogen, oxygen · Q9c i: S-curve – lag, log, stationary · ii: nitrate ions were the limiting factor – in short supply, they stopped the population growing faster.</p></div>`,
 note:`EXIT (3 min). Answers to the homework are on this slide (tap) – show them in the next lesson.
Project p.388 (illustrate a food web with software) = optional extra for keen students.`},

{stage:'🎮 GAMES · FOOD WEB',title:'Santa\'s Arctic food web',mode:'Teams',min:8,page:'373–375',scene:'sunset',
 inst:'Teams! Use what you know about food chains and energy. First team with the right answer AND a reason wins the point.',
 body:`<div class="box y" style="margin-bottom:10px"><h3>🦌 The Arctic in December</h3><p class="big">lichen → reindeer → wolf &nbsp;·&nbsp; lichen → lemming → snowy owl &nbsp;·&nbsp; lemming → Arctic fox</p></div>`+qa([['Name the producer – and where it gets its energy in the dark Arctic winter.','lichen; it photosynthesises in the light months and stores energy – in mid-winter there is almost no light, so very little new energy enters the food web'],['Santa takes 9 reindeer away for Christmas Eve. What happens to the wolves and to the lichen? Explain.','wolves: less food, so the population may fall (or they eat more lemmings/compete with foxes) · lichen: fewer reindeer eating it, so it increases'],['Suppose each reindeer eats 4 kg of lichen a day. How much lichen does Santa\'s team of 9 eat in a 31-day December?','9 × 4 × 31 = 1116 kg (about 1.1 tonnes)'],['Why are there far fewer wolves than reindeer in the Arctic?','energy is lost at each trophic level (respiration/heat, parts not eaten, faeces), so the top level can only support a few animals']],{stack:true})+CH('Rudolph eats 4 kg of lichen a day but only about 10% of that energy becomes reindeer. A wolf eats Rudolph. What percentage of the lichen\'s energy reaches the wolf?','about 1% (10% of 10%)'),
 note:`CHRISTMAS BONUS (8 min) – use at the end of hour 1 or any time. Application questions only (no repeated recall). The 4 kg/day figure is a "suppose" for the calculation, not a fact to learn. Award a point only with a reason.`},

{stage:'🎮 GAMES · VIDEO',title:'How wolves change rivers',mode:'Whole class · video 4½ min',min:8,page:'373–375, 384–385',scene:'sunset',
 inst:'1 BEFORE: wolves eat deer. Predict – what happens to the trees if wolves come back? 2 WATCH: write 3 animals or plants that increased. 3 AFTER: answer the questions in teams.',
 body:video('ysa5OBhXz-Q',{label:'How Wolves Change Rivers · Yellowstone National Park (4½ min) · turn on subtitles (CC) if needed'})+qa([['Write the food chain shown at the start of the video.','trees/grass → deer (elk) → wolf'],['Why did the trees and bushes grow back? Give TWO reasons.','wolves killed some deer (fewer herbivores) AND the deer avoided open valleys where they could be caught, so plants there weren\'t eaten'],['Name 3 animals that increased after the trees grew back.','e.g. birds, beavers, bears, rabbits/mice, hawks, foxes (any 3 from the video)'],['How did the wolves change the rivers? [2]','trees/plants grew on the banks → roots stabilised the banks, less erosion → rivers changed course/narrowed, pools formed']],{stack:true})+CH('Scientists call this a "trophic cascade". Use the video to explain what that means in your own words.','a change at the top of a food chain (predator) causes changes all the way down the trophic levels – and even to the habitat'),
 note:`VIDEO BONUS (8 min). Real example of a food web and of population control by predators (pp.384–385: hares and lynx). Prediction first – take 2–3 guesses before playing. Language is fast and poetic: subtitles help. Checked by Cole 21 Dec: plays.`},

{stage:'🎮 GAMES · CHRISTMAS DINNER',title:'Christmas dinner: turkey or nut roast?',mode:'Pairs, then class vote',min:7,page:'378–379',scene:'sunset',
 inst:'1 Pairs: look at the two dinners. 2 Answer the questions (3 minutes). 3 Class vote: which dinner is better for feeding more people – and why?',
 body:boxes([{h:'🦃 Dinner A',html:'<p>wheat and maize → turkey → you</p>'},{h:'🥜 Dinner B',html:'<p>nuts, lentils and vegetables → you</p>'}])+qa([['At which trophic level are you in Dinner A? In Dinner B?','A: secondary consumer (3rd trophic level) · B: primary consumer (2nd trophic level)'],['The turkey was fed 1000 kJ of grain. About how much of that energy is in the turkey? Where did the rest go?','about 100 kJ (≈10%); the rest was lost – respiration (heat, the turkey keeping warm and moving), faeces, parts not used'],['Which dinner is more energy-efficient? Explain using the idea of trophic levels. [3]','B – one fewer trophic level, so less energy is lost between the Sun and you; the same field of crops can feed more people']],{stack:true})+CH('Give one reason a farmer might still choose to grow turkeys rather than crops for people.','e.g. the land is not suitable for crops (hills, poor soil) but animals can graze it; animals eat food humans can\'t (grass, waste); demand/price'),
 note:`CHRISTMAS BONUS (7 min) – links to the efficiency debate (slide 18). Keep it light: no judging anyone's Christmas dinner, the point is energy flow.`},

{stage:'🎮 GAMES · TRUE OR FALSE',title:'Christmas tree quiz: true or false?',mode:'Teams · quick-fire',min:6,page:'379–380',scene:'sunset',
 inst:'Quick-fire! Teams shout TRUE or FALSE, then give one reason. Teacher taps to check.',
 body:qa([['The carbon in a Christmas tree mostly came from the soil.','FALSE – it came from carbon dioxide in the air, fixed by photosynthesis'],['When the tree is burnt in January, its carbon goes back into the air as carbon dioxide.','TRUE – combustion releases CO₂'],['If the tree is left to rot, the carbon stays in the wood for ever.','FALSE – decomposers (fungi, bacteria) respire and release it as CO₂'],['A real tree that is replanted in a pot can keep removing CO₂ from the air.','TRUE – it keeps photosynthesising'],['Reindeer are producers because they eat plants.','FALSE – they are primary consumers (herbivores); producers make their own food'],['In a pyramid of numbers for "1 Christmas tree → 500 caterpillars → 10 birds", the bottom bar is the narrowest.','TRUE – one large producer supports many herbivores, so the tree bar is narrower than the caterpillar bar (like p.376)']],{stack:true}),
 note:`CHRISTMAS BONUS (6 min) – the carbon-cycle items fit hour 2 (pp.379–380); if 4G hasn't done the carbon cycle yet, use them as a prediction game and come back to them after Christmas. Buon Natale!`},
{stage:'🎮 GAMES · TABOO',title:'Biology Taboo!',mode:'Teams · 1 minute each',min:15,page:'whole course',scene:'sunset',
 inst:'1 One player per team comes to the front and taps “Next card”. 2 Explain the word to your team in 1 minute – but you can\'t say the word or the 3 banned words! 3 Each word guessed = 1 point. Said a banned word? Skip! 4 Next team.',
 body:LLS.H.deck(),deck:[['photosynthesis','light · plants · glucose'],['mitochondria','energy · respiration · cell'],['enzyme','protein · speed up · reaction'],['osmosis','water · membrane · diffusion'],['DNA','genes · double helix · chromosome'],['predator','hunt · eat · prey'],['decomposer','dead · fungi · bacteria'],['food chain','eat · arrow · producer'],['carnivore','meat · animal · eat'],['herbivore','plants · grass · eat'],['stomata','leaf · holes · gas'],['heart','blood · pump · beat'],['lungs','breathe · air · oxygen'],['vaccine','injection · disease · immune'],['antibiotic','bacteria · medicine · kill'],['evolution','Darwin · change · species'],['fossil','rock · old · dead'],['carbon dioxide','gas · CO2 · breathe out'],['chlorophyll','green · leaf · light'],['nucleus','cell · centre · DNA'],['population','group · species · number'],['habitat','home · live · place'],['reindeer','Santa · Christmas · antlers'],['ecosystem','community · environment · living'],['insulin','sugar · blood · pancreas'],['virus','cold · infection · bacteria'],['skeleton','bones · body · skull'],['saliva','mouth · spit · digestion']],
 note:`CHRISTMAS BONUS GAME (15 min). Classic Taboo with biology words from the whole course (not only Ch18). Rules: 1 minute per player (use the timer: ⏱ Set → 1 min), the team shouts guesses, other teams watch for banned words. Hide/show = cover the card while players change. Shuffle = new order. Points with the team buttons.`}
]});
