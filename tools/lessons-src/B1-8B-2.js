const {qa,cards,boxes,chips,video,strip,warn,deck,audio,img,news,match,steps}=LLS.H;
const A=t=>audio('B1-8B-2',t);
/* B1 (green) 8B part 2 – Have a nice day! (customer service) · SB pp.82–83 · Vocabulary Bank p.164.
   Built 20 Dec 2026 from the 5 Oct teacher deck (17 slides, slide previews in materials/view) – same content, one page per book lesson.
   Audio 8.16, 8.17, 8.18, 8.20 on the page (Cole's Drive). 8.19 (whole United Breaks Guitars story) = class audio – not on Drive.
   The five stories (SB p.82) and their endings (p.109) are read in the BOOK – not copied here. */
LLS.start({course:'EF-B1',plan:'8B-2',code:'B1 8B-2',title:'Have a nice day! (2)',book:'English File B1 (green) · 8B · SB pp.82–83 · Vocabulary Bank p.164',
booklet:`Sequence: homework check → retrieval (reported speech, last lesson) → whisper game → lead-in (best/worst service) → pre-teach "go the extra mile" → read and predict endings → rank and discuss → pronunciation ai → listening (United Breaks Guitars) → personal story → nouns from verbs (presentation → race → interview) → exit.
• booklet pp.4–21 set, exact page not noted – staging and teenager principles.
• p.47 + p.41 – revision as a team game (whisper and report).
• pp.12–13 Target vocabulary – "go the extra mile" before the reading.
• pp.16–17 Structuring speaking – predict endings, rank and agree (pairs must agree on ONE order).
• pp.28–35 Phonology – ai sounds; p.41 drills.
• p.11 Scanning – gap-fill while listening.
• pp.18–19 Speaking activity ideas – personal service story with question prompts, change partners.
• pp.42–49 Review games – noun race.
• pp.38–39 Monitoring – note reported-speech and noun errors during speaking, feedback after.`,
slides:[
{stage:'TODAY',title:'Have a nice day! – part 2',mode:'Class',min:1,ref:'SB pp.82–83',
 body:`<div class="exbox"><span class="exh">Today you're going to…</span><span class="exl">📖 read 5 true stories of amazing customer service<br>🔊 say ai: tr<b>ai</b>n, ch<b>ai</b>r, barg<b>ai</b>n<br>🎸 hear a famous complaint: United Breaks Guitars<br>🔨 make nouns from verbs: complain → complaint</span></div>`,
 note:'OPENING (1 min). Read the 4 lines. This is part 2 of 8B (part 1 = reported speech, shopping, SB pp.80–81).'},

{stage:'HOMEWORK CHECK',title:'Homework from 8B part 1',mode:'Pairs',min:4,ref:'Workbook 8B · Grammar Bank 8B p.147',
 who:'Pairs',make:'one list of answers you don\'t agree on',steps:['Open your Workbook 8B and Grammar Bank 8B p.147.','Compare your answers with your partner.','Put a ? next to answers you don\'t agree on.'],
 model:'Ex 1a, item 1: we both wrote "told" ✓',
 body:boxes([{h:'Homework set last lesson',html:'<p>Workbook 8B: 1a, 1b, 1c, 2a</p><p>Grammar Bank 8B p.147: a 5–7, b 5–7</p>'},{c:'y',h:'Check',html:'<p>Only the ? answers are checked with the class.</p>'}]),
 icq:['Do we check every answer together? (no – only the ? ones)'],bk:'p.40 Checking answers',
 note:'HOMEWORK CHECK (4 min). Grammar Bank a 5–7 / b 5–7 answers are on the 8B-1 page (slide 11). Workbook key: not on file – check from your Teacher\'s Book / Workbook key.'},

{stage:'REVISION · 8B-1',title:'Remember last lesson?',mode:'Pairs',min:3,ref:'Grammar Bank 8B p.147',
 who:'Pairs',make:'4 reported sentences',steps:['Read the direct speech in each card.','Say the reported sentence to your partner.','Tap the card to check.'],
 model:'\'I\'m hungry.\' → He said (that) he was hungry.',
 body:'<p class="big">Last lesson: reported speech · one tense back · change the pronouns · today → that day</p>'+cards([['said (that)… · \'I\'m tired.\'','She said (that) she was tired.'],['told + person… · \'I\'ll call you.\'','He told me he would call me.'],['asked if… · \'Do you take cards?\'','He asked if they took cards.'],['asked + wh-… · \'Where\'s the lift?\'','I asked where the lift was.']]),
 icq:['Which verb needs a person after it – say or tell? (tell)'],bk:'p.47 Review lessons',
 note:'RETRIEVAL (3 min). Pairs say first, then tap. Watch: said me ✗ / told me ✓; no do/did in reported questions.'},

{stage:'GAME · REPORTED SPEECH',title:'Whisper and report!',mode:'Teams',min:6,
 who:'Two teams in lines',make:'the reported sentence = 1 point',steps:['The teacher whispers a sentence to the first player.','Whisper it down your team – quietly!','The last player reports it: "She said that…" = 1 point.'],
 model:'\'I love this shop.\' → She said she loved that shop.',
 body:qa([['\'I want to speak to the manager.\'','She said she wanted to speak to the manager.'],['\'Your order will arrive tomorrow.\'','He said my order would arrive the next day.'],['\'Can I pay by card?\'','She asked if she could pay by card.'],['\'Where\'s the changing room?\'','He asked where the changing room was.'],['\'We don\'t accept returns.\'','They said they didn\'t accept returns.'],['\'I\'ve lost my receipt.\'','She said she had lost her receipt.']],{stack:true}),
 icq:['Who reports the sentence? (the last player)','Loud or quiet? (quiet)'],bk:'p.21 Energisers · p.41 Drills',
 note:'GAME (6 min). Show this slide on YOUR screen only, or turn the projector off while you whisper – the sentences are on the slide! Tap each answer after the team reports. Extra point if the tense AND pronoun are right.'},

{stage:'LEAD-IN',title:'The best customer service you\'ve ever had?',mode:'Pairs',min:3,ref:'SB p.82',
 who:'Pairs',make:'one story each',steps:['Think of the BEST service you have ever had.','And the worst!','Tell your partner in 1 minute each.'],
 model:'A hotel in Rome gave us a free room upgrade for our anniversary!',
 body:'<p class="big" style="text-align:center">What\'s the best customer service you\'ve ever had?<br>And the worst?</p>',
 icq:['How long does each person speak? (1 minute)'],bk:'pp.16–17 Structuring speaking',
 note:'LEAD-IN (3 min). Take 2 stories from the class. Keep the worst ones for slide 13 (Your story).'},

{stage:'READING · BEFORE YOU READ',title:'Going the extra mile',mode:'Alone',min:3,ref:'SB p.82 · 4a',
 who:'Alone',make:'one answer',steps:['Open the book at p.82.','Read the introduction only (not the 5 stories).','Answer: why do companies worry more about service today?'],
 model:'"go the extra mile" = make a special effort to help someone (fare di più del dovuto)',
 body:boxes([{h:'go the extra mile',html:'<p class="big">= make a special effort to help someone</p><p>Italian: fare di più del dovuto</p>'},{c:'y',h:'Why do companies worry more about service today?',html:'<p class="r">Because people use social networks to tell millions of others about good or bad service.</p>'}]),
 icq:['Do you read the stories now? (no – only the introduction)'],bk:'pp.12–13 Target vocabulary',
 note:'PRE-READING (3 min). Teach the phrase before reading. Tap the yellow box for the answer.'},

{stage:'READING · PREDICT',title:'How does it end?',mode:'Pairs',min:8,ref:'SB p.82 · 4b · endings p.109',
 who:'Pairs',make:'one ending (one line) for each story',steps:['Read each story on p.82. Stop before the end!','Write your ending: one line.','Check on p.109. A close guess = 1 point 🏆'],
 model:'My bike broke outside a shop, so… → the shop assistant lent me hers for the day. (our example – not in the book)',
 body:'<div class="exbox"><span class="exh">Score</span><span class="exl">5 stories · 1 point for each close guess · the pair with the most points wins</span></div>'+strip('The stories and the real endings are in the book (pp.82 and 109) – read them there.'),
 icq:['Where are the real endings? (p.109)','How long is your ending? (one line)'],bk:'pp.16–17 Predict the content',
 note:'READ AND PREDICT (8 min). Monitor; help with vocabulary from the stories. After p.109: which ending surprised you most?'},

{stage:'SPEAKING',title:'The best of the five?',mode:'Pairs → class',min:4,ref:'SB p.82',
 who:'Pairs, then the whole class',make:'one ranking you BOTH agree on',steps:['Rank the 5 stories: 1 = the most amazing.','Agree with your partner – one order!','Answer questions 1 and 2.'],
 model:'I think number 3 is the best because they didn\'t have to do it!',
 body:qa([['Would a company in Italy do these things?'],['Which company would you write a review for?']],{stack:true}),
 icq:['Can you have different orders? (no – you must agree)'],bk:'pp.16–17 Group must agree',
 note:'DISCUSSION (4 min). Collect the class\'s number 1 on the board.'},

{stage:'PRONUNCIATION · ai',title:'The letters ai',mode:'Pairs',min:6,ref:'SB p.83 · audio 8.16, 8.17',
 who:'Pairs',make:'the words in 3 columns',steps:['Listen to 8.16. Underline the stress.','Put each word in the right column.','Listen to 8.17 and check.'],
 model:'rain → train /eɪ/',
 body:A('8.16')+A('8.17')+chips(['airline','bargain','certain','claim','complain','contain','email','explain','fair','hair','paid','repair','waiter'])+qa([['train /eɪ/','claim, complain, contain, email, explain, paid, waiter'],['chair /eə/','airline, fair, hair, repair'],['computer /ə/','bargain, certain']],{stack:true})+'<p class="r">stressed ai = /eɪ/ · unstressed ai = /ə/ (bargain) · air = /eə/ · ⚠ said = /sed/</p>',
 icq:['How many columns? (three)'],bk:'pp.28–35 Phonology · p.41 Drills',
 note:'PRONUNCIATION (6 min). Play 8.16, pairs sort, then 8.17 to check. Tap each column. Drill the /eɪ/ words chorally.'},

{stage:'GAME · ai',title:'Odd one out!',mode:'Teams',min:4,
 who:'Two teams',make:'the odd word + its sound',steps:['Say the 3 words.','Which one has a DIFFERENT ai sound?','First team with the word AND the sound = 1 point.'],
 model:'rain · pain · air → air /eə/',
 body:qa([['paid · waiter · said','said /sed/'],['hair · fair · train','train /eɪ/'],['bargain · certain · complain','complain /eɪ/'],['repair · airline · explain','explain /eɪ/'],['claim · email · chair','chair /eə/']],{stack:true}),
 icq:['What do you say – the word or the sound? (both)'],bk:'p.41 Competitive drilling',
 note:'GAME (4 min). Tap after each answer.'},

{stage:'LISTENING · UNITED BREAKS GUITARS',title:'United Breaks Guitars',mode:'Alone',min:7,ref:'SB p.83 · audio 8.18',
 who:'Alone, then check with a partner',make:'the missing words',steps:['Read the 6 sentences first.','Listen to 6 extracts from a radio programme.','Write the missing word(s). Then compare.'],
 model:'The plane ___ two hours late. → arrived (our example)',
 body:A('8.18')+qa([['My God! They\'re ___ guitars out there!','throwing'],['They immediately ___ to United Airlines.','complained'],['For nine months, he tried to ___ compensation.','claim'],['Dave wrote a song and ___ a video to go with it.','produced'],['United Airlines ___ Dave and ___ him a payment.','contacted, offered'],['The BBC ___ that the share price had ___ by 10%.','reported, dropped']],{stack:true}),
 icq:['Do you listen first or read first? (read first)'],bk:'p.11 Scanning',
 note:'LISTENING (7 min). Play once, pairs compare, play again with Slow if needed. Tap each answer.'},

{stage:'LISTENING · THE WHOLE STORY',title:'What happened next?',mode:'Pairs',min:7,ref:'SB p.83 · c, d · audio 8.19 (class audio)',
 who:'Pairs',make:'answers to c + the events in order',steps:['Listen to the whole story (8.19 – book audio).','Answer c in the book (p.83).','Number the events 2–9 in order (d). Event 1 (the start of the journey) is done for you in the book.'],
 model:'I bought the ticket (1) → I got on the plane (2) (our example)',
 body:boxes([{h:'c1 Why did Dave write the song?',html:'<p class="r">To complain about his experience with United.</p>'},{h:'c2 What happened to the video?',html:'<p class="r">It went viral – millions saw the bad service.</p>'}])+qa([['He wrote a song about his experience.','6'],['They got their connecting flight to Omaha.','3'],['United contacted him and offered him money.','8'],['They saw the handlers throwing their guitars and complained.','2'],['He did lots of media interviews.','9'],['Dave discovered his guitar was broken.','4'],['He put a video of the song on YouTube.','7'],['He complained by phone and email – no help.','5']],{stack:true,nonum:true}),
 icq:['Which page is the exercise on? (83)'],bk:'p.11 Listening for detail',
 note:'LISTENING (7 min). 8.19 is NOT on Drive – play it from the book / class audio. The order here is from the 5 Oct deck (event 1 = the start, before the list). Tap each number. If there\'s time, show the real video "United Breaks Guitars" (preview first).'},

{stage:'SPEAKING · YOUR STORY',title:'Very good or very bad service',mode:'Pairs → new pairs',min:6,
 who:'Pairs, then change partners',make:'your story + one reported sentence about your partner\'s story',steps:['Tell your partner about very good or very bad service.','Use the 4 questions.','New partner: report your first partner\'s story ("She said that…").'],
 model:'My phone broke after a week. They gave me a new one straight away – great service!',
 body:qa([['Where were you? What did you buy?'],['What went wrong – or right?'],['What did you say? (He said that…)'],['How did it end? Would you go back?']],{stack:true}),
 icq:['What do you do with the new partner? (report the first story)'],bk:'pp.18–19 Speaking activity ideas · pp.8–9 changing partners',
 note:'FREER SPEAKING (6 min). Monitor and note reported-speech errors for feedback (pp.38–39).'},

{stage:'VOCABULARY · NOUNS FROM VERBS',title:'Nouns from verbs',mode:'Pairs',min:8,ref:'Vocabulary Bank p.164 · audio 8.20',
 who:'Pairs',make:'the noun for each verb',steps:['Open Vocabulary Bank p.164.','Make nouns from the verbs (-ation, -ment or a new word).','Listen to 8.20 and check.'],
 model:'decide → decision',
 body:A('8.20')+qa([['compensate → ?','compensation'],['complain → ?','complaint'],['pay → ?','payment']],{cols:3})+qa([['-ation','consideration, demonstration, explanation, temptation'],['-ment','achievement, agreement, argument, attachment, improvement'],['new word','choice, delivery, failure, loss, response, success']],{stack:true})+'<p class="r">⚠ spelling: argue → arg<b>u</b>ment (no e) · explain → expl<b>a</b>nation</p>',
 icq:['Which ending: improve → ? (-ment: improvement)'],bk:'pp.12–13 Target vocabulary',
 note:'VOCABULARY (8 min). Do the three examples together first, then pairs do VB p.164 a. Play 8.20, tap each group.'},

{stage:'GAME · NOUN RACE',title:'Noun race!',mode:'Teams',min:5,
 who:'Two teams, books closed',make:'the noun, spelled right',steps:['Books closed! The teacher says a verb.','Your team says the noun in 5 seconds.','Spell it right = 2 points. Wrong? The other team can steal!'],
 model:'decide → decision (d-e-c-i-s-i-o-n)',
 body:cards([['argue','argument'],['explain','explanation'],['choose','choice'],['fail','failure'],['deliver','delivery'],['agree','agreement'],['improve','improvement'],['lose','loss'],['succeed','success'],['respond','response']]),
 icq:['How many points for the right spelling? (two)'],bk:'pp.42–49 Review games',
 note:'GAME (5 min). Say the verb, then tap the card after the team answers.'},

{stage:'SPEAKING · INTERVIEW',title:'Interview your partner',mode:'Pairs',min:6,ref:'Vocabulary Bank p.164 · c',
 who:'Pairs',make:'7 questions + your partner\'s answers',steps:['Complete the 7 questions in VB p.164 c with a noun.','Check with the answers.','Interview your partner. Ask one more question each time!'],
 model:'Have you ever had a promotion at work? – Yes, last year!',
 body:qa([['1','demonstration'],['2','attachment'],['3','arguments'],['4','explanations'],['5','complaint, compensation'],['6','choice'],['7','service']],{cols:4}),
 icq:['Do you just ask the question? (no – one more question each time)'],bk:'pp.18–19 Interviews',
 note:'SPEAKING (6 min). Tap the answers before they interview.'},

{stage:'EXIT',title:'3 · 2 · 1',mode:'Pairs · books closed',min:2,
 who:'Pairs, books closed',make:'3 + 2 + 1 answers',steps:['Say 3 nouns from verbs.','Say 2 words with ai = /eɪ/.','Say 1 thing that happened to Dave Carroll.'],
 model:'complain → complaint',
 body:boxes([{h:'3',html:'<p>nouns from verbs (complain → complaint)</p>'},{h:'2',html:'<p>words with ai = /eɪ/</p>'},{h:'1',html:'<p>thing that happened to Dave Carroll</p>'}])+`<div class="exbox"><span class="exh">Homework · Compiti</span><span class="exl">Writing p.122: an email of complaint (150 words)<br>Workbook 8B</span></div>`,
 note:'EXIT (2 min). Set the homework. Next: Revise and Check 7&8 (SB pp.84–85).'},
{"stage": "🎄 CHRISTMAS BONUS · ROLE-PLAY", "title": "The worst present ever – take it back!", "mode": "Pairs · role-play", "min": 12, "scene": "forest", "inst": "1 Pairs: A = customer with a terrible Christmas present, B = shop assistant. 2 A returns it politely – but there's no receipt! 3 B tries to give excellent customer service. 4 Swap roles with a new present. 5 Class votes: best customer service ⭐", "it": "A restituisce un regalo terribile (senza scontrino!), B è il commesso e deve offrire un ottimo servizio. Poi scambiate i ruoli. La classe vota il miglior servizio clienti.", "body": "<div class=\"boxes\"><div class=\"box y\"><h3>🎁 Terrible presents</h3><p>a reindeer jumper that sings when you move · a hoodie in size XS · a phone case for the wrong phone · a mug with your name spelt wrong · a 1000-piece puzzle with 999 pieces</p></div><div class=\"box \"><h3>🛍️ Customer</h3><p>I'd like to return / exchange this, please.<br>It doesn't fit. / It's faulty.<br>I'm afraid I don't have the receipt – it was a present.<br>Could I speak to the manager?</p></div><div class=\"box \"><h3>🧑‍💼 Shop assistant</h3><p>How can I help you?<br>Do you have the receipt?<br>I'm afraid we can only offer a credit note / an exchange.<br>Is there anything else I can help you with?<br>Have a nice day! 😊</p></div></div>", "note": "CHRISTMAS BONUS (12 min). Uses the unit's customer-service language (8B). Monitor: polite requests (Could I…? I'd like to…), 'I'm afraid…'. Swap partners after round 1. Vote at the end: best customer service and most polite customer – give team points."},
{"stage": "🎄 CHRISTMAS BONUS · QUIZ", "title": "Christmas shopping in the UK: true or false?", "mode": "Teams · quick-fire", "min": 6, "scene": "night", "inst": "Teams: TRUE or FALSE? Give a reason, then tap to check. First correct team wins the point.", "it": "Vero o falso? Le squadre rispondono e danno una ragione.", "body": "<ol class=\"qa stack\"><li><span class=\"n\">1</span><span class=\"q\">The 26th of December is called Boxing Day, and many shops have big sales.</span><span class=\"a r\">TRUE – it's one of the biggest shopping days of the year</span></li><li><span class=\"n\">2</span><span class=\"q\">In England, big supermarkets can open on Christmas Day if they want.</span><span class=\"a r\">FALSE – large shops in England and Wales must close on Christmas Day by law</span></li><li><span class=\"n\">3</span><span class=\"q\">Most British children open their presents on the morning of 25th December.</span><span class=\"a r\">TRUE – Santa (Father Christmas) brings them on Christmas Eve night</span></li><li><span class=\"n\">4</span><span class=\"q\">Today, mince pies are full of minced meat.</span><span class=\"a r\">FALSE – today they contain dried fruit and spices, not meat</span></li><li><span class=\"n\">5</span><span class=\"q\">In 'Secret Santa', each person buys a present for one colleague or friend, and nobody knows who bought which present.</span><span class=\"a r\">TRUE</span></li></ol>", "note": "CHRISTMAS BONUS (6 min). Cultural quiz with the unit topic (shopping / customer service). Ask: What happens in Italy? (e.g. la Befana on 6 January, sales start in early January)."}
]});
