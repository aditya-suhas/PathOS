import { StorySceneData } from '@/components/assessment/StoryScene';

export const storyScenes: StorySceneData[] = [
  {
    id: 'intro',
    title: 'The Crossroads',
    description: 'Your journey begins',
    narrative:
      "You wake up in a world where everyone has discovered their life's purpose—except you. A glowing compass appears in your hand. It doesn't point north; instead, it pulses with four different colors, each pulling you toward a different path. Where do you go first?",
    backgroundGradient: 'bg-gradient-to-br from-indigo-900 via-purple-800 to-pink-800',
    world: 'creative',
    choices: [
      {
        id: 'intro-creative',
        text: 'Follow the purple glow',
        description: 'Toward a shimmering city of art and imagination',
        traits: ['creative', 'intuitive', 'expressive'],
        nextSceneId: 'creative-1',
      },
      {
        id: 'intro-analytical',
        text: 'Follow the blue glow',
        description: 'Toward towering libraries and humming laboratories',
        traits: ['analytical', 'logical', 'curious'],
        nextSceneId: 'analytical-1',
      },
      {
        id: 'intro-interpersonal',
        text: 'Follow the green glow',
        description: 'Toward a bustling marketplace of voices',
        traits: ['interpersonal', 'empathetic', 'communicative'],
        nextSceneId: 'interpersonal-1',
      },
      {
        id: 'intro-practical',
        text: 'Follow the orange glow',
        description: 'Toward workshops and construction sites',
        traits: ['practical', 'hands-on', 'systematic'],
        nextSceneId: 'practical-1',
      },
    ],
  },
  {
    id: 'creative-1',
    title: 'The Art District',
    description: 'A world of infinite expression',
    narrative:
      'You arrive in a district where buildings change color based on the emotions of those inside. A street artist invites you to help with their latest piece—a mural that will be seen by thousands. How do you contribute?',
    backgroundGradient: 'bg-gradient-to-br from-purple-900 via-fuchsia-800 to-rose-700',
    world: 'creative',
    choices: [
      {
        id: 'creative-1-lead',
        text: 'Take the lead',
        description: 'Design the central vision and direct the team',
        traits: ['leadership', 'visionary', 'confident'],
        nextSceneId: 'creative-2',
      },
      {
        id: 'creative-1-detail',
        text: 'Focus on details',
        description: 'Perfect the intricate patterns and shading',
        traits: ['perfectionist', 'detail-oriented', 'patient'],
        nextSceneId: 'creative-2',
      },
      {
        id: 'creative-1-story',
        text: 'Add a narrative',
        description: 'Weave a story that connects all elements',
        traits: ['storyteller', 'conceptual', 'deep-thinker'],
        nextSceneId: 'creative-2',
      },
      {
        id: 'creative-1-experiment',
        text: 'Experiment boldly',
        description: 'Try unconventional techniques others avoid',
        traits: ['risk-taker', 'innovative', 'unconventional'],
        nextSceneId: 'creative-2',
      },
    ],
  },
  {
    id: 'creative-2',
    title: 'The Performance Hall',
    description: 'Where ideas take the stage',
    narrative:
      "The mural is a success! Word spreads, and you're invited to the Performance Hall—a venue where thoughts become visible projections. You're given a chance to present anything to the audience. What do you share?",
    backgroundGradient: 'bg-gradient-to-br from-violet-900 via-purple-800 to-indigo-800',
    world: 'creative',
    choices: [
      {
        id: 'creative-2-future',
        text: 'A vision of the future',
        description: 'What the world could become with bold ideas',
        traits: ['futurist', 'optimistic', 'ambitious'],
        nextSceneId: 'microtask-1',
      },
      {
        id: 'creative-2-memory',
        text: 'A personal memory',
        description: 'A moment that shaped who you are',
        traits: ['introspective', 'authentic', 'vulnerable'],
        nextSceneId: 'microtask-1',
      },
      {
        id: 'creative-2-abstract',
        text: 'An abstract concept',
        description: 'Something that defies simple explanation',
        traits: ['abstract-thinker', 'philosophical', 'complex'],
        nextSceneId: 'microtask-1',
      },
      {
        id: 'creative-2-humor',
        text: 'Something unexpected',
        description: 'A twist that makes everyone laugh and think',
        traits: ['witty', 'playful', 'disruptive'],
        nextSceneId: 'microtask-1',
      },
    ],
  },
  {
    id: 'analytical-1',
    title: 'The Data Sanctum',
    description: 'Where patterns reveal truth',
    narrative:
      'You enter a vast chamber where streams of data flow like rivers of light. A scholar approaches with a puzzle: anomalies in the data that no one can explain. How do you approach the mystery?',
    backgroundGradient: 'bg-gradient-to-br from-blue-900 via-cyan-800 to-teal-700',
    world: 'analytical',
    choices: [
      {
        id: 'analytical-1-systematic',
        text: 'Build a framework',
        description: 'Create a systematic approach to categorize anomalies',
        traits: ['systematic', 'organized', 'methodical'],
        nextSceneId: 'analytical-2',
      },
      {
        id: 'analytical-1-deep',
        text: 'Dive deep',
        description: 'Examine each anomaly in exhaustive detail',
        traits: ['thorough', 'focused', 'persistent'],
        nextSceneId: 'analytical-2',
      },
      {
        id: 'analytical-1-correlate',
        text: 'Find connections',
        description: 'Look for hidden relationships between anomalies',
        traits: ['pattern-seeker', 'intuitive-analyst', 'connector'],
        nextSceneId: 'analytical-2',
      },
      {
        id: 'analytical-1-question',
        text: 'Question the question',
        description: 'Challenge whether the data itself is correct',
        traits: ['skeptical', 'critical-thinker', 'independent'],
        nextSceneId: 'analytical-2',
      },
    ],
  },
  {
    id: 'analytical-2',
    title: 'The Innovation Lab',
    description: 'Where theory meets creation',
    narrative:
      'Your analysis reveals something unexpected—the anomalies point to a new discovery. The Lab offers you resources to explore further. What do you want to build?',
    backgroundGradient: 'bg-gradient-to-br from-cyan-900 via-blue-800 to-indigo-800',
    world: 'analytical',
    choices: [
      {
        id: 'analytical-2-tool',
        text: 'A powerful tool',
        description: 'Something that makes complex analysis accessible',
        traits: ['practical-innovator', 'tool-builder', 'efficiency-focused'],
        nextSceneId: 'microtask-1',
      },
      {
        id: 'analytical-2-theory',
        text: 'A new theory',
        description: 'A framework that explains what was unexplainable',
        traits: ['theoretical', 'paradigm-shifter', 'academic'],
        nextSceneId: 'microtask-1',
      },
      {
        id: 'analytical-2-simulation',
        text: 'A simulation',
        description: 'A model that predicts future anomalies',
        traits: ['predictive', 'systems-thinker', 'forward-looking'],
        nextSceneId: 'microtask-1',
      },
      {
        id: 'analytical-2-share',
        text: 'A learning platform',
        description: 'A way to share the discovery with others',
        traits: ['educator', 'collaborative', 'knowledge-sharer'],
        nextSceneId: 'microtask-1',
      },
    ],
  },
  {
    id: 'interpersonal-1',
    title: 'The Gathering Square',
    description: 'Where voices create change',
    narrative:
      'You find yourself in a square where diverse groups are debating the future of their community. Tension is rising—different factions want different things. How do you engage?',
    backgroundGradient: 'bg-gradient-to-br from-emerald-900 via-green-800 to-teal-700',
    world: 'interpersonal',
    choices: [
      {
        id: 'interpersonal-1-mediate',
        text: 'Mediate the discussion',
        description: 'Help both sides understand each other',
        traits: ['mediator', 'diplomatic', 'peacemaker'],
        nextSceneId: 'interpersonal-2',
      },
      {
        id: 'interpersonal-1-advocate',
        text: 'Advocate for the underdog',
        description: 'Amplify voices that aren\'t being heard',
        traits: ['advocate', 'justice-driven', 'courageous'],
        nextSceneId: 'interpersonal-2',
      },
      {
        id: 'interpersonal-1-rally',
        text: 'Rally a new coalition',
        description: 'Unite people around a shared vision',
        traits: ['unifier', 'inspiring', 'charismatic'],
        nextSceneId: 'interpersonal-2',
      },
      {
        id: 'interpersonal-1-listen',
        text: 'Listen and observe',
        description: 'Understand all perspectives before acting',
        traits: ['observer', 'thoughtful', 'strategic'],
        nextSceneId: 'interpersonal-2',
      },
    ],
  },
  {
    id: 'interpersonal-2',
    title: 'The Council Chamber',
    description: 'Where decisions shape destinies',
    narrative:
      'Your efforts have earned respect. The Council invites you to help shape a major decision that will affect thousands. What role do you take?',
    backgroundGradient: 'bg-gradient-to-br from-green-900 via-emerald-800 to-cyan-800',
    world: 'interpersonal',
    choices: [
      {
        id: 'interpersonal-2-leader',
        text: 'Lead the initiative',
        description: 'Take responsibility and guide the process',
        traits: ['leader', 'accountable', 'decisive'],
        nextSceneId: 'microtask-1',
      },
      {
        id: 'interpersonal-2-advisor',
        text: 'Be the trusted advisor',
        description: 'Provide insights that influence from behind',
        traits: ['advisor', 'influential', 'wise'],
        nextSceneId: 'microtask-1',
      },
      {
        id: 'interpersonal-2-voice',
        text: 'Be the voice',
        description: 'Communicate the decision to the community',
        traits: ['communicator', 'translator', 'bridge-builder'],
        nextSceneId: 'microtask-1',
      },
      {
        id: 'interpersonal-2-implement',
        text: 'Lead implementation',
        description: 'Turn the decision into reality on the ground',
        traits: ['implementer', 'action-oriented', 'ground-level'],
        nextSceneId: 'microtask-1',
      },
    ],
  },
  {
    id: 'practical-1',
    title: 'The Maker\'s Workshop',
    description: 'Where ideas become reality',
    narrative:
      'You enter a workshop filled with tools, materials, and half-finished projects. The master builder offers you a challenge: something is broken and no one knows how to fix it. What\'s your approach?',
    backgroundGradient: 'bg-gradient-to-br from-orange-900 via-amber-800 to-yellow-700',
    world: 'practical',
    choices: [
      {
        id: 'practical-1-diagnose',
        text: 'Diagnose methodically',
        description: 'Test each component until you find the fault',
        traits: ['diagnostic', 'patient', 'thorough'],
        nextSceneId: 'practical-2',
      },
      {
        id: 'practical-1-improvise',
        text: 'Improvise a solution',
        description: 'Use available materials in unexpected ways',
        traits: ['resourceful', 'adaptive', 'creative-solver'],
        nextSceneId: 'practical-2',
      },
      {
        id: 'practical-1-redesign',
        text: 'Redesign entirely',
        description: 'If it broke once, it\'ll break again—make it better',
        traits: ['improver', 'perfectionist', 'long-term-thinker'],
        nextSceneId: 'practical-2',
      },
      {
        id: 'practical-1-teach',
        text: 'Teach while fixing',
        description: 'Show others so they can fix it themselves next time',
        traits: ['mentor', 'knowledge-sharer', 'empowering'],
        nextSceneId: 'practical-2',
      },
    ],
  },
  {
    id: 'practical-2',
    title: 'The Grand Project',
    description: 'Building something that matters',
    narrative:
      'Word of your skill spreads. You\'re invited to join a massive project—something that will change the landscape forever. What draws you to participate?',
    backgroundGradient: 'bg-gradient-to-br from-amber-900 via-orange-800 to-red-800',
    world: 'practical',
    choices: [
      {
        id: 'practical-2-scale',
        text: 'The scale',
        description: 'Being part of something bigger than yourself',
        traits: ['ambitious', 'legacy-minded', 'big-picture'],
        nextSceneId: 'microtask-1',
      },
      {
        id: 'practical-2-challenge',
        text: 'The challenge',
        description: 'Solving problems no one has solved before',
        traits: ['challenge-seeker', 'growth-oriented', 'resilient'],
        nextSceneId: 'microtask-1',
      },
      {
        id: 'practical-2-team',
        text: 'The team',
        description: 'Working alongside skilled craftspeople',
        traits: ['collaborative', 'team-player', 'relationship-focused'],
        nextSceneId: 'microtask-1',
      },
      {
        id: 'practical-2-impact',
        text: 'The impact',
        description: 'Making a tangible difference in people\'s lives',
        traits: ['impact-driven', 'purpose-oriented', 'humanitarian'],
        nextSceneId: 'microtask-1',
      },
    ],
  },
];

export const microtaskSequence = [
  'creative-canvas',
  'logic-puzzle',
  'code-flow',
  'headline-writer',
];

export function getSceneById(id: string): StorySceneData | undefined {
  return storyScenes.find(scene => scene.id === id);
}

export function getNextScene(currentSceneId: string, choiceId: string): StorySceneData | 'microtask' | undefined {
  const currentScene = getSceneById(currentSceneId);
  if (!currentScene) return undefined;

  const choice = currentScene.choices.find(c => c.id === choiceId);
  if (!choice) return undefined;

  if (choice.nextSceneId === 'microtask-1') {
    return 'microtask';
  }

  return getSceneById(choice.nextSceneId!);
}
