const firstVisit = {
  file: 'editorial-basketball-start.png',
  illustration: true,
  alt: 'Illustrated steps for a first basketball session, from meeting the coach to talking afterwards',
  caption: 'LetsAimIt illustration of a first visit. Confirm the arrangements for your own group.',
};

const skills = {
  file: 'editorial-basketball-skills.png',
  illustration: true,
  alt: 'Illustration of basketball dribbling, passing, footwork and shooting',
  caption: 'Four skills a beginner can explore with a basketball coach.',
};

const basketballTrial = {
  path: '/bengaluru/basketball-coaching/',
  linkLabel: 'See basketball coaching locations and trial details',
  trialLabel: 'Request a free basketball trial',
  callLabel: 'Call about a basketball session',
  sport: 'Basketball',
  closing: true,
};

export const basketballParentAnswers = [
  {
    id: 'basketball-coaching-fees-for-kids-bangalore',
    page: 'blog-basketball-coaching-fees-for-kids-bangalore',
    path: '/blogs/basketball-coaching-fees-for-kids-bangalore/',
    title: 'Basketball Coaching Fees for Kids in Bangalore: A Cost Guide',
    description: 'Compare basketball fees in Bangalore with a worked ₹ example, a cost-per-class formula and questions about kit, missed classes and trial terms.',
    summary: 'A lower monthly quote can cost more per visit. Compare two example plans using the days your family can actually attend.',
    category: 'Choosing coaching',
    publishedAt: '2026-12-28',
    author: 'LetsAimIt team',
    image: firstVisit,
    intro: 'To compare basketball coaching fees for kids in Bangalore, divide the total cost of the plan by the number of classes your child can attend. Include compulsory extras and the trip to the court. At LetsAimIt, the first session is free after confirmation. Ask for the current monthly fee for your chosen community and batch before paid enrolment.',
    coachingCta: {
      ...basketballTrial,
      heading: 'Ask for a quote for your child’s group',
      description: 'For ages 5–14, tell us whether Nambiar Ellegenza off Sarjapur Road or Nambiar Bellezea near Chandapura suits your journey. Confirm the instructor, batch time and community entry before travelling.',
      callLabel: 'Call about basketball fees',
    },
    sections: [
      {
        id: 'cost-per-class',
        heading: 'Which plan costs less if you can only go on Saturdays?',
        paragraphs: [
          'Imagine a child whose school bus gets home too late for the Wednesday class. A family comparing a Wednesday and Saturday batch with a weekend-only option might count eight classes on the timetable. Only four actually fit. The numbers below are made up for this example. They do not represent LetsAimIt fees or Bengaluru market rates.',
        ],
        table: {
          caption: 'Two hypothetical quotes for the same four-week period, with no extras',
          headers: ['Example plan', 'Total fee', 'Classes attended', 'Cost per visit'],
          rows: [
            ['A: Wednesdays and Saturdays', '₹2,400', '8 if both days work', '₹300'],
            ['A: same plan, Wednesdays missed', '₹2,400', '4 Saturdays', '₹600'],
            ['B: Saturdays only', '₹1,600', '4 Saturdays', '₹400'],
          ],
        },
      },
      {
        id: 'calculate-the-real-cost',
        heading: 'How do I calculate my own cost per class?',
        paragraphs: [
          'Write the dates down first. Cross out school events, holidays and days you cannot make pickup. Count a replacement class only if the provider confirms it and you can get there. Then add tuition, required purchases and travel for those visits. Divide that total by the remaining dates.',
          'For example, add a compulsory ₹400 kit and four ₹100 return journeys to Plan B. Your first four visits now cost ₹2,400 in total, or ₹600 each. If the same kit lasts into the next four-week block, that block costs ₹500 per visit with the same travel and tuition. Keep the first payment and repeat cost on separate lines.',
        ],
      },
      {
        id: 'ask-for-a-written-quote',
        heading: 'What should I ask a basketball academy before paying?',
        paragraphs: [
          'Here is a message you can use. “We can attend on these days. Could you send the exact dates, session length, amount payable now and the renewal amount? Please include any registration, court, uniform or equipment charges. If a class is cancelled, what happens to that session? What if we miss it ourselves?”',
          'For a multi-month offer, ask when the plan expires and what happens to unused sessions if you change batch or move home. A pause may extend the end date without moving a class to a time you can use. Check those dates against your school calendar before choosing a longer commitment.',
        ],
      },
      {
        id: 'time-the-journey',
        heading: 'What can we check on the free trial day?',
        paragraphs: [
          'Time the trip from the school drop-off point to the actual court, including the security gate. Check how much of the class your child can join. A ten-minute delay might mean missing the demonstration for the activity they most wanted to try. Ask whether a different group would fit better before paying for the month.',
        ],
      },
    ],
    faq: [
      { id: 'faq-basketball-month', question: 'Does twice a week mean eight paid sessions every month?', answer: 'A weekly schedule alone cannot tell you the billed dates. Ask for the calendar, holiday policy and start date. LetsAimIt runs two sessions a week of 45–60 minutes each.' },
      { id: 'faq-basketball-buy-kit', question: 'Should I buy a ball before the free trial?', answer: 'Ask whether a ball is provided and what shoes the court requires. Borrow suitable equipment if available and check the size your child used before shopping.' },
      { id: 'faq-basketball-access', question: 'Can a family from another society attend?', answer: 'Confirm entry and the meeting point for your chosen community with LetsAimIt before visiting. A nearby address alone does not guarantee access.' },
    ],
    reading: [
      { label: 'How to choose basketball coaching in Bengaluru', url: '/blogs/choosing-basketball-coaching-bengaluru/' },
      { label: 'Check basketball size before buying a ball', url: '/blogs/basketball-size-by-age-for-kids/' },
      { label: 'What to watch during a sports trial', url: '/blogs/watching-kids-sports-trial-parent-checklist/' },
    ],
    related: ['choosing-basketball-coaching-bengaluru', 'basketball-size-by-age-for-kids'],
  },
  {
    id: 'basketball-size-by-age-for-kids',
    page: 'blog-basketball-size-by-age-for-kids',
    path: '/blogs/basketball-size-by-age-for-kids/',
    title: 'Basketball Size by Age for Kids: Size 5, 6 or 7?',
    description: 'Check basketball size and hoop height by age, compare sizes 5, 6 and 7, and try a simple handling check before buying a ball for your child.',
    summary: 'An age chart for ball circumference and rim height, plus a way to check whether the ball works for a child on their usual court.',
    category: 'Getting started',
    publishedAt: '2026-12-28',
    author: 'LetsAimIt team',
    image: skills,
    intro: 'A size 5 basketball is a useful starting point for ages 7–8 and size 6 for ages 9–11 under NBA and USA Basketball youth guidelines. For ages 12–14 those guidelines specify size 6 for girls and size 7 for boys. Before buying, ask which ball your child’s group uses. A Bengaluru school, academy or league may follow different rules.',
    coachingCta: {
      ...basketballTrial,
      heading: 'Check the equipment before you buy',
      description: 'Ask the instructor which ball to bring for a confirmed first session at Nambiar Bellezea or Nambiar Ellegenza, Bengaluru. Check the age group, court access and meeting point with the team.',
    },
    sections: [
      {
        id: 'youth-basketball-size-chart',
        heading: 'What size basketball and hoop go together?',
        paragraphs: [
          'The inches on a basketball label describe the distance all the way round the ball. Rim height is measured from the playing surface to the top of the ring. The chart pairs both because changing the ball alone may still leave a young player trying to reach a very high basket.',
        ],
        table: {
          caption: 'NBA and USA Basketball youth competition recommendations, not local court specifications',
          headers: ['Age', 'Ball size', 'Circumference', 'Rim height'],
          rows: [
            ['7–8 years', '5', '27.5 inches', '8 feet'],
            ['9–11 years', '6', '28.5 inches', '9 feet'],
            ['12–14 years, girls', '6', '28.5 inches', '10 feet'],
            ['12–14 years, boys', '7', '29.5 inches', '10 feet'],
          ],
        },
      },
      {
        id: 'try-two-balls',
        heading: 'Try the same three moves with two different balls',
        paragraphs: [
          'Picture a nine-year-old who can keep a borrowed size 5 close but has to slap a new size 6 to keep it bouncing. Check the inflation against each ball’s own instructions, then compare both in a clear, dry space. Change just the ball. A worn, slippery cover can affect the comparison too.',
        ],
        bullets: [
          'Hold the ball in two hands, lift it to chest height and offer it to a partner. Can the child keep a comfortable grip?',
          'Try a few gentle bounces beside one shoe. Can they gather the ball without chasing it?',
          'Send a short pass to a ready partner. Does the child stay balanced or have to lunge forward?',
        ],
      },
      {
        id: 'fixed-height-basket',
        heading: 'Our apartment has a fixed 10-foot hoop. What can we practise?',
        paragraphs: [
          'If a child has to fling the ball from the hip to reach the rim, drop the scoring target for the day. Try passing to a partner who shows a target with both hands. Let the receiver decide when to move a little farther away. Ask the coach where a lower basket is available for learning a close shot.',
          'Never hang an improvised rim from a gate or ask a child to shoot from a chair. If the court is busy, wait for a clear space away from other games.',
        ],
      },
      {
        id: 'shopping-for-a-first-ball',
        heading: 'Before leaving the sports shop',
        paragraphs: [
          'Look for the size number printed near the valve or on the packaging. Check whether the ball is intended for the surface you use. If two siblings share one ball, let both try it. The older child can use a smaller ball for a partner game and practise separately with the ball their team uses.',
        ],
      },
    ],
    faq: [
      { id: 'faq-size-five-year-old', question: 'What basketball should I buy for a five- or six-year-old?', answer: 'The chart begins at seven. Ask the instructor to show you a light, manageable ball for your child’s activity. Try it before choosing a size for home.' },
      { id: 'faq-size-ten-year-old', question: 'Can a ten-year-old still practise with size 5?', answer: 'Yes, for informal practice if it helps with control. Ask the coach when to introduce the ball used for the group’s games and use the organiser’s specification for matches.' },
      { id: 'faq-size-palm', question: 'Does my child need to palm the ball in one hand?', answer: 'No. A two-hand catch, a controlled bounce and a comfortable pass tell you more about whether a beginner can use that ball.' },
    ],
    reading: [
      { label: 'NBA and USA Basketball: age 7–8 equipment chart (PDF)', url: 'https://youthguidelines.nba.com/assets/7-8_Rules_and_Standards.pdf?v=ae7bc5bd' },
      { label: 'NBA and USA Basketball: age 9–11 equipment chart (PDF)', url: 'https://youthguidelines.nba.com/assets/9-11_Rules_and_Standards.pdf?v=13506bf8' },
      { label: 'NBA and USA Basketball: age 12–14 equipment chart (PDF)', url: 'https://youthguidelines.nba.com/assets/12-14_Rules_and_Standards.pdf?v=432033d5' },
      { label: 'Basketball shooting drills with an adjustable starting distance', url: '/blogs/basketball-shooting-drills-for-kids-bangalore/' },
      { label: 'Three dribbling drills without a hoop', url: '/blogs/basketball-dribbling-drills-for-beginners/' },
      { label: 'How to compare basketball fees and kit costs', url: '/blogs/basketball-coaching-fees-for-kids-bangalore/' },
    ],
    related: ['basketball-dribbling-drills-for-beginners', 'basketball-shooting-drills-for-kids-bangalore'],
  },
  {
    id: 'basketball-dribbling-drills-for-beginners',
    page: 'blog-basketball-dribbling-drills-for-beginners',
    path: '/blogs/basketball-dribbling-drills-for-beginners/',
    title: '3 Basketball Dribbling Drills for Kids Without a Hoop',
    description: 'Learn to dribble a basketball with three beginner games for kids. Try a bounce beside the shoe, a hand signal and a choice between two gates.',
    summary: 'A parent can play the part of a signpost, a traffic light or a teammate. The child learns to look up while keeping the ball within reach.',
    category: 'Learning the game',
    publishedAt: '2026-12-28',
    author: 'LetsAimIt team',
    image: skills,
    intro: 'To teach a beginner to dribble a basketball, start beside one shoe. Push the ball down with one hand, feel it return to the fingers and try to keep it below the waist. Once that bounce stays close, give the child something worth looking up for. These three games need one ball, a clear patch of court and a willing partner for the last two.',
    coachingCta: {
      ...basketballTrial,
      heading: 'Ready to try ball handling with teammates?',
      description: 'LetsAimIt offers basketball groups for ages 5–14 in Bengaluru. Ask about a suitable beginner batch at Nambiar Bellezea or Nambiar Ellegenza and confirm the instructor, time and entry before you visit.',
    },
    sections: [
      {
        id: 'dribble-by-the-shoe',
        heading: '1. Can the ball find the same spot twice?',
        paragraphs: [
          'Choose a dry, level court with room for a stray bounce. Find a mark just outside and a little ahead of the right shoe. With feet comfortably apart and knees soft, try one right-hand bounce onto the mark. Catch the return. The child can look down to find the spot at first.',
          'Next, try guiding the rebound straight into another bounce. Keep the hand above the ball and the fingers relaxed. See how quietly the feet can stay in place. Gather the ball, take a break and start a fresh turn on the left side with the left hand. Use a separate mark so the ball need not cross the toes.',
        ],
      },
      {
        id: 'look-up-and-read',
        heading: '2. Read a partner’s signal while dribbling',
        paragraphs: [
          'Stand in front of the child, clear of the ball. Hold up one or two fingers and keep the signal still until they can glance up and call the number. Then swap roles. When the adult is dribbling, the child decides how long to leave the signal up.',
          'If the bounce escapes every time the signal appears, have the player choose when to look. They can call “show me” once the ball feels steady. For a quieter game, agree that a nod means “I saw it”. Give the child time to finish the bounce before changing the signal.',
        ],
      },
      {
        id: 'choose-a-gate',
        heading: '3. Walk through a gate, then find a pass',
        paragraphs: [
          'Use two wide gaps between existing court markings as gates. Let the child choose a gate and walk towards it while bouncing with one hand. A partner waits beyond the gate, away from the walking line. The child slows down, stops, gathers the ball and sends a gentle pass when the partner is ready.',
          'On the next turn, the partner points to an open gate before the child moves. Later, try showing the choice while the player is still several steps away. Leave enough time to turn gradually. If space is tight, stay still and just name the open gate.',
        ],
        table: {
          caption: 'Choose one adjustment after a difficult bounce',
          headers: ['What you see', 'What to try next'],
          rows: [
            ['Ball hits a shoe', 'Move the bounce spot farther to the side.'],
            ['Ball rises near the chest', 'Use a gentler push and try a lower return.'],
            ['Child runs after the ball', 'Pause, retrieve it safely and return to a stationary bounce.'],
            ['Child stops to see the signal', 'Hold the signal still and let the child choose when to look.'],
          ],
        },
      },
    ],
    faq: [
      { id: 'faq-dribble-without-hoop', question: 'Can a child learn dribbling without a basket or cones?', answer: 'Yes. A clear court and a ball with a predictable bounce are enough. Use a painted line as a guide and leave space around other players.' },
      { id: 'faq-dribble-switch-hands', question: 'Can my child change hands while dribbling?', answer: 'Yes. For a crossover, bounce the ball across to the other hand without catching it. Beginners can first try each hand in separate practice turns.' },
      { id: 'faq-dribble-two-hands', question: 'Why does the coach say “pass” after a two-hand catch?', answer: 'Catching a dribble with both hands ends it. In a game the player can look for a pass or a shot. To practise again, have a partner receive the pass and return it.' },
    ],
    reading: [
      { label: 'Jr. NBA: How to Dribble a Basketball', url: 'https://jr.nba.com/how-to-dribble-a-basketball/' },
      { label: 'What counts as travelling or a double dribble?', url: '/blogs/basketball-travelling-double-dribble-pivot-foot/' },
      { label: 'Basketball size chart for children', url: '/blogs/basketball-size-by-age-for-kids/' },
      { label: 'How to learn basketball from the beginning', url: '/blogs/how-to-learn-basketball-for-beginners-and-kids-bangalore/' },
    ],
    related: ['basketball-travelling-double-dribble-pivot-foot', 'how-to-learn-basketball-for-beginners-and-kids-bangalore'],
  },
  {
    id: 'basketball-travelling-double-dribble-pivot-foot',
    page: 'blog-basketball-travelling-double-dribble-pivot-foot',
    path: '/blogs/basketball-travelling-double-dribble-pivot-foot/',
    title: 'Travelling vs Double Dribble: Basketball Rules for Kids',
    description: 'Spot a travel, a legal pivot and a double dribble in basketball. Four game situations explain when kids can move a foot, start bouncing or pass.',
    summary: 'Freeze a basketball play at the catch. Two questions about the feet and the last bounce help explain the whistle.',
    category: 'Learning the game',
    publishedAt: '2026-12-28',
    author: 'LetsAimIt team',
    image: firstVisit,
    intro: 'Travelling is moving the feet illegally while holding the ball. A typical double dribble happens when a player stops bouncing, holds the ball, then starts dribbling again while still in control. A pivot is a legal turn around one planted foot. The quickest way to tell the calls apart is to ask what happened first: did a foot move too soon, or did the player start bouncing again?',
    coachingCta: {
      ...basketballTrial,
      heading: 'Want to see the footwork demonstrated?',
      description: 'Ask about a beginner basketball group at Nambiar Ellegenza or Nambiar Bellezea in Bengaluru. Share your child’s age and experience and confirm the batch, instructor and community access first.',
    },
    sections: [
      {
        id: 'pivot-while-standing',
        heading: 'Which foot is the pivot foot after a standing catch?',
        paragraphs: [
          'Imagine a child catching a pass while standing with both feet on the court. They lift the right foot to face a teammate. The left is now the pivot foot. They can keep stepping with the right while turning on the same spot with the left. Sliding that left foot across the floor while holding the ball breaks the rule.',
          'To start a dribble, the ball must leave their hands before the pivot foot lifts. To pass or shoot, they may jump off that foot, but the ball must leave their hands before either foot comes back down. Watch the release from the hand. Waiting for the ball to hit the floor can make a perfectly good start look late.',
        ],
      },
      {
        id: 'read-the-whistle',
        heading: 'Was it a travel or a double dribble?',
        paragraphs: [
          'Try these four calls together. Each example starts with the same standing catch. Assume nobody else touches the ball during the play. Cover the middle column and ask the child to be the referee, then replay the action slowly.',
        ],
        table: {
          caption: 'Four calls from a standing catch under FIBA rules',
          headers: ['What happened', 'Call', 'Deciding detail'],
          rows: [
            ['Right foot steps twice around a fixed left foot, then a pass', 'Legal pivot', 'The left foot stayed on its spot.'],
            ['Left pivot foot lifts, then the player releases the first dribble', 'Travelling', 'The foot came up before the release.'],
            ['Player dribbles, catches with both hands and starts bouncing again', 'Double dribble', 'The player had already ended the dribble.'],
            ['Player jumps to pass, changes their mind and lands holding the ball', 'Travelling', 'The player landed before releasing the pass.'],
          ],
        },
      },
      {
        id: 'catch-on-the-move',
        heading: 'Can a player take two steps with the ball?',
        paragraphs: [
          'A moving player who catches a pass can take up to two steps to stop, pass or shoot. The first step is the first foot contact with the floor after gaining control. To begin dribbling from that moving catch, the player must release the ball before the second step. After a moving player ends a dribble, count from the first foot contact after the gather. Up to two steps are available to stop, pass or shoot.',
          'This is why “take two steps whenever you like” confuses beginners. Ask a coach to show a moving catch beside a standing one. Watch just the moment of control on the first demonstration. On the second, count the foot contacts that follow.',
        ],
      },
      {
        id: 'when-a-dribble-ends',
        heading: 'When can a child dribble again?',
        paragraphs: [
          'A dribble ends when the player touches the ball with both hands at once or lets it rest in one or both hands. Under FIBA Article 24, a new dribble is possible after losing control through a genuine shot, an opponent touching the ball, or a pass or fumble that touches another player. Dropping the ball to yourself after stopping does not give you a fresh dribble.',
        ],
      },
    ],
    faq: [
      { id: 'faq-pivot-turns', question: 'Can a child pivot more than once?', answer: 'Yes. They can take several steps with the free foot while the pivot foot stays on its spot. They cannot swap pivot feet while holding the ball.' },
      { id: 'faq-pivot-fumble', question: 'Is losing the ball by accident always a double dribble?', answer: 'No. Accidentally losing and regaining control is a fumble. The referee looks at whether a dribble had ended, who touched the ball and whether a new dribble began.' },
      { id: 'faq-pivot-young-players', question: 'Will a beginner group apply every match rule immediately?', answer: 'Ask the coach which rules the group is practising. These examples use FIBA Articles 24 and 25. A teaching game may pause to demonstrate a movement and let the player try again.' },
    ],
    reading: [
      { label: 'FIBA Official Basketball Rules 2026, Articles 24 and 25 (PDF, pages 29–31)', url: 'https://assets.fiba.basketball/image/upload/documents-corporate-fiba-official-rules-2026-v1-1.pdf#page=29' },
      { label: 'Practise controlling a dribble with three games', url: '/blogs/basketball-dribbling-drills-for-beginners/' },
      { label: 'Beginner basketball skills and first decisions', url: '/blogs/beginner-basketball-skills/' },
      { label: 'A first basketball session for children', url: '/blogs/first-basketball-session/' },
    ],
    related: ['basketball-dribbling-drills-for-beginners', 'beginner-basketball-skills'],
  },
];
