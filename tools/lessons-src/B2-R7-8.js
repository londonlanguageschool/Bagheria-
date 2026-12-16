const {qa,cards,boxes,chips,video,strip,warn,deck,audio,img,news,match,steps}=LLS.H;
const R=s=>`<span class="red">${s}</span>`;
/* B2 (orange English File) Revise and Check 7&8 – SB pp.84–85. Built 16 Dec 2026 from Cole's SB screenshot (Drive, orange 02 folder).
   Listening 8.19 answers: not on file (TG not read) – teacher checks with the class audio / TG key. */
const TXT=`<div class="box" style="font-size:.84em"><h3>Solving crimes from the bedroom</h3><p><b>It seems that people are starting to take the law into their own hands. Is it time for the police to take web sleuths seriously?</b></p>
<p>Ella Hamilton, a 23-year-old from Scotland, is part of a not-so-small community of citizen-detectives who <b>(1)</b> ___. They look through all the clues, police reports and online tips to uncover what the police may have missed. Ella discovered the world of sleuthing after watching a documentary about unsolved mysteries. She was keen to discuss it with other people, and after finding an online forum, <b>(2)</b> ___. Ella says that most citizen detectives are valuable assets, providing the police with ideas they might not have thought of. 'I've watched hundreds of videos, trying to spot people in the background. It feels good to help.'</p>
<p>Tricia Arrington-Griffith owns the website WebSleuths. She can recall many times that <b>(3)</b> ___. 'In 2014, a detective came to us with a piece of evidence, a particular T-shirt, from an unsolved murder. Within 36 hours, one of our members had found out exactly where the T-shirt was made, how much it cost, and where it was sold.' Tricia says that the police were incredibly grateful on this occasion, but she admits that <b>(4)</b> ___. She believes that the police mainly view citizen-detectives as troublemakers. 'And we have had other problems,' she admits. 'WebSleuths was my first introduction to unpleasant behaviour online.'</p>
<p>So what do the police really think? Stewart Smith, an ex-Crime Prevention Officer, says, 'I personally feel that the work many of these sleuths do is fantastic. Police resources are limited, so <b>(5)</b> ___.' But sleuths must be 'careful and considerate in their investigations, especially towards family members'. Family members just like Karen Downes. Her daughter, Charlene, disappeared over 14 years ago in Blackpool, and there's been no trace of her since, but hundreds of people are still trying to solve the mystery online. Karen is delighted with the helpful and respectful amateur sleuths, but her husband Bob disagrees. Claims that he killed his own daughter were posted all over the Internet by citizen-detectives; he was even physically attacked on the street, and this is not unusual behaviour. So <b>(6)</b> ___. It's clearly a fascinating hobby, but all citizen-detectives need to make sure they are familiar with the law and behave appropriately.</p></div>`;
LLS.start({course:'EF-B2',plan:'R7-8',code:'B2 R7&8',title:'Revise and Check 7&8',book:'English File B2 (orange) · Revise and Check 7&8 · SB pp.84–85',
booklet:`Shape = the booklet's review lesson: awareness task → active listening → controlled practice as games → conversation → quick vocab game to finish high (p.42).
• p.42 Planning review lessons + p.43 Using games – every game has a language purpose; rules demonstrated first.
• p.47 Blockbuster – grammar transformations as a team board (slides 2–4).
• pp.44–45 Language review activities – Odd one out with reasons; accept a different-but-reasoned answer (slide 6).
• p.55 Vocabulary – definition race (slide 7).
• pp.24–29 Sounds + word stress (slide 8).
• pp.16–17 Predict the content + active listening – reading gaps predicted before reading (slides 9–10); listener tasks in the street interviews (slide 11).
• pp.18–19 Speaking ideas – “My topic is the most interesting one” / opinions with reasons (slide 12).
• pp.38–39 Feedback – fluency first, corrections after (slide 12).
• pp.40–41 Checking answers – betting, teams, pairs, self-check from the board.`,
slides:[
{stage:'WARM-UP · review lesson',title:'Units 7 and 8 in 2 minutes',mode:'Pairs',min:3,ref:'Files 7–8',
 who:'Pairs',make:'a list of 10 words',steps:['Books closed.','Write 10 words from Files 7 and 8: the body, crime, the media.','Swap lists with another pair. Explain any word they don\'t know.'],
 model:'frown · burglar · biased · newsreader…',
 body:chips(['🧍 the body (7B)','🚔 crime and punishment (8A)','📰 the media (8B)','🗣 reporting verbs (8B)','❓ past modals (7A)','⚖ the passive (8A)']),
 icq:['Books open or closed? (closed)','How many words? (ten)'],bk:'p.42 Review lesson – start with an awareness task · p.53 Brainstorming',
 note:'WARM-UP (3 min). Awareness task – find out what they remember before the games.'},
{stage:'GRAMMAR · SB p.84 · 1–5',title:'Blockbuster 1: past modals',mode:'Teams',min:5,page:84,ref:'SB p.84 · Grammar 1–5',
 who:'Two teams',make:'the missing words (usually 2–3)',steps:['Read the first sentence.','Complete the second so it means the same.','First team with the exact words = 1 point. Spelling counts!'],
 model:'It was wrong of you not to tell me. → You <b>should have told</b> me.',
 body:qa([['I\'m almost sure you left your phone in the restaurant. → You ___ your phone in the restaurant.','must have left'],['It was wrong of you not to tell me you\'d borrowed my car. → You ___ me you\'d borrowed my car.','should have told'],['It\'s possible that the backpackers got lost. → The backpackers ___ lost.','might / may / could have got'],['I\'m sure it wasn\'t Jake\'s fault. He wasn\'t there last night. → It ___ Jake\'s fault.','can\'t have been'],['I think somebody has tried to break in. → It looks ___ somebody has tried to break in.','as if / as though']],{stack:true}),
 icq:['Do you change the meaning? (no)','How many points for a correct answer? (one)'],bk:'p.47 Blockbuster · p.41 competitive drilling',
 note:'BLOCKBUSTER (5 min). Item 2 is on screen as the model. Accept may / might / could in 3.'},
{stage:'GRAMMAR · SB p.84 · 6–10',title:'Blockbuster 2: senses + passive',mode:'Teams',min:5,page:84,ref:'SB p.84 · Grammar 6–10',
 who:'Two teams',make:'the missing words',steps:['Read the first sentence.','Complete the second so it means the same.','First correct team = 1 point.'],
 model:'They\'re repairing the road. → The road <b>is being repaired</b>.',
 body:qa([['This meat has a very similar taste to beef. → This meat ___ beef.','tastes like'],['…there\'s an awful smell in the kitchen. → …then the kitchen ___.','smells awful'],['…when they were repairing the road. → …when the road ___.','was being repaired'],['They\'ll probably never find the murderer. → The murderer will probably ___.','never be found'],['People think the burglar is a teenager. → The burglar is thought ___ a teenager.','to be']],{stack:true,start:6}),
 icq:['Is the person who does the action important in the passive? (no)'],bk:'p.47 Blockbuster',
 note:'BLOCKBUSTER (5 min).'},
{stage:'GRAMMAR · SB p.84 · 11–15',title:'Blockbuster 3: have sth done + reporting',mode:'Teams',min:5,page:84,ref:'SB p.84 · Grammar 11–15',
 who:'Two teams',make:'the missing words',steps:['Read the first sentence.','Complete the second so it means the same.','Bet 1, 2 or 3 points – right wins them, wrong loses them!'],
 model:'“I\'ll help you,” she said. → She <b>offered to help</b> me.',
 body:qa([['People say that crime doesn\'t pay. → It ___ that crime doesn\'t pay.','is said'],['We want someone to fix the shower. → We need to have ___.','the shower fixed'],['“I think you should talk to a lawyer,” I said to Sarah. → I advised Sarah ___ to a lawyer.','to talk'],['“I didn\'t kill my husband,” Margaret said. → Margaret denied ___.','killing her husband'],['“I\'m sorry I\'m late,” James said. → James ___ late.','apologized for being']],{stack:true,start:11}),
 icq:['Can you lose points? (yes – if you bet and you\'re wrong)'],bk:'p.40 Checking answers – betting points',
 note:'BETTING (5 min). Teams write the bet before you tap.'},
{stage:'VOCABULARY · SB p.84 · a',title:'Choose the verb',mode:'Pairs',min:3,page:84,ref:'SB p.84 · Vocabulary a',
 who:'Pairs',make:'6 verbs',steps:['Read both verbs.','Choose the correct one.','Say WHY the other is wrong.'],
 model:'Please <b>remind</b> / remember the children… → remind (make someone remember)',
 body:qa([['Please remind / remember the children to do their homework.','remind'],['A I\'m terribly sorry. B Don\'t worry. It doesn\'t mind / matter.','matter'],['The robbers stole / robbed €50,000 from the bank.','stole'],['If you know the answer, raise / rise your hand.','raise'],['Don\'t discuss / argue about it! You know that I\'m right.','argue'],['My brother refuses / denies to admit that he has a problem.','refuses']],{stack:true}),
 icq:['Do you need a reason? (yes – why the other is wrong)'],bk:'p.11 CCQs · p.40 answers with reasons',
 note:'VERBS (3 min). These are 7A verbs often confused + 8A crime.'},
{stage:'VOCABULARY · SB p.84 · b',title:'Odd one out – and why?',mode:'Teams',min:4,page:84,ref:'SB p.84 · Vocabulary b',
 who:'Two teams',make:'1 word + a reason for each line',steps:['Find the word that is different.','Give a reason.','A different word with a GOOD reason also wins the point!'],
 model:'robber · vandal · burglar · pickpocket → vandal: he doesn\'t steal anything.',
 body:qa([['palm · calf · wrist · thumb','calf – the others are part of the hand / arm'],['kidney · lung · hip · liver','hip – the others are organs'],['wink · wave · hold · touch','wink – you do it with your eye, the others with your hands'],['robber · vandal · burglar · pickpocket','vandal – doesn\'t steal'],['fraud · smuggler · theft · terrorism','smuggler – a person, the others are crimes'],['evidence · judge · jury · witness','evidence – not a person']],{stack:true}),
 icq:['Is there only one right answer? (no – a good reason can win)'],bk:'pp.44–45 Language review · booklet pp.4–21 set: accept a different-but-reasoned answer (exact page not noted)',
 note:'ODD ONE OUT (4 min). Our reasons are on screen; the SB answer key may list them differently – a reasoned alternative scores.'},
{stage:'VOCABULARY · SB p.84 · c–d',title:'Definition race',mode:'Teams',min:5,page:84,ref:'SB p.84 · Vocabulary c–d',
 who:'Two teams',make:'13 words',steps:['Read the definition (or the sentence).','Say the word – first letters are given in d.','First correct team = 1 point.'],
 model:'to look at sth or sb for a long time → stare',
 body:qa([['to bite food into small pieces in your mouth','chew'],['to rub your skin with your nails','scratch'],['to make a serious, angry or worried expression','frown'],['to find a way of entering sb\'s computer','hack'],['to demand money from sb by threatening to tell a secret about them','blackmail'],['to give sb money so that they help you (especially if it\'s dishonest)','bribe'],['to leave your job (especially in newspaper headlines)','quit'],['The Sunday Times TV cr___ wrote a very negative review.','critic'],['This paper always supports the government. It\'s very b___.','biased'],['The journalist\'s report was c___ by the newspaper.','censored'],['My favourite n___ is the woman on the six o\'clock news.','newsreader'],['The article wasn\'t very acc___ – a lot of the facts were wrong.','accurate']],{cols:2}),
 icq:['Do you write or shout the answer? (team says it together)'],bk:'p.55 Vocabulary activities (Quick-fire / Guess my word)',
 note:'RACE (5 min). c3 "stare" is the model. Drill stress: BLACKmail, CRItic, NEWSreader, ACcurate.'},
{stage:'PRONUNCIATION · SB p.85',title:'Different sound? Stress?',mode:'Pairs',min:4,page:85,ref:'SB p.85 · Pronunciation a–b',
 who:'Pairs',make:'5 odd words + 5 stressed syllables',steps:['Say each word aloud.','Find the word with a different sound.','Then: which syllable is stressed?'],
 model:'/aʊ/: elbow · frown · eyebrows · vow → elbow (/əʊ/)',
 body:qa([['/h/: honest · heart · hip · hack','honest (silent h)'],['/ɔː/: fraud · caught · warn · journalist','journalist'],['/ʌ/: lungs · touch · shoulder · smuggle','shoulder'],['/juː/: argue · refuse · news · jury','jury'],['Stress: realize · blackmail · vandalism · commentator · objective','REalize · BLACKmail · VANdalism · COMmentator · obJECtive']],{stack:true}),
 icq:['Are you saying the words or only reading them? (saying them)'],bk:'pp.24–29 Sounds of English + word stress · p.41 choral then individual',
 note:'PRONUNCIATION (4 min). Check against the SB key if your edition marks “realize” differently.'},
{stage:'READING · SB p.85 · a',title:'What is a web sleuth?',mode:'Pairs',min:3,page:85,ref:'SB p.85 · Can you understand this text? a',
 who:'Pairs',make:'a definition in your own words',steps:['Look at the title: Solving crimes from the bedroom.','Guess: what is a web sleuth?','Read once quickly and check.'],
 model:'A web sleuth is someone who…',
 body:qa([['What is a web sleuth?','an amateur / citizen detective who tries to solve crimes online (looking at clues, police reports, online tips)']],{stack:true})+'<details style="margin-top:10px"><summary><b>📖 Show the text (SB p.85)</b></summary>'+TXT+'</details>',
 icq:['Do you read slowly or quickly the first time? (quickly)'],bk:'p.17 Predict the content · p.11 scanning',
 note:'GIST (3 min).'},
{stage:'READING · SB p.85 · b',title:'Put the phrases back',mode:'Alone, then pairs',min:6,page:85,ref:'SB p.85 · Can you understand this text? b',
 who:'Alone, then check in pairs',make:'gaps 1–6 = A–F',steps:['Read phrases A–F.','Read the text again. Put one phrase in each gap.','Compare with your partner: which words helped you?'],
 model:'“…a community of citizen-detectives who (1) ___” → needs a verb: B are fascinated with crime…',
 body:boxes([{c:'y',h:'Phrases A–F – one per gap',html:'<p>A any information is obviously welcome</p><p>B are fascinated with crime and missing persons</p><p>C there\'s still a debate about whether amateur sleuthing is good or bad</p><p>D the police have come to the site for help</p><p>E these instances aren\'t very common</p><p>F she never looked back</p>'}])+qa([['Gap 1','B'],['Gap 2','F'],['Gap 3','D'],['Gap 4','E'],['Gap 5','A'],['Gap 6','C']],{cols:3})+'<details style="margin-top:10px"><summary><b>📖 Show the text (SB p.85)</b></summary>'+TXT+'</details>',
 icq:['How many times do you use each phrase? (once)','Alone first or with a partner? (alone)'],bk:'pp.12–13 Reading support – look at the words before and after each gap · p.40 pairs explain their clues',
 note:'GAPS (6 min). Key worked out from the text (TG not on file): 1B 2F 3D 4E 5A 6C. Clues: 4 "but she admits that…" → E; 5 "resources are limited, so…" → A.\nDiscuss: would you be a web sleuth? Is it fair to families like Karen\'s?'},
{stage:'LISTENING · SB p.85 · 8.19',title:'Can you understand these people?',mode:'Alone',min:6,page:85,ref:'SB p.85 · Can you understand these people? · audio/video 8.19',
 who:'Alone',make:'a, b or c for 1–4',steps:['Read the 4 questions first.','Listen / watch (8.19). Choose a, b or c.','Listen again and check with your partner.'],
 model:'1 Melanie… a / b / c → choose ONE letter.',
 body:warn('Play 8.19 from the class audio / Revise and Check video. The key is not in our files – check with the TG.')+qa([['Melanie… a argues with her sister about housework · b always wins arguments with her sister · c hates arguing with her sister'],['When Erica acted in A Woman\'s Worth she… a felt nervous because her family were in the audience · b played a woman who was afraid of marriage · c played a woman who had problems with her boyfriend'],['Hugo witnessed a crime where the criminal… a was arrested · b escaped · c was injured'],['Diarmuid… a is sceptical about what he reads in the news · b gets his news mainly from newspaper apps · c is only really interested in sports news']],{stack:true}),
 icq:['How many letters for each question? (one)'],bk:'p.17 Active listening – read questions first, listen for key words',
 note:'LISTENING (6 min). ⚠ Answers deliberately NOT on screen (not verified). Check in the Teacher\'s Guide / play again and agree as a class.'},
{stage:'SPEAKING · finish high',title:'Hot seat: is it ever OK…?',mode:'Groups of 3–4',min:7,ref:'Recycles 7A–8B',
 who:'Groups of 3–4',make:'a group answer + 2 reasons',steps:['One student picks a question.','Everyone answers with ONE reason. Use the language from Files 7–8.','Listeners: catch one past modal or reporting verb.','Agree a group answer and tell the class.'],
 model:'“Citizen-detectives shouldn\'t have posted those claims – they might have ruined his life.”',
 body:qa([['Should web sleuths be allowed to post their theories online?'],['Is it ever OK for a newspaper to be biased?'],['What should the punishment be for hacking someone\'s phone?'],['Have you ever believed a fake news story? What should you have done?']],{stack:true}),
 icq:['How many reasons each? (one)','What do listeners catch? (a past modal or reporting verb)'],bk:'p.18–19 Speaking ideas (My topic is the most interesting one) · p.17 listener task · pp.38–39 delayed feedback',
 note:'SPEAKING (7 min). Monitor from behind; feed back 2 good sentences + 2 corrections at the end.'},
{stage:'EXIT · HOMEWORK',title:'Score yourself',mode:'Alone',min:2,ref:'Workbook Files 7–8 revision',
 who:'Alone',make:'a score out of 5',steps:['Give yourself a score 1–5 for: grammar · vocabulary · pronunciation · reading · listening.','Circle your lowest – that is your homework focus.'],
 model:'grammar 4 · vocabulary 3 · pronunciation 5 · reading 4 · listening 2 → listening',
 body:boxes([{h:'Homework',html:'<p>Workbook: Files 7–8 revision pages.</p><p>Redo every SB p.84 item you got wrong.</p>'}]),
 icq:['Is the score for your partner or for you? (you)'],bk:'booklet pp.4–21 set – silent reflection (exact page not noted)',
 note:'EXIT (2 min). Next: File 9.'}
]});
