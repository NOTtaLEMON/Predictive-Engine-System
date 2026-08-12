import type { Round } from '../types';

export const rounds: Round[] = [
  {
    id: 1,
    label: 'R1',
    title: 'Their Last Purchases',
    subtitle: 'The Purchase History',
    clue: {
      type: 'list',
      title: 'The last 8 things they bought',
      items: [
        'ESP32 Microcontroller',
        'ChatGPT Plus / Claude Premium subscription',
        'USB-C to USB-A cable',
        '100-pack of copper wires',
        'Elite Gym membership renewal',
        'Premium hair / skin serum',
        'Late night Blinkit order — Buldak spicy Korean noodles',
        'Zomato order from California Burrito',
      ],
    },
    questions: [
      {
        id: 'r1q1',
        qNum: 1,
        prompt:
          'Looking at this mix of fitness, tech, skincare, and late-night food, what does their overall spending footprint suggest about how they manage daily college life?',
        options: [
          "They build routines meant to run on their own, but end up reacting to whatever's urgent instead of following the plan.",
          'They try to keep up long-term routines like the gym and skincare, while also relying on fast, easy options like late-night food orders.',
          "The recurring purchases look like discipline, but nothing proves they're actually keeping up the routine day to day.",
          'Spending is balanced enough across categories that no single habit really stands out.',
        ],
        correctIndex: 1,
        timeLimitSec: 120,
      },
      {
        id: 'r1q2',
        qNum: 2,
        prompt:
          'Looking at these 8 purchases, what is the next purchase the student is most likely to make during the semester?',
        options: [
          "Something that upgrades or extends the setup they're already deep into building.",
          'Something meant purely for a night out or social plan.',
          'Something tied to a physical fitness routine.',
          'Something meant for a trip or time away from their desk.',
        ],
        correctIndex: 0,
        timeLimitSec: 120,
      },
    ],
  },
  {
    id: 2,
    label: 'R2',
    title: 'The Vibe Check',
    subtitle: 'Audio Clue',
    clue: {
      type: 'audio',
      title: 'Voice note played at 1:30 AM',
      placeholder: '[ Audio placeholder — host will play the voice note aloud ]',
      transcript:
        'Volunteer: "Hey bro, I know it\'s important to learn it, but don\'t waste time starting that lab code from scratch. I found a random solution online that passes the two basic sample tests on the assignment sheet."\nOther: "Oh wait really? Do you know how it works?"\nVolunteer: "Dude I honestly have zero clue how the code works, but it showed \'Output: Success\' once on my screen, so I\'m submitting it right now and going to sleep."',
    },
    questions: [
      {
        id: 'r2q1',
        qNum: 1,
        prompt:
          'What does their decision to submit copied code without understanding it say about how they handle academic deadlines?',
        options: [
          'They treat getting a passing grade as an optimization problem, skipping deep theory when time is tight.',
          'They view assignments as obstacles to clear rather than opportunities to learn underlying logic.',
          'They are overwhelmed by the difficulty of the task and grabbing anything that works to avoid failing.',
          'They intentionally crowdsource routine coursework so they can save energy for high-priority personal projects.',
        ],
        correctIndex: 1,
        timeLimitSec: 120,
      },
      {
        id: 'r2q2',
        qNum: 2,
        prompt:
          'A professor is choosing this student for a last-minute team project. Based only on what you heard in the voice note, which role would suit this student best?',
        options: [
          'The person who takes an unfinished solution and gets it into a presentable state before the deadline.',
          "The person who handles the final testing and decides whether the team's solution is reliable enough to submit.",
          'The person who searches for workable approaches when the team is stuck and needs a result quickly.',
          'The person who understands the solution well enough to modify it when the requirements suddenly change.',
        ],
        correctIndex: 2,
        timeLimitSec: 120,
      },
    ],
  },
  {
    id: 3,
    label: 'MIC',
    title: 'Mic Moment',
    subtitle: 'Take a breather · Two clusters share their reasoning live',
    isMicMoment: true,
    questions: [],
  },
  {
    id: 4,
    label: 'R3',
    title: 'Reality Check',
    subtitle: 'Search / Lifestyle Data',
    clue: {
      type: 'list',
      title: 'Recent mobile search history · timestamped 1 AM',
      items: [
        '"how to fix posture after 14 hours sitting"',
        '"how much electricity is my gaming PC secretly eating"',
        '"can I pull an all nighter and finish my entire syllabus"',
        '"best playlist for pretending I\'m productive"',
        '"dominos cheese burst near me open late"',
        '"C pointers explained like I\'m five before I lose my mind"',
      ],
    },
    questions: [
      {
        id: 'r3q1',
        qNum: 1,
        prompt:
          'Your model is currently using all six searches. You can permanently remove ONE before making the prediction. Which removal would change the profile the least?',
        options: [
          'Remove the C pointers search',
          'Remove the electricity search',
          'Remove the playlist search',
          "Remove the Domino's search",
        ],
        correctIndex: 3,
        timeLimitSec: 120,
      },
      {
        id: 'r3q2',
        qNum: 2,
        prompt:
          'If these searches represent the kinds of choices this student makes while dealing with college work, what would you expect their approach to look like when the workload starts becoming demanding?',
        options: [
          'They try to stay ahead of their workload, using planning and preparation to avoid situations where everything becomes urgent at once.',
          'They focus on completing whatever is most important first, even if that means temporarily ignoring comfort, entertainment, or smaller interests.',
          'They put in serious effort when something matters, but also look for small ways to make the process easier, more comfortable, or enjoyable.',
          'They tend to simplify their workload wherever possible, choosing convenient solutions rather than spending extra time on difficult or unnecessary details.',
        ],
        correctIndex: 2,
        timeLimitSec: 120,
      },
    ],
    grantsPowerupsAfter: true,
  },
  {
    id: 5,
    label: 'R4',
    title: 'Two Truths, One Lie',
    subtitle: 'The Imposter Syndrome Test',
    clue: {
      type: 'text',
      title: 'The volunteer states three "facts." Two are true. One is a lie.',
      items: [
        'I scored an 8.2 CGPA last semester, even though I genuinely rate my actual coding ability as a 1 out of 10.',
        'I maintain an elite-tier gym membership but regularly order cheese-burst pizzas between midnight and 4 AM.',
        'I strictly refuse to use AI tools like Claude or ChatGPT for my lab projects because I believe in doing everything the hard way.',
      ],
    },
    questions: [
      {
        id: 'r4q1',
        qNum: 1,
        prompt: 'Which one of these statements is the lie?',
        options: [
          "Fact 1 is the lie — You can't fake your way to an 8.2 CGPA if you are actually a 1/10 coder.",
          "Fact 2 is the lie — Fitness nuts don't eat midnight cheese-burst pizza; they meal-prep.",
          'Fact 3 is the lie — Nobody in this generation survives engineering without AI tools.',
        ],
        correctIndex: 2,
        timeLimitSec: 120,
      },
      {
        id: 'r4q2',
        qNum: 2,
        prompt:
          'Given the two real facts (high grades despite low confidence + the gym/pizza paradox), which archetype does this person actually embody?',
        options: [
          'The Pragmatic Builder — Gets results (grades, gym) through whatever messy means necessary. Systems that work, even if ugly.',
          'The Aesthetic Creator — Cares about the optics of success but lacks the underlying discipline, relying on AI and late-night panic.',
          'The Chaotic Explorer — No strategy. Riding the waves of college on random bursts of energy and quick fixes.',
        ],
        correctIndex: 0,
        timeLimitSec: 120,
      },
    ],
  },
  {
    id: 6,
    label: 'R5',
    title: 'The Ambition Trap',
    subtitle: 'Adversarial / Conflicting Data',
    clue: {
      type: 'image',
      title: 'Screenshot of their active browser — three tabs open',
      placeholder: '[ Image placeholder — Figma prototype · YC Terms PDF · GitHub CI failures ]',
      transcript:
        'Tab 1 — Figma prototype deck for "PhysioTracker AI" (health-tech startup)\nTab 2 — PDF: "Y-Combinator Seed Funding Terms and Conditions"\nTab 3 — GitHub repo showing a wall of red "Continuous Integration Workflow Failed" logs',
    },
    questions: [
      {
        id: 'r5q1',
        qNum: 1,
        prompt:
          'Looking at the massive gap between their startup ambitions and their failing GitHub workflows, which archetype does this actually support?',
        options: [
          'The Delusional Creator — Obsessed with the aesthetics of being a "startup founder" but lacks the engineering skills to fix CI errors.',
          "The Relentless Builder — They aren't just building a lab project; they are trying to build a company. The failing code is a stepping stone.",
          'The Out-of-Depth Explorer — Ventured way out of their domain, distracted by VC daydreams before figuring out basic coding logic.',
        ],
        correctIndex: 0,
        timeLimitSec: 120,
      },
      {
        id: 'r5q2',
        qNum: 2,
        prompt:
          'Final wager. Weighing everything — the gym/fast food paradox, the theme perfectionism, the 3 AM C-pointer struggle, and the GitHub/Startup delusion — which single archetype fits best overall?',
        options: [
          'The Pragmatic Builder — Scrappy, surviving, focused on making things work eventually.',
          'The Aesthetic Creator — Visually driven, optics-focused, prioritizing vibe and pitch over the backend.',
          'The Chaotic Explorer — Surviving on random bursts of energy, zero linear plan.',
        ],
        correctIndex: 1,
        timeLimitSec: 120,
      },
    ],
  },
];

/** Given a linear "step" through the game, return { roundIdx, qIdx } or null when finished. */
export function stepToPosition(step: number): { roundIdx: number; qIdx: number } | null {
  let count = 0;
  for (let r = 0; r < rounds.length; r++) {
    const round = rounds[r];
    if (round.isMicMoment) {
      if (count === step) return { roundIdx: r, qIdx: -1 };
      count += 1;
      continue;
    }
    for (let q = 0; q < round.questions.length; q++) {
      if (count === step) return { roundIdx: r, qIdx: q };
      count += 1;
    }
  }
  return null;
}

export function positionToStep(roundIdx: number, qIdx: number): number {
  let count = 0;
  for (let r = 0; r < rounds.length; r++) {
    if (r === roundIdx) {
      if (rounds[r].isMicMoment) return count;
      return count + Math.max(qIdx, 0);
    }
    count += rounds[r].isMicMoment ? 1 : rounds[r].questions.length;
  }
  return count;
}

export const totalSteps = (() => {
  let s = 0;
  for (const r of rounds) s += r.isMicMoment ? 1 : r.questions.length;
  return s;
})();
