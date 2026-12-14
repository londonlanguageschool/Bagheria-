const {qa,cards,boxes,chips,video,strip,warn,img,news,match,steps}=LLS.H;
const TED='anthony_goldbloom_the_jobs_we_ll_lose_to_machines_and_the_ones_we_won_t';
const lx=(w,g)=>`<span class="lx" data-g="${g}">${w}</span>`;
LLS.start({theme:'pro',conv:{student:'Giovanni',n:1},code:'TALK 1',title:'Will a robot take your job?',book:'B2 Conversation · 1-to-1 · Technology & work · 60 min',slides:[

{stage:'Lesson 1 · Technology & work',title:'Will a robot take your job?',mode:'1-to-1',min:3,
 inst:'Look at the photo. In 30 seconds: what is happening, and how do you feel about it?',
 body:boxes([{h:'Today you will…',html:'<p>🎬 watch a short TED talk about jobs and machines</p><p>🔑 learn 10 key expressions to talk about work and technology</p><p>⚖️ compare two pictures and give balanced opinions</p><p>🗣️ argue, agree and disagree – and win a mini-debate</p>'},{h:'First thought',html:'<p>“In 2040, my job will…”</p><p class="r"><i>Example: …still exist, but half of it will be done by software.</i></p>'}]),
 note:'WARM-UP (3 min). Let Giovanni talk freely. Note 2–3 mistakes in the feedback box (slide 11) – don\'t correct yet. Ask: Have you used AI in your research or at home? What for? (Giovanni is a geologist researcher – get him explaining what he actually does, and which parts a machine could do: data analysis, mapping, fieldwork, writing papers.)'},

{stage:'Warm-up · predict',title:'Safe or at risk?',mode:'ranking',min:6,
 inst:'Put these 9 jobs in order: 1 = safest from machines, 9 = most at risk. Explain each choice with a reason.',
 body:chips(['geologist','research scientist','accountant','nurse','translator','teacher','lorry driver','graphic designer','supermarket cashier'])+
 `<div class="lang" style="margin-top:14px"><div><b>Useful language</b>I'd say … is fairly safe because…<br>… is (highly) likely to be automated.<br>There's no way a machine could…</div><div><b>Challenge</b>Which job is <u>not</u> on the list but should be? Why?</div></div>`,
 note:'Push for reasons, not just order. Play devil\'s advocate on 2 choices ("But AI already translates perfectly – doesn\'t it?"). There is no right answer – the video gives a framework to check against.'},

{stage:'Key language · before the video',title:'Words you\'ll hear',mode:'matching',min:7,
 inst:'These words and expressions are in the talk. Tap a word, then its meaning. Then say one true sentence about your own job or city with two of them.',
 body:match([['to automate','to make a machine do work people used to do'],['high-volume tasks','jobs done many, many times'],['repetitive','the same again and again'],['machine learning','computers learning from lots of data'],['to be replaced by','to lose your place to someone/something new'],['novel situations','completely new problems never seen before'],['to be at risk of','to be in danger of'],['to stay ahead of','to keep a step in front of'],['to connect seemingly unrelated ideas','to link things that look different'],['a skill set','all the abilities you have']],{seed:5}),
 note:'Model pronunciation: autOmate (/ˈɔːtəmeɪt/), repEtitive, NOvel. Italian trap: "novel" ≠ "novella" here – it means new/original.'},

{stage:'Video · watch for gist',title:'The jobs we\'ll lose to machines',mode:'video · 4½ min',min:8,
 inst:'Watch the whole talk once. Gist question: According to the speaker, which kind of jobs are SAFE – and which are AT RISK?',
 body:`<div class="vs" style="grid-template-columns:1.6fr 1fr"><div><div style="position:relative;padding-top:56.25%;border-radius:8px;overflow:hidden;background:#000"><iframe src="https://embed.ted.com/talks/${TED}" style="position:absolute;inset:0;width:100%;height:100%;border:0" allow="autoplay; fullscreen; encrypted-media" allowfullscreen title="TED talk"></iframe></div><p style="font-size:.8em;margin:6px 0 0"><a href="https://www.ted.com/talks/${TED}" target="_blank" rel="noopener">Video not playing? Open it on TED.com ↗</a> · Anthony Goldbloom, TED 2016 · subtitles available</p></div>`+
 boxes([{h:'Answer',html:'<p class="r"><b>At risk:</b> frequent, high-volume, repetitive tasks – machines learn from huge amounts of data.</p><p class="r"><b>Safe (for now):</b> work that means dealing with novel situations and connecting ideas in new ways.</p>'}])+`</div>`,
 note:'Turn on English subtitles (cc) if needed. Before playing: "Which of your 3 safest jobs do you think he will mention?" After: compare with slide 2 ranking – did he change his mind?'},

{stage:'Video · detail',title:'Did you catch it?',mode:'listening',min:6,
 inst:'Answer from memory first. Then watch again only if needed. Tap to check each answer.',
 body:qa([['Which branch of AI does he say is behind most of the change?','machine learning'],['An Oxford University study said roughly what proportion of jobs could be automated?','almost one in two (about half)'],['Why are machines good at some tasks?','they learn from huge amounts of data on frequent, high-volume tasks'],['What are humans still better at?','tackling novel situations and linking seemingly unrelated ideas'],['What is his final advice?','“let every day bring you a new challenge” – keep doing new things']],{stack:true}),
 note:'If an answer is close, accept it and recast it with the target words ("Yes – high-volume tasks").'},

{stage:'Reading · a second view',title:'Three workers, one question',mode:'reading',min:7,
 inst:'Read our short article (written by us – not from the video). Tap any highlighted phrase to see what it means. Who is most worried? Who is least? Why?',
 body:`<div class="article"><h4>“Is my job next?” Three workers answer</h4><p class="by">LLS reading · B2 · our own text</p>
 <p><b>Marta, 41, accountant, Palermo.</b> “Five years ago I spent most of my week on ${lx('data entry','typing information into a computer')}. Now software does it in seconds. I haven't lost my job – it has ${lx('shifted','changed direction')}. I spend more time advising clients. But I'm ${lx('under no illusion','I know the hard truth')}: if I don't ${lx('upskill','learn new, better skills')}, someone cheaper and faster will replace me.”</p>
 <p><b>Luca, 29, nurse, Milan.</b> “People say robots will ${lx('take over','take control of')} hospitals. Honestly? A machine can measure your blood pressure, but it can't hold your hand at 3 a.m. Care is about ${lx('trust','believing someone is reliable')}. I feel pretty ${lx('secure','safe, not worried')}.”</p>
 <p><b>Sofia, 34, graphic designer, Turin.</b> “AI can produce a hundred logos in a minute. Clients love that – until they realise none of them actually ${lx('fits their brand','matches who they are as a company')}. My worry isn't being replaced; it's being ${lx('undercut','offered at a lower price than me')}. The work is still there, but the ${lx('rates','prices per job')} keep going down.”</p></div>`+
 boxes([{h:'Answers (one view)',html:'<p class="r">Most worried: probably Sofia (prices) or Marta (must upskill). Least: Luca – care needs trust. Accept any well-argued view.</p>'}]),
 note:'Ask Giovanni to read one paragraph aloud – check stress on "illusion", "upskill", "undercut". Personalise: Which of the three is closest to your situation? Why?'},

{stage:'Language · give balanced opinions',title:'Upgrade your opinion',mode:'language focus',min:6,
 inst:'B2 speakers don\'t just say "I think". Upgrade each sentence using the phrases. Say it aloud, then tap for a model.',
 body:`<div class="lang"><div><b>Giving an opinion</b>I'd argue that… · As I see it,… · I'm convinced that…</div><div><b>Being careful (hedging)</b>It's likely / unlikely that… · There's a good chance that… · To some extent,…</div><div><b>Agreeing / disagreeing politely</b>That's a fair point, but… · I see where you're coming from, however… · I'm not so sure about that.</div></div>`+
 qa([['I think robots will take all the jobs.','There\'s a good chance that robots will take over many jobs, but I\'d argue that new ones will appear.'],['Your idea is wrong.','I see where you\'re coming from, however I\'m not so sure that\'s true.'],['Maybe AI is good for doctors.','To some extent, AI is likely to help doctors diagnose faster.']],{stack:true}),
 note:'Drill the intonation of "That\'s a fair point, but…" (fall on "point", rise on "but"). Italian learners often say "In my opinion I think" – point out it\'s one or the other.'},

{stage:'Compare & contrast · visual prompt',title:'Two checkouts',mode:'speaking · 1 minute each',min:6,
 inst:'Compare the two photos for ONE minute (timer!). Then answer: Which do you prefer and why? Who wins and who loses with the machine?',
 body:`<div class="vs"><figure><img src="https://commons.wikimedia.org/wiki/Special:FilePath/Extra_Coop_supermarket,_Bergen_Storsenter,_Norway_2017-11-01_cashier_checkout_a.jpg?width=900" alt="A cashier at a supermarket checkout"><figcaption>📷 Wikimedia Commons · see credits slide</figcaption></figure><div class="v">vs</div><figure><img src="https://commons.wikimedia.org/wiki/Special:FilePath/Supermarket_self-checkout_EDEKA_E-Center_D%C3%BCrr_Tauberbischofsheim.jpg?width=900" alt="Self-checkout machines in a supermarket"><figcaption>📷 Wikimedia Commons · see credits slide</figcaption></figure></div>`+
 `<div class="lang" style="margin-top:10px"><div><b>Comparing</b>Whereas the first photo shows…, the second… · Both pictures… · One big difference is…</div><div><b>Speculating</b>It looks as if… · He might be… · I'd imagine that…</div></div>`,
 note:'Cambridge-style long turn: 1 minute, don\'t interrupt. Then 30 seconds for you to compare – model the language and let him spot which phrases you used.'},

{stage:'Debate · take a side',title:'Agree or disagree?',mode:'mini-debate',min:7,
 inst:'For each statement, choose your position on the scale. Then defend it for 45 seconds. The teacher will argue the opposite!',
 body:`<p><b>1. Companies that replace workers with AI should pay a special “robot tax”.</b></p><div class="scale"><button>Strongly disagree</button><button>Disagree</button><button>Not sure</button><button>Agree</button><button>Strongly agree</button></div>
 <p><b>2. Schools should teach children to work with AI, not ban it.</b></p><div class="scale"><button>Strongly disagree</button><button>Disagree</button><button>Not sure</button><button>Agree</button><button>Strongly agree</button></div>
 <p><b>3. Within 20 years, AI will make more scientific discoveries than human researchers.</b></p><div class="scale"><button>Strongly disagree</button><button>Disagree</button><button>Not sure</button><button>Agree</button><button>Strongly agree</button></div>`,
 note:'Devil\'s advocate: always take the opposite side, even if you agree. Give a point (tally) each time he uses an expression from slide 7 – aim for 6+. Swap roles for statement 3: he argues the side he disagrees with.'},

{stage:'Game · fluency',title:'Just a minute',mode:'game · 60 seconds',min:4,
 inst:'Talk for 60 seconds on one topic – no long pauses, no repeating the same word, and use at least 3 expressions from today. Start the timer!',
 body:cards([['The job I would give to a robot tomorrow',null],['A job that will never disappear',null],['What a geologist does that no machine can',null],['How AI has changed my daily life',null],['Should we be afraid of AI?',null]])+`<p class="r" style="margin-top:10px"><i>Scoring: 1 point per expression used · lose 1 for a pause over 3 seconds.</i></p>`,
 note:'Classic BBC radio game – keep it light. Teacher has a go too, so he can "challenge" you for hesitation.'},

{stage:'Feedback · upgrade board',title:'Better English',mode:'error correction',min:4,
 inst:'Teacher: type 3–5 things Giovanni said today, then improve them together. Giovanni: try to correct them before the teacher shows the answer.',
 body:`<div class="vs" style="grid-template-columns:1fr 1fr;align-items:start"><div><b>You said…</b><textarea class="ed" placeholder="e.g. I am agree with you"></textarea></div><div><b>Better…</b><textarea class="ed" placeholder="e.g. I agree with you"></textarea></div></div>`,
 note:'Typical Italian errors to listen for: "I am agree", "the 50% of people", "make a question", "depends from", "people is", missing "it" (it\'s possible that…). Praise 2 good things first.'},

{stage:'Wrap-up · homework',title:'Your 10 expressions',mode:'review',min:3,
 inst:'Cover the screen: how many of today\'s expressions can you remember? Then tap to see them all.',
 body:`<p class="r">automate · high-volume tasks · repetitive · machine learning · be replaced by · novel situations · be at risk of · stay ahead of · upskill · undercut</p>`+
 boxes([{h:'Homework',html:'<p>Record a 2-minute voice message: <b>“Will my job exist in 2040?”</b> Use 5 expressions from today and 2 hedging phrases. Send it before the next lesson.</p>'},{h:'Next lesson',html:'<p>Lesson 2 · Morals: <b>Is it ever OK to lie?</b></p>'}]),
 note:'Send the homework by WhatsApp straight after class.'},

{stage:'Credits',title:'Picture & video credits',mode:'',min:0,
 body:`<p style="font-size:.8em">Video: Anthony Goldbloom, “The jobs we'll lose to machines – and the ones we won't”, TED 2016 (ted.com). Photos via Wikimedia Commons: cashier checkout – Extra Coop, Bergen (Commons user, see file page); self-checkout – EDEKA Tauberbischofsheim (Commons user, see file page); opening photo – see caption. Reading text written by London Language School.</p>`,
 note:''}
]});
