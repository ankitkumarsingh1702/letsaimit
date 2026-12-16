// Shared structured data & FAQs for LetsAimIt's free parent/school utility pages.
// Imported by both React components and src/lib/seo.js so visible FAQs and FAQPage
// JSON-LD stay strictly synchronized.

export const ACTIVITY_PLANNER_AGE_BANDS = [
  {
    id: '5-6',
    label: 'Ages 5–6',
    footballBall: 'Size 3 (lightweight youth ball)',
    footballFormat: '4v4 small-sided play (no goalkeepers, no offside)',
    basketballBall: 'Size 4 or Size 5 youth ball (confirm with coach first)',
    basketballFormat: 'Playful ball comfort, stationary fingertip dribbles & lowered/close targets',
    weeklyFocus: 'Balance, running mechanics, stopping safely, joyful ball touches & listening cues',
    sampleWeek: '2× 45–60 min structured coaching + 4× 45 min playful park running, cycling or ball games',
  },
  {
    id: '7-8',
    label: 'Ages 7–8',
    footballBall: 'Size 3 (moving toward Size 4 around age 8)',
    footballFormat: '4v4 to 7v7 small-sided games (U.S. Soccer Grassroots foundation)',
    basketballBall: 'Size 5 (27.5" youth basketball)',
    basketballFormat: 'Controlled dribbling with eyes glancing up, chest/bounce passes & jump stops',
    weeklyFocus: 'Close ball control, two-foot agility, basic passing & sharing space with teammates',
    sampleWeek: '2× 45–60 min structured coaching + 3–4 active evenings (backyard ball play, swimming or cycling)',
  },
  {
    id: '9-10',
    label: 'Ages 9–10',
    footballBall: 'Size 4 (standard junior football)',
    footballFormat: '7v7 small-sided games (introduces basic positions & gradual offside awareness)',
    basketballBall: 'Size 5 (27.5" youth basketball)',
    basketballFormat: '3v3 small-sided spacing, clean pivots, close-range backboard layups & defending with feet',
    weeklyFocus: 'First-touch control, change of direction, short sprints & making simple game decisions',
    sampleWeek: '2× 45–60 min structured coaching + 3 days of 45–60 min active play or cycling + 1 rest/light walk day',
  },
  {
    id: '11-12',
    label: 'Ages 11–12',
    footballBall: 'Size 4 (transitioning to Size 5 around 12–13)',
    footballFormat: '9v9 youth format (wider pitch spacing, teamwork & positional transitions)',
    basketballBall: 'Size 6 (28.5" intermediate basketball)',
    basketballFormat: '3v3 to 5v5 game flow, pass-and-cut movement, balanced form shooting & conditioning',
    weeklyFocus: 'Stamina, speed-agility footwork, bodyweight strength (push-ups/balance) & calm decision-making',
    sampleWeek: '2× 45–60 min structured coaching + 3–4 days active sport/park play + 9–10 hrs nightly sleep',
  },
  {
    id: '13-14',
    label: 'Ages 13–14',
    footballBall: 'Size 5 (full-size football)',
    footballFormat: '9v9 to 11v11 full-field principles (tactical awareness, recovery & endurance)',
    basketballBall: 'Size 6 (28.5" girls & junior boys; confirm batch ball)',
    basketballFormat: 'Structured team defence, transition play, consistent form shooting & court spacing',
    weeklyFocus: 'Sustained aerobic endurance, clean deceleration/injury prevention & independent practice habits',
    sampleWeek: '2× 45–60 min structured coaching + 3–4 days active outdoor games/conditioning + scheduled recovery',
  },
];

