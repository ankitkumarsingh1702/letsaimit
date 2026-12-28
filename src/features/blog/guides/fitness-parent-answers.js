// Family examples and trial questions, separate from the coach’s session plan.
const programme = {
  path: '/programme/',
  linkLabel: 'Explore football, basketball and fitness in Bengaluru',
  trialLabel: 'Request a free first session',
  callLabel: 'Call about a first session',
  sport: 'Not sure',
  closing: true,
};

export const fitnessParentAnswers = [
  {
    id: 'kids-running-classes-bangalore',
    page: 'blog-kids-running-classes-bangalore',
    path: '/blogs/kids-running-classes-bangalore/',
    title: 'Running Classes for Kids in Bangalore: Track or Team Sport?',
    description: 'Choose between a running club, athletics coaching and team sport in Bengaluru. Use three practice examples and a trial scorecard before signing up.',
    summary: 'A child who loves chasing a pass may hate running laps. Find the kind of running they want to come back to.',
    category: 'Choosing coaching',
    publishedAt: '2026-12-28',
    author: 'LetsAimIt team',
    image: {
      file: 'Initial_days_of_kids_training.jpg',
      alt: 'Children warming up together outdoors with Coach Dhiraj in Frisco, Texas',
      caption: 'An outdoor warm-up from Coach Dhiraj’s youth sessions in Frisco, Texas.',
    },
    intro: 'Choose a running class if your child wants to practise starts, pace or a particular race. Choose football or basketball if they enjoy running to get free, help a teammate or reach a ball. If you are unsure, watch what they ask to do again at the end of a trial. “Can we do the relay again?” is a better clue than who finished first.',
    coachingCta: {
      ...programme,
      heading: 'Does your child like running after a ball?',
      description: 'At LetsAimIt, children aged 5–14 run as part of football and basketball. For a free first session, confirm the group, time and entry at Nambiar Ellegenza or Nambiar Bellezea. For track coaching, look for a dedicated athletics group.',
    },
    sections: [
      {
        id: 'what-did-they-enjoy',
        heading: 'Which part of sports day would they repeat?',
        paragraphs: [
          'Imagine two children who both ran the relay. One remembers the first few steps and wants another go at the start. The other describes the moment a classmate shouted their name and they knew it was their turn. The first might enjoy an athletics session. The second might prefer a game where they are always looking for someone.',
          'Ask your child to draw the bit they would do again. A curved line around the ground, four friends in a row and a ball heading into space suggest three quite different ways to spend Saturday morning. Bring the drawing to the trial and ask when that part happens.',
        ],
      },
      {
        id: 'compare-running-options',
        heading: 'What does each group actually practise?',
        paragraphs: [
          'Names on a signboard can be misleading. A running club may organise social outings, while an athletics group may rotate through running, jumping and throwing. Ask for an example from the last beginner session. Here are three ways an instructor might answer.',
        ],
        table: {
          caption: 'Match the child’s favourite moment to a question for the instructor',
          headers: ['Your child says', 'Try watching', 'Ask at the trial'],
          rows: [
            ['“I want to start faster.”', 'A coached sprint group', 'Can a beginner practise a start and get individual feedback?'],
            ['“I like going around the park with someone.”', 'A supervised junior running group', 'Who stays with a child who chooses to walk part of the route?'],
            ['“I love beating my friend to a pass.”', 'A small football or basketball game', 'Will children get turns moving into open space without the ball?'],
          ],
        },
      },
      {
        id: 'running-trial-scorecard',
        heading: 'A scorecard for the actual journey and class',
        paragraphs: [
          'Try the journey at the hour of the proposed class. For a school-day batch in Bengaluru, include the trip from the bus drop, the wait at the community gate and the walk to the ground. A route that fits on Sunday morning can swallow the whole gap before a weekday class.',
          'On paper, make three columns headed “Saw it”, “Ask again” and “Would try again”. Put the following observations in the first two columns and leave the last one for your child.',
        ],
        bullets: [
          'An adult checked the route and explained where the group would meet again.',
          'A slower child could shorten a turn and still join the next activity.',
          'Children had time for water and recovery between efforts.',
          'The coach could explain what happens when heavy rain closes the ground.',
        ],
      },
      {
        id: 'one-running-question',
        heading: 'What if a school race is coming up?',
        paragraphs: [
          'Bring the actual event notice. A short straight sprint, a relay exchange and a longer run call for different practice. If the event is a relay, ask the school which handover rules the children will use. A group game may be great fun and still leave that question unanswered.',
          'Avoid suddenly adding daily hard runs before the event. Count school PE and club games when you talk about the week with the instructor. Stop for pain or a limp and get advice from your child’s clinician before resuming if concerned.',
        ],
      },
    ],
    faq: [
      { id: 'faq-running-distance', question: 'How far should a beginner run at their first class?', answer: 'There is no set first-day distance for every child. Ask to see the short route, the walking option and the point where an adult regroups the children.' },
      { id: 'faq-running-race', question: 'Can my child try running without entering a race?', answer: 'Ask if the group has a recreational option and whether meets are optional. A child who enjoys running with friends may have little interest in timed events.' },
      { id: 'faq-running-bangalore', question: 'Does LetsAimIt run an athletics academy in Bangalore?', answer: 'LetsAimIt offers community football and basketball with fitness built into play. A family looking specifically for track starts, race preparation or distance coaching should ask a specialist athletics provider.' },
      { id: 'faq-running-fee', question: 'What should I confirm before paying a monthly fee?', answer: 'Get the class dates, cancellation policy, facility entry arrangements and any separate meet or kit charges in writing. Check whether an adult needs to stay for the session.' },
    ],
    reading: [
      { label: 'How to judge supervision in a children’s strength class', url: '/blogs/strength-training-for-kids/' },
      { label: 'Three agility games for a child who likes chasing a pass', url: '/blogs/agility-drills-for-kids/' },
      { label: 'American Academy of Pediatrics: running and injury prevention', url: 'https://www.healthychildren.org/English/healthy-living/sports/Pages/Running.aspx' },
      { label: 'How to try running and stopping games with a younger child', url: '/blogs/running-stopping-games-for-kids/' },
      { label: 'How to compare fitness programmes for kids in Bangalore', url: '/blogs/kids-fitness-programmes-bangalore/' },
    ],
    related: ['agility-drills-for-kids', 'watching-kids-sports-trial-parent-checklist', 'balancing-sport-and-school'],
  },
  {
    id: 'agility-drills-for-kids',
    page: 'blog-agility-drills-for-kids',
    path: '/blogs/agility-drills-for-kids/',
    title: 'Agility Drills for Kids: Three Games Without a Ladder',
    description: 'Try three no-ladder agility drills for kids. Use coloured gates, a changing pass and a make-believe shop to practise reading a cue and choosing a route.',
    summary: 'Turn two chalk marks into a choice. Let your child read a signal, pick a route and sometimes fool the adult.',
    category: 'Learning the game',
    publishedAt: '2026-12-28',
    author: 'LetsAimIt team',
    image: {
      file: 'Evening_Sessions.jpg',
      alt: 'Young football players practising outdoors during an evening session in Frisco, Texas',
      caption: 'Evening football practice in Frisco, Texas. The three family games below use a much smaller space.',
    },
    intro: 'For a simple agility drill, mark two wide gates, show a colour and let your child choose the matching route. Start at a walk. Once the route is familiar, let the child decide which gate you use. A ladder can teach a step pattern, but an unexpected choice gives the player a reason to look up.',
    coachingCta: {
      ...programme,
      heading: 'See how children make decisions during a game',
      description: 'Ask how a beginner finds space in a football or basketball group. LetsAimIt coaches ages 5–14 in Bengaluru at Nambiar Bellezea and Nambiar Ellegenza. Confirm access and your free first session with the team.',
    },
    sections: [
      {
        id: 'two-gates',
        heading: 'How do you set up a two-gate agility game?',
        paragraphs: [
          'Find a flat, dry play area away from parking ramps, swings and passing traffic. Draw two wide openings in chalk, one to the left and one to the right, with a generous clear area beyond each. Mark a starting spot facing both gates. Walk through each opening together before introducing a choice.',
          'Stand outside the routes and hold up a coloured card while your child is still at the start. They choose the gate, walk through and take a wide loop back when the route is clear. If the colours are hard to tell apart, use a circle and a star instead. Keep the chosen gate open for the whole turn.',
        ],
      },
      {
        id: 'three-agility-games',
        heading: 'Three games that change what your child has to notice',
        paragraphs: [
          'Each game has a different clue. The first uses a picture, the second a moving ball, the third a spoken order. Let one person move at a time. Play only where the child can slow down comfortably, with an adult watching the full route.',
        ],
        table: {
          caption: 'Pick one cue and one job for the next turn',
          headers: ['Game', 'How to play', 'Let the child lead'],
          rows: [
            ['Post office', 'Show a shape. The child delivers an imaginary letter through the matching gate.', 'Draw a new stamp and send the adult to its gate.'],
            ['Meet the pass', 'Gently roll a soft ball towards one gate. The player watches its path and walks to meet it beyond the gate.', 'Pick the gate and roll for the adult. Allow the ball to go past if it is out of reach.'],
            ['Fruit shop', 'Name one gate mango and the other guava. Call an order, then walk through the matching stall.', 'Open a third stall if there is space, or rename the fruit.'],
          ],
        },
      },
      {
        id: 'observe-agility',
        heading: 'One change to try when a child guesses the route',
        paragraphs: [
          'Suppose you show a star but your child is already halfway through the circle. Try holding up the card and asking them to point before setting off. If they point correctly but walk to the other gate, keep the card visible as they travel. If they mix up the pictures while standing still, put the matching card next to the gate.',
          'These are three different puzzles. Timing the run would give you one number and hide which puzzle needed attention. A useful sign of progress is a child who pauses, finds the new target and steers towards it without another instruction.',
        ],
      },
      {
        id: 'transfer-to-a-game',
        heading: 'Where would this show up in football or basketball?',
        paragraphs: [
          'On a football pitch, a teammate may have turned away from the left side. On a basketball court, another player might already occupy the space under the basket. Ask your child, “Where else could you go so your friend can see you?” Try drawing the two options on paper after play.',
          'An older player can invent a gate that represents an open passing lane. A younger player might simply enjoy calling out fruit. Leave out the ball if it distracts from choosing. Pause if the surface becomes slippery or your child is tired, uncomfortable or wants to stop.',
        ],
      },
    ],
    faq: [
      { id: 'faq-agility-kit', question: 'Do children need an agility ladder or cones?', answer: 'No. Two visible openings and a signal are enough for these games. Keep loose objects out of the route and use flat markings where permitted.' },
      { id: 'faq-agility-speed', question: 'What is the difference between agility and straight-line speed?', answer: 'Straight-line speed describes how quickly a child covers a straight route. Agility involves changing body position or direction. In these games the child also has to recognise a cue before choosing where to go.' },
      { id: 'faq-agility-indoors', question: 'Can children play these games inside a flat?', answer: 'If there is little room, stay in one place and point to the matching target or use a seated reach. Save the travelling game for a clear area with space to slow down.' },
      { id: 'faq-agility-siblings', question: 'How can two siblings play without racing?', answer: 'One chooses the cue and one takes the route. Swap roles, letting each child pick a comfortable pace. Keep the finish area clear before changing players.' },
    ],
    reading: [
      { label: 'How to choose a running group for kids in Bangalore', url: '/blogs/kids-running-classes-bangalore/' },
      { label: 'Australian Sports Commission: how agility develops', url: 'https://www.ausport.gov.au/physical_literacy/physical/framework/agility' },
      { label: 'Australian Sports Commission: Number Change, a group reaction game', url: 'https://www.ausport.gov.au/schools/resource-hub/playing-for-life/number-change' },
      { label: 'Ball games with a partner', url: '/blogs/catching-throwing-games-for-kids/' },
      { label: 'Move together with siblings of different ages', url: '/blogs/movement-games-siblings-different-ages/' },
    ],
    related: ['kids-running-classes-bangalore', 'balance-coordination-games-kids', 'basketball-dribbling-drills-for-beginners'],
  },
  {
    id: 'strength-training-for-kids',
    page: 'blog-strength-training-for-kids',
    path: '/blogs/strength-training-for-kids/',
    title: 'Strength Training for Kids: What Age Can They Start?',
    description: 'Can kids do strength training? Learn how to judge readiness, compare two sample sessions and ask a coach about supervision before introducing weights.',
    summary: 'What to look for between a coach demonstrating a movement and a child picking up a weight.',
    category: 'For parents',
    publishedAt: '2026-12-28',
    author: 'LetsAimIt team',
    image: {
      file: 'editorial-practice-progress.png',
      illustration: true,
      alt: 'Illustration of a player comparing practice attempts and talking with a coach',
      caption: 'A conversation about technique is a good place to start when comparing youth exercise programmes.',
    },
    intro: 'Children can build strength through ordinary play before they are ready for a formal training programme. For supervised resistance training, ask whether your child can listen to a cue, copy a movement, stop on request and speak up when something hurts. A birthday alone cannot tell you whether a particular exercise, load or group is suitable.',
    coachingCta: {
      ...programme,
      heading: 'Looking for fitness through team games in Bengaluru?',
      description: 'LetsAimIt includes movement and fitness in football and basketball for ages 5–14 at Nambiar Bellezea and Nambiar Ellegenza. Confirm the group and free first session. For a prescribed resistance plan, consult a qualified youth strength professional.',
    },
    sections: [
      {
        id: 'strength-play-or-programme',
        heading: 'What counts as strength training for a child?',
        paragraphs: [
          'Climbing on suitable playground equipment with supervision can involve pulling against body weight. A structured class might use a bodyweight exercise, a resistance band or a weight with a specific technique goal. Both can involve muscle effort. Only the second example requires a coach to choose a load, watch a planned exercise and decide how to progress it.',
          'A child who loves climbing may dislike following a series of gym instructions. If you are comparing physical training for kids in Bangalore, ask for a demonstration of the first task a beginner would actually try. Watch whether the coach can see each child and offer a simpler version immediately.',
        ],
      },
      {
        id: 'readiness-observations',
        heading: 'What should a parent look for at ages 5, 8 or 13?',
        paragraphs: [
          'Use these examples to frame a conversation. A five-year-old might copy a playful shape for a moment and then invent their own game. An eight-year-old might enjoy a short sequence with a coach. A thirteen-year-old starting a new sport still deserves a demonstration, even in a group that knows the routine.',
        ],
        table: {
          caption: 'A readiness check before adding resistance',
          headers: ['What you see', 'Ask the instructor', 'A useful answer includes'],
          rows: [
            ['The child loses the instruction halfway through.', 'Can you show one part at a time?', 'One demonstration, a turn to copy and a pause to check understanding.'],
            ['One child finishes long before the group.', 'Who watches the next attempt?', 'A named adult, a clear waiting area and no unsupervised use of equipment.'],
            ['The last few attempts look hurried.', 'What makes you stop the set?', 'A pause when technique changes, even with turns left on the plan.'],
            ['The group is moving to heavier equipment.', 'What if my child wants to stay here?', 'Permission to keep a manageable task or finish without matching friends.'],
          ],
        },
      },
      {
        id: 'two-coach-responses',
        heading: 'Two ways a coach might respond to the same mistake',
        paragraphs: [
          'Imagine your child rushes through a movement and cannot repeat it comfortably. One instructor calls out the remaining count from across the room. Another comes over, puts the equipment aside, shows the movement without resistance and watches the next attempt. Which one can tell you what changed?',
          'Ask the instructor to explain how they choose equipment for a smaller child, how the group warms up and who handles a complaint of pain. The American Academy of Pediatrics emphasises supervision and learning technique before adding weights. A child should feel free to put equipment down and tell an adult straight away.',
        ],
      },
      {
        id: 'strength-before-signup',
        heading: 'Questions to take to a sports class or gym',
        paragraphs: [
          'Send one practical question before travelling: “My child is new to exercise with equipment. Who teaches the first movement, who watches each turn and what can they do if they prefer to start without weights?” A specific answer helps you decide whether to visit.',
          'Share any relevant medical restrictions privately with the responsible professional. If your child has an existing condition or injury, ask their paediatrician about participation first. Stop activity for pain and seek medical advice. This guide is for comparing supervision and teaching, and does not set a training prescription for an individual child.',
        ],
      },
    ],
    faq: [
      { id: 'faq-strength-readiness', question: 'Can an eight-year-old start strength training?', answer: 'Some children can follow instructions and practise simple movements under close supervision at eight. Check readiness, instructor experience and equipment fit before deciding. A child who wants to stick with active play can do that too.' },
      { id: 'faq-strength-weights', question: 'Do children have to lift weights to build strength?', answer: 'No. Playground climbing and suitable bodyweight movements are examples of activities that use muscle effort. A supervised programme can start with learning the movement without an added load.' },
      { id: 'faq-strength-lift', question: 'Should a child try a maximum lift at a trial?', answer: 'Skip maximum attempts in a beginner trial. Ask the coach to demonstrate a comfortable introductory movement and show how they would adapt it for your child.' },
      { id: 'faq-strength-fee', question: 'Is strength training included in a football or basketball fee?', answer: 'Ask how much time the group spends on movement, game skills and play. LetsAimIt integrates fitness into team sport. Families looking for a dedicated weights programme should confirm that service separately with a qualified provider.' },
    ],
    reading: [
      { label: 'Play a reaction game without buying equipment', url: '/blogs/agility-drills-for-kids/' },
      { label: 'American Academy of Pediatrics: strength training and supervision', url: 'https://www.healthychildren.org/English/healthy-living/sports/Pages/Strength-Training.aspx' },
      { label: 'CDC: examples of muscle-strengthening activity for children and teens', url: 'https://www.cdc.gov/physical-activity-basics/adding-children-adolescents/what-counts.html' },
      { label: 'Compare personal training and group sport for kids', url: '/blogs/personal-trainer-and-physical-training-for-kids-bangalore/' },
      { label: 'Print a children’s sports safety checklist', url: '/resources/kids-sports-safety-checklist/' },
    ],
    related: ['kids-fitness-programmes-bangalore', 'checking-kids-football-coach-certificates', 'agility-drills-for-kids'],
  },
];
