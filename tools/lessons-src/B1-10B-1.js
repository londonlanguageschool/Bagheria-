const {qa,cards,boxes,chips,video,strip,warn,deck,audio,img,news,match,steps}=LLS.H;
const R=s=>`<span class="red">${s}</span>`, U=s=>`<span class="u">${s}</span>`, G=s=>`<span class="gap r">${s}</span>`;
const A=t=>audio('B1-10B-1',t);
/* B1 (green) 10B part 1 – And the murderer is… SB pp.100–101, Grammar Bank 10B p.151, Communication A p.110 / B p.114.
   Built 16 Dec 2026 from the 5 Oct teacher deck (TG answers in its notes). Audio 10.10–10.13 on the page (Cole's Drive); 10.6–10.9 = class audio. */
const FALL=`<svg viewBox="0 0 420 120" role="img" aria-label="Falling intonation on a question tag"><rect width="420" height="120" fill="#fff"/><text x="10" y="40" font-family="Comic Neue,Comic Sans MS" font-size="22">Your surname's Jones,</text><text x="250" y="40" font-family="Comic Neue,Comic Sans MS" font-size="22" font-weight="700" fill="#d62828">isn't it?</text><path d="M255 60 Q 300 58 340 95" fill="none" stroke="#d62828" stroke-width="5"/><polygon points="340,95 326,90 337,80" fill="#d62828"/><text x="10" y="100" font-family="Comic Neue,Comic Sans MS" font-size="16" fill="#555">↘ voice goes DOWN = I think I know – I'm checking</text></svg>`;
const TL=`<svg viewBox="0 0 420 130" role="img" aria-label="Timeline of the murders, August to November 1888"><rect width="420" height="130" fill="#fff"/><line x1="20" y1="70" x2="400" y2="70" stroke="#222" stroke-width="3"/>${['AUG','SEP','OCT','NOV'].map((m,i)=>`<text x="${40+i*110}" y="100" font-family="Comic Neue,Comic Sans MS" font-size="16" font-weight="700">${m}</text><line x1="${50+i*110}" x2="${50+i*110}" y1="62" y2="78" stroke="#222" stroke-width="2"/>`).join('')}<text x="20" y="30" font-family="Comic Neue,Comic Sans MS" font-size="17">Whitechapel, east London · 1888</text><text x="140" y="55" font-family="Comic Neue,Comic Sans MS" font-size="15" fill="#d62828">? ? ? ? ?</text><text x="330" y="55" font-family="Comic Neue,Comic Sans MS" font-size="14" fill="#555">…then STOP</text></svg>`;
LLS.start({course:'EF-B1',plan:'10B-1',code:'B1 10B-1',title:'And the murderer is…',book:'English File B1 (green) · 10B · SB pp.100–101 · GB p.151',
booklet:`Sequence: hook → retrieval (10A compound nouns) → pre-teach crime words → read (gap-fill with the words) → listen and make notes → notice question tags → rule → practice → intonation drill → Communication “Just checking” (information exchange with tags) → reflection.
• p.23 Eliciting – hook: write MURDER, brainstorm (slide 1).
• p.47 + p.41 – revision as a timed team race with a stress bonus (slide 2).
• pp.12–13 Target vocabulary – the 9 crime words pre-taught as matching, with stress (slide 3).
• pp.16–17 Predict the content – class ideas on the board, checked after reading (slides 3–4).
• p.11 Scanning + note-taking for the listening (slide 5).
• p.23 Eliciting / guided discovery + p.10 CCQs – tag rule (slides 6–7).
• pp.32–35 Intonation – falling tags for checking; p.41 choral → individual drill (slide 9).
• pp.16–17 Structuring speaking – Communication A p.110 / B p.114: exchange, remember, check (slide 10); p.18 interviews.
• pp.38–39 Monitoring – note tags + intonation, feedback after.`,
slides:[
{stage:'HOOK',title:'London, 1888. Five murders. No arrest.',mode:'Class',min:2,ref:'SB p.100 · 1a',
 who:'Whole class',make:'words on the board',steps:['Look at the word MURDER.','In 1 minute, say all the crime words you know.','What do you know about “Jack the Ripper”?'],
 model:'murder → murderer, police, kill…',
 body:boxes([{h:'MURDER /ˈmɜːdə/',html:'<p class="big">Who was he? Nobody knows… do they?</p>'}]),
 icq:['How long do you have? (one minute)'],bk:'p.23 Eliciting · p.53 brainstorming',
 note:'HOOK (2 min). Write their ideas on the board – don\'t say if they\'re right; they check after the reading. Notice: “do they?” – today\'s grammar!'},
{stage:'REVISION · 10A-2',title:'The missing half',mode:'Teams',min:5,ref:'Revision of SB pp.98–99 · 7c',
 who:'Two teams, taking turns',make:'the missing word + stress',steps:['10 seconds per item.','Say the missing word.','Say the whole compound with stress on the FIRST word = +1 bonus.'],
 model:'traffic ___ → jam → TRAFfic jam (2 points)',
 body:qa([['seat ___','belt · SEAT belt'],['___ lamp','desk · DESK lamp'],['rush ___','hour · RUSH hour'],['child ___','prodigy · CHILD prodigy'],['___ box','phone · PHONE box'],['science ___','fiction · SCIence fiction'],['___ court','tennis · TENnis court']],{cols:2}),
 icq:['How do you get the bonus point? (stress on the first word)'],bk:'p.41 Competitive drilling · pp.28–29 word stress',
 note:'REVISION (5 min). Bonus question: which design icon was inspired by the human arm? (the Anglepoise lamp).'},
{stage:'VOCABULARY · words from the reading · SB p.100 · 1b',title:'Crime words',mode:'Pairs',min:6,page:100,ref:'SB p.100 · 1b–1c · audio 10.6 (class audio)',
 who:'Pairs',make:'9 matches',steps:['These words are in the reading.','Tap a word, then its meaning.','Say them: MURderer, SUSpects (noun), eVIdence.'],
 model:'witnesses → people who see a crime and tell the police',
 body:match([['detectives','police officers who investigate crimes'],['witnesses','people who see something happen and tell others about it'],['victims','people who are hurt or killed in a crime'],['a murderer','a person who kills another person deliberately'],['(a) murder','the crime of killing a person deliberately'],['evidence','facts or signs that tell you who did a crime'],['suspects','people who the police think are guilty'],['prove','show that something is true'],['solve','find the answer to a crime or a problem']])+strip('🇮🇹 investigatori · testimoni · vittime · assassino · omicidio · prove/indizi (uncountable!) · sospettati · dimostrare · risolvere'),
 icq:['Is “evidence” countable? (no – some evidence)','How many words? (nine)'],bk:'pp.12–13 Target vocabulary – pre-teach as a task, with stress',
 note:'VOCABULARY (6 min). Definitions are our own short versions of SB 1b. Audio 10.6 = class audio (listen and check). CCQ: Is a witness guilty? (no – they saw it).'},
{stage:'READING · SB p.100 · 1d–1e',title:'The greatest unsolved crime',mode:'Pairs',min:6,page:100,ref:'SB p.100 · 1d, 1e',
 who:'Pairs',make:'8 gaps + 4 answers',steps:['Fill gaps 2–9 with the words from the last slide (each once).','Tap each gap to check.','Answer questions 1–4. Were our ideas on the board right?'],
 model:'a brutal (2) ___ walked the streets → murderer',
 fig:TL,
 body:`<div class="box" style="font-size:.88em"><p>In the autumn of 1888, a brutal <b>(2)</b> ${G('murderer')} walked the dark, foggy streets of Whitechapel, in east London. The <b>(3)</b> ${G('victims')} were all women and the police seemed powerless to stop the murders. There were no <b>(4)</b> ${G('witnesses')} to the crimes. A letter to Scotland Yard finished ‘Yours truly, Jack the Ripper’. The murders continued – five in total. But in November, they suddenly stopped, three months after they had first begun. For more than a century, historians, writers, and <b>(5)</b> ${G('detectives')} have examined the <b>(6)</b> ${G('evidence')} and tried to discover and <b>(7)</b> ${G('prove')} his identity. There have been plenty of <b>(8)</b> ${G('suspects')}… and all sorts of people have tried to <b>(9)</b> ${G('solve')} this real-life mystery.</p><p style="font-size:.85em;color:#555">Shortened from SB p.100.</p></div>`+qa([['Where and when did the murders take place?','London (Whitechapel), autumn 1888'],['How many murders were there?','five'],['How long did the murders go on for?','three months'],['What kind of people have been suspects?','a doctor, a businessman, a painter, a sailor, a singer, a member of the royal family']],{stack:true}),
 icq:['How many times do you use each word? (once)'],bk:'p.17 Predict the content (board ideas checked) · p.40 tap-check',
 note:'READING (6 min). TG key on the gaps. Q answers from TG 1e.'},
{stage:'LISTENING · SB pp.100–101 · 2a–2d',title:'Three theories',mode:'Alone, then pairs',min:10,page:101,ref:'SB pp.100–101 · 2a–2d · audio 10.7–10.9 (class audio)',
 who:'Alone, then compare in pairs',make:'notes: suspect + evidence × 3',steps:['A retired detective talks about 3 theories.','For each one write: WHO is the suspect? WHAT is the evidence? (notes, not sentences)','Compare with your partner. Tap to check.'],
 model:'Theory 1: suspect = ? · evidence = violent · in London · …',
 body:warn('Play 10.7, 10.8, 10.9 from the class audio.')+qa([['Bondeson\'s suspect?','Hendrik de Jong, a Dutch sailor'],['Evidence?','history of violence against women · in London at the time · matches the descriptions'],['Robinson\'s suspect?','Michael Maybrick, a singer and composer'],['Evidence?','the letters are like his songs · posted from towns where he was on tour'],['Cornwell\'s suspect?','Walter Sickert, a painter'],['Evidence?','DNA · the same unusual paper · violent paintings']],{cols:2}),
 icq:['Notes or full sentences? (notes)','How many theories? (three)'],bk:'p.11 Scanning – listen for two things only · p.40 pairs compare first',
 note:'LISTENING (10 min). TG: Morton thinks de Jong could be the murderer, but there isn\'t enough evidence. Vote at the end: which theory do YOU believe?'},
{stage:'GRAMMAR · notice · SB p.101 · 3a–3b',title:'…isn\'t it?',mode:'Pairs',min:3,page:101,ref:'SB p.101 · 3a–3b · audio 10.10',
 who:'Pairs',make:'2 words in each gap',steps:['Guess the 2 missing words.','Listen (10.10) and check.','What\'s the difference: “Is it incredible?” or “It\'s incredible, isn\'t it?”'],
 model:'It\'s incredible, ___ ___? → isn\'t it',
 body:A('10.10')+qa([['You were a detective with Scotland Yard, ___ ___?','weren\'t you'],['But he was never arrested, ___ ___?','was he'],['But you don\'t think she\'s right, ___ ___?','do you']],{stack:true})+'<p class="r big" style="margin-top:8px">Question tags = I\'m <b>checking</b> something I think is true.</p>',
 icq:['How many words in each gap? (two)'],bk:'p.23 Eliciting – guided discovery',
 note:'NOTICE (3 min). 3: never → negative idea, so the tag is positive (was he).'},
{stage:'GRAMMAR · Grammar Bank 10B p.151',title:'Question tags: the rule',mode:'Class',min:5,ref:'Grammar Bank 10B p.151 · audio 10.11',
 who:'Whole class',make:'the rule in your own words',steps:['Listen (10.11) and repeat. Copy the rhythm.','Look at the colours: verb + / tag –, verb – / tag +.','Tell your partner the rule in one sentence.'],
 model:'Lucy <b>doesn\'t</b> drive, <b>does</b> she? → negative verb, positive tag',
 body:A('10.11')+boxes([{h:'+ verb → – tag',html:`<p>It${R('\'s')} cold today, ${R('isn\'t it')}?</p><p>They ${R('live')} in London, ${R('don\'t they')}?</p><p>We${R('\'ve')} met before, ${R('haven\'t we')}?</p><p>You${R('\'ll')} be OK, ${R('won\'t you')}?</p>`},{h:'– verb → + tag',html:`<p>She ${R('isn\'t')} here, ${R('is she')}?</p><p>Lucy ${R('doesn\'t')} drive, ${R('does she')}?</p><p>You ${R('didn\'t')} like it, ${R('did you')}?</p><p>You ${R('won\'t')} tell anyone, ${R('will you')}?</p>`},{c:'y',h:'How?',html:'<p class="r">same auxiliary (be, have, will, can…) · no auxiliary → do / does / did</p><p class="r">tag pronoun = the subject (Lucy → she)</p><p class="r">🇮🇹 = vero? / no? / giusto?</p><p class="r">✗ You\'re Polish, isn\'t it? → ✓ aren\'t you?</p>'}]),
 icq:['Positive verb – positive or negative tag? (negative)','No auxiliary in “They live in London” – which verb in the tag? (do)'],bk:'p.10 CCQs · p.41 choral drill',
 note:'RULE (5 min). Grammar Bank 10B p.151. Italian learners say “isn\'t it?” for everything (like “vero?”) – watch for it.'},
{stage:'GRAMMAR · Grammar Bank 10B · a–b',title:'Add the tag',mode:'Alone',min:5,ref:'Grammar Bank 10B p.151 · a 1–5, b 1–5',
 who:'Alone, then read aloud',make:'Grammar Bank a 1–5 + b 1–5',steps:['Open Grammar Bank 10B p.151.','Do a 1–5 (match) and b 1–5 (write the tag).','Tap, then read the full sentence aloud – voice DOWN.'],
 model:'Your brother works at the police station, ___? → doesn\'t he',
 body:qa([['a 1–5 (match in your book)','1 I · 2 E · 3 A · 4 F · 5 C'],['They don\'t have any proof, ___?','do they'],['That man isn\'t the murderer, ___?','is he'],['You were a witness to the crime, ___?','weren\'t you'],['The police have arrested someone, ___?','haven\'t they']],{stack:true}),
 icq:['Which page? (151)','Which numbers? (1–5 in a and b)'],bk:'p.22 instructions · p.40 student-as-teacher: explain why b1 is “doesn\'t”',
 note:'PRACTICE (5 min). TG key. Homework: a 6–10, b 6–10.'},
{stage:'PRONUNCIATION · SB p.101 · 4a–4b',title:'The interview room',mode:'Class',min:5,page:101,ref:'SB p.101 · 4a–4b · audio 10.12, 10.13',
 who:'Whole class, then pairs',make:'5 tags + falling intonation',steps:['Listen (10.12). Complete the inspector\'s tags.','Voice up ↗ or down ↘?','Listen (10.13) and repeat – all together, then alone.'],
 model:'Your surname\'s Jones, ___? → isn\'t it ↘',
 fig:FALL,
 body:A('10.12')+A('10.13')+qa([['And you\'re 27, ___?','aren\'t you ↘'],['You weren\'t at home last night at 8.00, ___?','were you ↘'],['But you don\'t have any witnesses, ___?','do you ↘'],['Your wife wasn\'t with you, ___?','was she ↘'],['How does the inspector KNOW?','She was with him… at the police station. They arrested her yesterday!']],{stack:true}),
 icq:['Up or down when you are checking? (down)'],bk:'pp.32–35 Intonation (falls for checking) · p.41 drills – choral then individual',
 note:'PRONUNCIATION (5 min). TG: DOWN because he\'s checking, not asking a new question.'},
{stage:'SPEAKING · Communication A p.110 / B p.114',title:'Just checking',mode:'Pairs (A and B)',min:7,ref:'SB Communication “Just checking” · A p.110 · B p.114',
 who:'Pairs: A = inspector (p.110), B = suspect (p.114)',make:'5 checked facts',steps:['Sit face to face. A opens p.110, B opens p.114. Don\'t show your page!','A asks B the questions and REMEMBERS the answers – no writing.','A checks with tags. B answers: Yes, that\'s right. / No, actually…','Swap roles. Who had the best memory?'],
 model:'A: You were born in Palermo, weren\'t you? ↘ · B: Yes, that\'s right.',
 body:boxes([{h:'Inspector (A)',html:'<p>You live in…, don\'t you?</p><p>You didn\'t…, did you?</p><p>You\'ve got…, haven\'t you?</p>'},{c:'y',h:'Suspect (B)',html:'<p>Yes, that\'s right.</p><p>No, actually I…</p><p>That\'s not true!</p>'}]),
 icq:['Can A write the answers? (no – remember)','Which page is B? (114)'],bk:'pp.16–17 Structuring speaking (information exchange + listener task) · p.18 interviews · pp.38–39 monitor for tags and intonation',
 note:'COMMUNICATION (7 min). Demo A\'s role with one student first. ⚠ The Communication page text isn\'t in our files – students use the book. Odd number: you take part. Feedback: best memory + 2 tag mistakes heard.'},
{stage:'EXIT · HOMEWORK',title:'Look what you can do!',mode:'Alone',min:3,ref:'Workbook 10B · Grammar Bank 10B a 6–10, b 6–10',
 who:'Alone, then 3 share',make:'one checking question to the teacher',steps:['Write one sentence about the teacher with a tag.','Read it with your voice going DOWN. The teacher answers!'],
 model:'You don\'t like horror films, do you? ↘',
 body:qa([['I can use crime words: witness, suspect, evidence…'],['I can understand a detective talking about theories.'],['I can check information with question tags ↘.']],{nonum:true})+boxes([{h:'Homework',html:'<p>Workbook 10B: 1a, 1b, 2a</p><p>Grammar Bank 10B: a 6–10, b 6–10</p><p>Homework sheet 10B-1 in the LLS app</p>'}]),
 icq:['Voice up or down? (down)'],bk:'booklet pp.4–21 set – reflection (exact page not noted)',
 note:'EXIT (3 min). Next: 10B part 2 – May and June (short story).'},
{stage:'⭐ OPTIONAL · game',title:'Alibi!',mode:'Class',min:10,ref:'Recycles crime words + tags',
 who:'2 suspects + class detectives',make:'one difference = guilty',steps:['Someone took the teacher\'s chocolate cake last night!','Two suspects go outside (3 min) and agree their alibi for 7–10 pm.','Detectives prepare questions. Interview suspect 1, then suspect 2.','Check with tags: You had pizza, didn\'t you? Any difference = GUILTY!'],
 model:'You went to the cinema, didn\'t you? – Yes. – But your friend said you went bowling!',
 body:chips(['suspect','witness','evidence','prove','solve']),
 icq:['How many differences make them guilty? (one)'],bk:'p.18 Press conference / interviews · p.17 active listening',
 note:'EXTRA (10 min) only if time.'}
]});