export const ACTIVITY_PLANNER_FAQS = [
  {
    id: 'faq-who-60-minutes',
    question: 'How many minutes of physical activity does the WHO recommend for kids aged 5–14?',
    answer: 'The World Health Organization (WHO) recommends that children and adolescents aged 5–17 accumulate at least an average of 60 minutes per day (about 420 minutes or 7 hours per week) of moderate-to-vigorous physical activity, including vigorous aerobic play and bone- and muscle-strengthening movement at least 3 days a week.',
  },
  {
    id: 'faq-right-football-size',
    question: 'Which football size should I buy for my child aged 5–14?',
    answer: 'Under standard youth coaching guidelines, ages 5–7 generally use a Size 3 football, ages 8–12 use a Size 4 football, and ages 13–14 transition to a Size 5 football. Confirm with your child’s coach before buying a new ball.',
  },
  {
    id: 'faq-right-basketball-size',
    question: 'Which basketball size is best for kids learning basketball in Bangalore?',
    answer: 'Beginners aged 5–8 usually start with a lighter Size 4 or Size 5 youth ball, ages 9–11 use a Size 5 (27.5-inch) basketball, and ages 12–14 typically move to a Size 6 (28.5-inch) ball. Avoid handing an adult Size 7 ball to young beginners.',
  },
  {
    id: 'faq-small-sided-formats',
    question: 'Why do U.S. Soccer Grassroots formats use 4v4 and 7v7 instead of 11v11 for young kids?',
    answer: 'Small-sided formats match the pitch and player count to a child’s age so beginners get far more ball touches, passing choices and active movement instead of standing far from play on an adult field.',
  },
  {
    id: 'faq-two-sessions-enough',
    question: 'Are two coaching sessions a week enough for a child’s weekly fitness?',
    answer: 'Two structured 45–60 minute sessions per week provide a strong, sustainable foundation alongside school and homework, especially when combined with ordinary daily play, cycling, walking or society court games on other days.',
  },
  {
    id: 'faq-try-letsaimit-bangalore',
    question: 'Can my child try football or basketball at LetsAimIt in Bengaluru before enrolling?',
    answer: 'Yes. LetsAimIt offers a confirmed free first session for girls and boys aged 5–14 at Nambiar Ellegenza (off Sarjapur Road) and Nambiar Bellezea (near Chandapura, Bengaluru 560099). Request a trial at letsaimit.com/programme/ or message +91 88688 86074.',
  },
];

export const SAFETY_CHECKLIST_WARMUP = [
  ['1. Easy pulse raiser', '2 min', 'Light jog, gentle high knees and heel flicks across a 10–15 m lane', 'Warms muscles gradually without adult fatigue'],
  ['2. Dynamic joint mobility', '1.5 min', 'Arm circles, torso twists, gentle leg swings and ankle rolls', 'Prepares shoulders, hips and ankles for cutting and kicking'],
  ['3. Agility & footwork', '2 min', 'Side shuffles, quick skips, carioca steps and soft two-foot landing stops', 'Teaches balanced deceleration—key for knee and ankle safety'],
  ['4. Playful reaction game', '1.5 min', 'Coach-called colour/number sprints (5–10 m) or freeze-tag balance holds', 'Builds alertness and joyful energy before drills start'],
  ['5. Gentle ball activation', '1 min', 'Soft toe taps or fingertip dribbles before passing or shooting', 'Connects movement warm-up cleanly into skill learning'],
];

export const SAFETY_CHECKLIST_FAQS = [
  {
    id: 'faq-dynamic-vs-static-warmup',
    question: 'Why should kids do an 8-minute dynamic warm-up instead of static stretching before sport?',
    answer: 'Active, playful dynamic warm-ups (jogging, skips, side shuffles and gentle mobility) raise muscle temperature, sharpen balance and reduce drop-off—whereas long static stretches work better calmly after a session.',
  },
  {
    id: 'faq-bangalore-heat-hydration',
    question: 'How should parents prepare kids for Bengaluru summer heat and monsoon sessions?',
    answer: 'Pack a clearly named water bottle for planned water breaks, dress kids in breathable light sports clothes, use sun protection for daytime play, and confirm surface-appropriate non-slip footwear when Bengaluru courts or turf are damp.',
  },
  {
    id: 'faq-shin-guards-footwear',
    question: 'Do 5-to-14-year-olds need shin guards and special football boots from day one?',
    answer: 'Shin guards worn under long socks are essential for football sessions. Before buying football studs or turf boots, ask the coach what playing surface the group uses—trainers or turf shoes are often safer than long studs on hard or artificial courts.',
  },
  {
    id: 'faq-verify-coach-credentials',
    question: 'How can Bengaluru parents or RWAs verify a youth coach’s credentials before joining?',
    answer: 'Ask who leads the actual batch, inspect verifiable coaching and child-safety certificates, and observe a live trial session. At LetsAimIt, founder Coach Dhiraj Mishra displays all four U.S. Soccer certificates (Grassroots 4v4, 9v9, 11v11 and Safe Soccer Cleared, valid through 1 May 2027) publicly at letsaimit.com/coach/—covering football specifically; for basketball batches, ask directly about the basketball instructor.',
  },
  {
    id: 'faq-print-share-schools-rwas',
    question: 'Can Bengaluru schools and gated-community RWAs print or share this safety checklist?',
    answer: 'Yes. Schools, PE departments and residential society sports committees are welcome to print this page (use the Print / Save PDF button) or link to letsaimit.com/resources/kids-sports-safety-checklist/ in parent circulars.',
  },
  {
    id: 'faq-school-rwa-contact-letsaimit',
    question: 'How can a Bengaluru school or gated society contact Coach Dhiraj and LetsAimIt?',
    answer: 'Visit letsaimit.com/schools/ or letsaimit.com/societies/, or call/WhatsApp +91 88688 86074 (daily, 9 am–9 pm IST) to discuss community coaching batches or school PE and football consultancy.',
  },
];
