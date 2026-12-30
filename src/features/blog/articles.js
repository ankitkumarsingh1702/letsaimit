// Original LetsAimIt editorial guides. These are separate from the attributed
// LinkedIn previews in blog-posts.js and do not imply Dhiraj's authorship/review.
import { choosingGuides } from './guides/choosing-guides.js';
import { queryUniverseGuides } from './guides/query-universe-guides.js';
import { learningGuides } from './guides/learning-guides.js';
import { communityGuides } from './guides/community-guides.js';
import { footballPositionsGuide } from './guides/football-positions-guide.js';
import { basketballShootingGuide } from './guides/basketball-shooting-guide.js';
import { dec04CommunityGuides } from './guides/dec04-community-guides.js';
import { dec16TrafficSeoGuides } from './guides/dec16-traffic-seo-guides.js';
import { dec23MovementGuides } from './guides/dec23-movement-guides.js';
import { dec23ParentDecisionGuides } from './guides/dec23-parent-decision-guides.js';
import { basketballParentAnswers } from './guides/basketball-parent-answers.js';
import { footballParentAnswers } from './guides/football-parent-answers.js';
import { fitnessParentAnswers } from './guides/fitness-parent-answers.js';
import { dec30CoachDhirajGuide } from './guides/dec30-coach-dhiraj-guide.js';

const sourcedGuides = [
  ...choosingGuides.slice(0, 1).map(article => ({ ...article, contentSource: 'src/features/blog/guides/choosing-guides.js' })),
  ...dec30CoachDhirajGuide.map(article => ({ ...article, contentSource: 'src/features/blog/guides/dec30-coach-dhiraj-guide.js' })),
  ...basketballParentAnswers.map(article => ({ ...article, contentSource: 'src/features/blog/guides/basketball-parent-answers.js' })),
  ...footballParentAnswers.map(article => ({ ...article, contentSource: 'src/features/blog/guides/football-parent-answers.js' })),
  ...fitnessParentAnswers.map(article => ({ ...article, contentSource: 'src/features/blog/guides/fitness-parent-answers.js' })),
  ...dec23MovementGuides.map(article => ({ ...article, contentSource: 'src/features/blog/guides/dec23-movement-guides.js' })),
  ...dec23ParentDecisionGuides.map(article => ({ ...article, contentSource: 'src/features/blog/guides/dec23-parent-decision-guides.js' })),
  ...dec16TrafficSeoGuides.map(article => ({ ...article, contentSource: 'src/features/blog/guides/dec16-traffic-seo-guides.js' })),
  ...dec04CommunityGuides.map(article => ({ ...article, contentSource: 'src/features/blog/guides/dec04-community-guides.js' })),
  { ...footballPositionsGuide, contentSource: 'src/features/blog/guides/football-positions-guide.js' },
  { ...basketballShootingGuide, contentSource: 'src/features/blog/guides/basketball-shooting-guide.js' },
  ...choosingGuides.slice(1).map(article => ({ ...article, contentSource: 'src/features/blog/guides/choosing-guides.js' })),
  ...queryUniverseGuides.map(article => ({ ...article, contentSource: 'src/features/blog/guides/query-universe-guides.js' })),
  ...learningGuides.map(article => ({ ...article, contentSource: 'src/features/blog/guides/learning-guides.js' })),
  ...communityGuides.map(article => ({ ...article, contentSource: 'src/features/blog/guides/community-guides.js' })),
];

const originalArticles = [
  {
    id: 'first-football-session',
    page: 'blog-first-football-session',
    path: '/blogs/first-football-session/',
    title: 'Your child’s first football session: a parent’s guide',
    description: 'Prepare for a first football session with a simple kit checklist, questions for the coach and practical ways to help a nervous beginner settle in.',
    summary: 'What to bring, what to confirm and how to give a beginner room to find their feet.',
    category: 'Getting started',
    publishedAt: '2026-11-20',
    author: 'LetsAimIt team',
    image: {
      file: 'Initial_days_of_kids_training.jpg',
      alt: 'Children running together during Coach Dhiraj’s football training in Frisco, Texas',
      caption: 'From Coach Dhiraj’s sessions in Frisco, Texas.',
    },
    intro: 'A first football session brings a lot of small unknowns: where to meet, which shoes to wear and whether your child will know anyone. Start with those practical questions. The first visit is a chance to meet the coach, understand the activities and try playing with the group. A little preparation can leave your child more room to explore the session at their own pace.',
    sections: [
      {
        id: 'confirm-the-session',
        heading: 'Confirm the session before you arrive',
        paragraphs: [
          'At LetsAimIt, the first session is free. Request a trial with your chosen sport and community, then wait for confirmation before arriving. Share your child’s age and previous experience so the coach can discuss a suitable group. Football and basketball are available at Nambiar Ellegenza and Nambiar Bellezea in Bengaluru.',
          'The programme is for ages 5–14, with two sessions each week lasting 45–60 minutes. Your days and times depend on the community and age group. Check your group’s confirmed meeting point, start time and contact person. Ask how arrival and collection will work for your visit.',
        ],
      },
      {
        id: 'pack-the-basics',
        heading: 'Pack the basics together',
        paragraphs: [
          'The programme checklist is deliberately short. Let your child help pack, so they know which bottle and belongings are theirs. If you are unsure about footwear, describe the playing surface to the coach before buying anything new. Football kit should suit the session you have actually booked.',
        ],
        bullets: [
          'Comfortable sports clothes and trainers.',
          'Water in a clearly identifiable bottle.',
          'For football, shin guards and footwear suited to the playing surface.',
          'The session confirmation and coach’s contact details for the accompanying adult.',
        ],
      },
      {
        id: 'explain-what-happens',
        heading: 'Explain the shape of the session',
        paragraphs: [
          'LetsAimIt describes its session in three parts: warm up, learn a skill and play together. You can explain those steps in everyday language: first the group gets moving, then it practises something, then it uses the ball together. There is no need to rehearse a list of football terms on the way.',
          'Give your child one practical question to ask if they feel unsure, such as where to put their water or whom to stand beside. Introduce them to the coach when you arrive. Let the coach explain the activity, then agree where you should wait and how your child can reach you if needed.',
        ],
      },
      {
        id: 'make-room-for-a-slow-start',
        heading: 'Make room for a slow start',
        paragraphs: [
          'If your child hangs back, ask what is unclear before offering solutions. They may be looking for the right group, wondering about an instruction or wanting an introduction. Tell the coach what your child has said and discuss a manageable first step. For example, ask whether the coach can show them where the activity begins or introduce them to a teammate.',
          'Keep your own instructions brief. Several adults calling directions can make a new activity harder to follow. Your child can concentrate on the coach’s explanation while you handle the practical details around the session.',
        ],
      },
      {
        id: 'talk-afterwards',
        heading: 'Ask about the experience afterwards',
        paragraphs: [
          'Start with what your child noticed: an activity they tried, someone they met or a part they did not understand. If they want to talk, listen to how the session felt to them. Ask the coach a specific follow-up question about group fit or the next session. Use those conversations to decide together what to try next.',
        ],
      },
    ],
    reading: [
      { label: 'Kids’ football boots, shin guards and kit guide for Bangalore', url: '/blogs/kids-football-kit-and-boots-guide-bangalore/' },
      { label: 'LetsAimIt programme details and trial information', url: '/programme/' },
      { label: 'Coach Dhiraj: Why I started coaching — original LinkedIn post', url: 'https://www.linkedin.com/posts/dhiraj-mishra-20274717_pebl-youthfitness-fitnessforkids-activity-7452423881862168576-EEtb' },
    ],
    related: ['encouragement-without-pressure', 'questions-about-training-preparation'],
  },
  {
    id: 'encouragement-without-pressure',
    page: 'blog-encouragement-without-pressure',
    path: '/blogs/encouragement-without-pressure/',
    title: 'Encouraging your child in sport without adding pressure',
    description: 'Try practical ways to encourage a child in sport: notice effort, listen after a difficult session and make space for the child’s own learning goals.',
    summary: 'A useful conversation after practice begins with listening, not a performance review.',
    category: 'For parents',
    publishedAt: '2026-11-20',
    author: 'LetsAimIt team',
    image: {
      file: 'Defining_Strategy.jpg',
      alt: 'Coach Dhiraj explaining a game to his young players in Frisco, Texas',
      caption: 'A conversation during Coach Dhiraj’s sessions in Frisco, Texas.',
    },
    intro: 'You can care about your child’s progress without making every session feel like a result they owe you. The useful question is what your support sounds like to them. A running commentary, even with good intentions, can leave little room for their own account of the game. These are practical conversation ideas for parents, with examples you can adapt to your child rather than a script you have to follow.',
    sections: [
      {
        id: 'notice-something-specific',
        heading: 'Notice something you actually saw',
        paragraphs: [
          'A broad verdict such as “you were brilliant” gives a child very little to respond to. Try a modest observation instead: you saw them return to the activity after losing the ball, listen to an explanation or make space for a teammate. Keep it accurate. You do not need to turn every moment into praise or pretend a difficult session felt easy.',
          'U.S. Soccer’s positive-environment toolkit encourages adults to recognise effort and progress, and to ask about experiences beyond the score. That is a useful starting point for your own observations. It does not mean finding a positive spin for something your child found upsetting.',
        ],
      },
      {
        id: 'let-them-speak-first',
        heading: 'Let your child tell their version first',
        paragraphs: [
          'What you watched from the side may not be what occupied your child. You may remember a missed shot while they remember finally understanding where to stand. Ask one open question and leave a little room for the answer. If they do not want to talk yet, return to the conversation later rather than filling the silence with corrections.',
          'A few possible openings are below. Choose one, not all three. Follow the part your child chooses to explain, even if it is about a friend or a game rather than the skill you expected them to discuss.',
        ],
        bullets: [
          'Which part would you like to tell me about?',
          'Was there something you understood better today?',
          'Is there anything you want to ask the coach next time?',
        ],
      },
      {
        id: 'after-a-hard-day',
        heading: 'A difficult session does not need an immediate lesson',
        paragraphs: [
          'If your child says the session went badly, ask what happened before deciding why. A problem with an instruction needs a different conversation from feeling left out. You can acknowledge disappointment without agreeing that one mistake defines their ability. Avoid comparing their reaction with a sibling’s or teammate’s.',
          'For a coaching concern, note the specific activity or interaction and discuss it directly with the coach at an appropriate time. Ask your child what they would like the coach to understand. Do not make them manage a disagreement between adults or discuss another child’s performance in the process.',
        ],
      },
      {
        id: 'agree-one-small-next-step',
        heading: 'Agree one small next step, if they want one',
        paragraphs: [
          'A next step can be a question rather than extra practice: asking for a demonstration, checking a rule or finding out how to join a particular activity. If your child wants to practise at home, ask the coach for something appropriate to their group and available space. Avoid attaching a reward to goals scored or demanding a new personal best after every session.',
          'The US Youth Soccer parent-support workshop distinguishes a parent’s support from a coach’s teaching role. Keeping that distinction clear gives you a useful boundary: you can help organise the opportunity without directing every attempt.',
        ],
      },
      {
        id: 'keep-the-relationship-bigger',
        heading: 'Keep room for life outside the session',
        paragraphs: [
          'Your child does not have to produce a detailed training report before the conversation can move on. Talk about ordinary things too. Over several sessions, ask whether they want to return, what they are curious about and what support would help. Their answer may change. Staying interested means being willing to hear that answer, not only the version that matches the plan you had for them.',
        ],
      },
    ],
    reading: [
      { label: 'U.S. Soccer: Creating Positive Soccer Environments toolkit', url: 'https://learning.ussoccer.com/storyline/20465032/story_content/external_files/Creating%20Positive%20Soccer%20Environments%20Toolkit%20final.pdf' },
      { label: 'US Youth Soccer: Helping parents support their child in soccer', url: 'https://www.usyouthsoccer.org/wp-content/uploads/sites/160/2023/09/Coaches-guide-Help-parents-create-environment-of-excellence-for-their-child-in-soccer.pdf' },
      { label: 'Coach Dhiraj: What a season of coaching teaches the coach — original LinkedIn post', url: 'https://www.linkedin.com/posts/dhiraj-mishra-20274717_soccercoach-youthsoccer-fitnessasvision-activity-7396603809315082241-Mcqg' },
    ],
    related: ['first-football-session', 'first-community-match'],
  },
  {
    id: 'questions-about-training-preparation',
    page: 'blog-questions-about-training-preparation',
    path: '/blogs/questions-about-training-preparation/',
    title: 'Questions to ask before a child’s sports session',
    description: 'Ask clear questions about session preparation, group fit, water breaks, communication and a welcoming environment before your child starts sports coaching.',
    summary: 'A parent’s checklist for understanding how a session works and whom to speak to when something is unclear.',
    category: 'Coaching and care',
    publishedAt: '2026-11-20',
    author: 'LetsAimIt team',
    image: {
      file: 'Coach_Goalie_conversation_before_the_game.jpg',
      alt: 'Coach Dhiraj talking with a young goalkeeper before a game in Frisco, Texas',
      caption: 'Coach Dhiraj with a young player before a game in Frisco, Texas.',
    },
    intro: 'Before joining a coaching group, ask how the session will work. Find out how children join an activity, where they take a break and whom your family can contact about a concern. These questions help you understand the venue and group your child will attend. Bring them to the coach before the first session, and keep the answers somewhere you can refer to them.',
    sections: [
      {
        id: 'understand-the-session',
        heading: 'What happens before the main activity?',
        paragraphs: [
          'Ask the coach to describe the session in sequence. What does the group do when it arrives? How does it get moving before learning a skill or playing a game? How are instructions demonstrated to a child who is new? A clear explanation helps you tell your child what to expect and reveals any practical questions you still need to resolve.',
          'LetsAimIt sessions include warm-up, skill learning and playing together. Ask which activities the coach has planned for your child’s group and how they introduce children to the session. If your child enjoys knowing the order of activities beforehand, share that with the coach.',
        ],
      },
      {
        id: 'check-group-fit',
        heading: 'How will a beginner find their place?',
        paragraphs: [
          'Share your child’s experience honestly, including when the answer is that they have never played. Ask how the group is chosen and what a child can do when they do not understand an activity. Discuss any communication or participation needs privately with the coach before the session, and agree how those needs will be handled.',
          'Ask what the coach does when a child is left out or when teammates use unkind language. The answer should describe an approach you can understand, rather than requiring you to guess what a welcoming environment means in practice.',
        ],
      },
      {
        id: 'ask-about-practical-arrangements',
        heading: 'Who handles the practical details?',
        paragraphs: [
          'Small arrangements matter when a child is away from their accompanying adult. Confirm the venue, group, arrival time and collection arrangements with the coach. Work through the following questions for your child’s session.',
        ],
        bullets: [
          'Where do children keep water, and how do they ask for a break?',
          'Who should a child approach if they feel uncomfortable or need help?',
          'What are the agreed arrival, toilet-break and collection arrangements?',
          'How will parents hear about a timing, venue or weather-related change?',
          'Which contact should a parent use for a concern outside the session?',
        ],
      },
      {
        id: 'look-beyond-a-certificate',
        heading: 'Look at everyday communication as well as credentials',
        paragraphs: [
          'Ask about a coach’s qualifications and how those responsibilities show up in everyday decisions. The U.S. Center for SafeSport’s parent guidance flags unclear expectations, ignored safeguards and tolerated disrespect as warning signs in a sporting environment. Ask to see the programme’s expectations for adults and children, including how concerns are handled.',
          'Ask how you and your child can raise a concern, and who will respond. Keep the relevant contact details somewhere you can find them. If an answer is unclear, ask for an explanation before committing to an arrangement. A question about care should be treated as part of understanding the programme.',
        ],
      },
      {
        id: 'keep-follow-up-specific',
        heading: 'Keep the conversation open after joining',
        paragraphs: [
          'After the first session, compare what was explained with what you and your child experienced. Follow up with a concrete question about anything that differed. For example, describe the instruction your child could not follow or the point when they did not know whom to ask for help. Specific details make the conversation more useful than a broad verdict about whether the session was good or bad.',
        ],
      },
    ],
    reading: [
      { label: 'U.S. Center for SafeSport: Resources for parents and caregivers', url: 'https://uscenterforsafesport.org/parents/' },
      { label: 'Coach Dhiraj: The Question the Doctor Asked That Every Sports Parent and Coach Needs to Hear — original LinkedIn article', url: 'https://www.linkedin.com/pulse/question-doctor-asked-every-sports-parent-coach-needs-dhiraj-mishra-vsh7c' },
      { label: 'Coach Dhiraj: What Completing US Soccer’s Safe Soccer Certification Reminded Me About Coaching — original LinkedIn article', url: 'https://www.linkedin.com/pulse/what-completing-us-soccers-safe-soccer-certification-reminded-mishra-kajhc' },
    ],
    related: ['first-football-session', 'encouragement-without-pressure'],
  },
  {
    id: 'first-community-match',
    page: 'blog-first-community-match',
    path: '/blogs/first-community-match/',
    title: 'A child’s first community football match: before, during and after',
    description: 'Prepare for a child’s first community football match with useful questions for the organiser, respectful sideline habits and a calmer conversation afterwards.',
    summary: 'Help a young player understand the day, find their team and enjoy taking part without a second coach on the sideline.',
    category: 'Match days',
    publishedAt: '2026-11-20',
    author: 'LetsAimIt team',
    image: {
      file: 'ellegenza-match-action.jpg',
      alt: 'Children playing football at Ellegenza Match Day',
      caption: 'Community football at Ellegenza Match Day, Bengaluru.',
    },
    intro: 'A community match gives children a different setting for the skills they have been practising. There are teammates to find, opponents to meet and instructions to hear while a game is moving. Parents can make the day easier by sorting out the practical details and leaving room for the children to play. Confirm the venue, group, arrival time and collection arrangements with the organiser before the day.',
    sections: [
      {
        id: 'confirm-the-event-details',
        heading: 'Before the day: confirm the details that matter',
        paragraphs: [
          'Ask the organiser which age group your child can join, whether a place is confirmed and where the team should meet. Check the arrival time separately from the match start time. Find out what kit to bring, what the playing surface is and how parents will hear about a change. Do not assume a regular coaching batch’s timing or venue also applies to an event.',
          'If your child is new to matches, say so. Ask how the format works, how substitutions are managed and how playing time is decided. Explain the answers to your child in simple terms, including whom to listen to when they are waiting to play.',
        ],
      },
      {
        id: 'choose-a-simple-focus',
        heading: 'Give your child a simple picture of the day',
        paragraphs: [
          'Explain the practical sequence: meet the coach, join the group, listen to the instructions and find out when to play. Ask whether there is anything your child wants clarified. Let the coach explain positions and game decisions rather than giving a competing tactical talk on the way to the venue.',
          'If your child wants a personal focus, keep it within something they can try: asking a question when unsure, noticing a teammate or returning to the game after a mistake. Scoring a goal depends on more than one player. It does not need to become the test of whether the whole day counted.',
        ],
      },
      {
        id: 'support-from-the-sideline',
        heading: 'During play: support the team and leave decisions with it',
        paragraphs: [
          'The Wisconsin Youth Soccer Association’s sideline guidance recommends positive encouragement for the whole team and asks parents to avoid directing players or arguing with officials. Those principles give you a practical role: pay attention, appreciate an attempt and let the coach handle instructions. Follow the organiser’s directions about where spectators may stand.',
          'You can acknowledge an opponent’s good play too. Avoid commentary about another child’s ability, and do not treat the opposing families as a problem to defeat. If you have a genuine concern about your child’s experience, raise it through the agreed adult contact rather than shouting across the pitch. Supporting the game includes how the adults speak to each other.',
        ],
      },
      {
        id: 'notice-teamwork',
        heading: 'Notice the parts the score does not describe',
        paragraphs: [
          'A match contains many small decisions you can ask your child about later: making room for a pass, listening during a stoppage or helping a teammate understand where to go. You do not have to keep a checklist during play. Simply leave space in your account of the day for more than the final score.',
          'Your child might remember a different moment from the one you noticed. Let that lead the conversation. If they want to understand a decision, help them form a question for the coach rather than supplying a confident explanation for something you could not hear from the side.',
        ],
      },
      {
        id: 'end-the-day-with-room-to-talk',
        heading: 'Afterwards: leave room to talk, or to take a break',
        paragraphs: [
          'Ask whether your child wants to talk about the match now. One thing they enjoyed and one question they still have can be enough. If the day was disappointing, listen before reviewing individual mistakes. Thank the people who helped organise it, collect your belongings and check any follow-up information separately. The next conversation can happen when your child is ready to have it.',
        ],
      },
    ],
    reading: [
      { label: 'Wisconsin Youth Soccer Association: Recommendations for sideline behaviour', url: 'https://www.wiyouthsoccer.com/wp-content/uploads/sites/168/2023/06/wysa_recommendations_for_sideline_behavior.pdf' },
      { label: 'Coach Dhiraj: Showing up for young players — original LinkedIn post', url: 'https://www.linkedin.com/posts/dhiraj-mishra-20274717_gurupurnima-coaching-gratitude-activity-7488083834018852864-s33E' },
      { label: 'LetsAimIt community events and match days', url: '/events/' },
    ],
    related: ['encouragement-without-pressure', 'questions-about-training-preparation'],
  },
];

// Put the requested coaching-selection guides first in the public journal.
export const articles = [...sourcedGuides, ...originalArticles];

export function estimateReadMinutes(article) {
  const parts = [
    article.intro,
    ...article.sections.flatMap(section => [
      section.heading,
      ...section.paragraphs,
      ...(section.bullets ?? []),
      ...(section.table ? [section.table.caption, ...section.table.headers, ...section.table.rows.flat()] : []),
    ]),
    ...(article.faq ?? []).flatMap(item => [item.question, item.answer]),
  ];
  const words = parts.join(' ').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function categoryTone(category) {
  const key = (category ?? '').toLowerCase();
  if (key.includes('choosing')) return 'dark';
  if (key.includes('getting started')) return 'lime';
  if (key.includes('learning')) return 'mint';
  if (key.includes('parent')) return 'sage';
  if (key.includes('community') || key.includes('match')) return 'olive';
  return 'soft';
}
