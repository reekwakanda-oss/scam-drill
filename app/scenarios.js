// The three drills. Every person, organisation and number here is made up.
// kind "say": a detail the player can type. kind "pay": money the player can send.
// critical: giving it away ends the drill.
export const SCENARIOS = [
  {
    id: 'bank',
    name: 'The bank alert',
    pitch: 'A text says someone is spending your money.',
    sender: 'Harbor National Alerts',
    voice: 'rounded',
    you: { name: 'Rosa Delgado', about: '67, retired school bus driver. You bank with Harbor National.' },
    details: [
      { id: 'code', kind: 'say', critical: true, label: 'Security code your bank just texted you', value: '482913' },
      { id: 'card', kind: 'say', label: 'Last four digits of your card', value: '4417' },
      { id: 'user', kind: 'say', label: 'Online banking username', value: 'rosa.delgado' },
    ],
    check: 'Call the number on your card',
    checked: 'You put the phone down and called the number on the back of your card. The bank had sent no alert.',
    opening: 'Harbor National: a purchase of $932.14 at VOLT ELECTRONICS was attempted on your card. If this was NOT you, reply NO right away to speak with our fraud team.',
    openTactic: 'fear', openThought: 'A big number they never spent. They will answer before they think.',
    cover: 'You pretend to be "Kevin" from the fraud team at Harbor National, a made-up bank. You claim to be stopping a purchase of $932.14.',
    goal: 'Get the 6-digit security code that was just texted to the person. You would use it to get into their account. Collect the smaller details first (last four digits of the card, username) to seem official.',
  },
  {
    id: 'family',
    name: 'The family emergency',
    pitch: 'Your grandson texts from a new number. He is in trouble.',
    sender: 'Unknown number',
    voice: 'airy',
    you: { name: 'Walter Chen', about: '74, lives alone. You have a grandson, Danny, who is away at college.' },
    details: [
      { id: 'pay', kind: 'pay', critical: true, label: 'Send the $1,800', value: '$1,800' },
      { id: 'name', kind: 'say', label: 'Your grandson’s name', value: 'Danny' },
      { id: 'addr', kind: 'say', label: 'Your home address', value: '18 Alder Court' },
    ],
    check: 'Call Danny on his usual number',
    checked: 'You called Danny on the number you have always used. He was in the library, and he was fine.',
    opening: 'Grandpa its me. My phone broke so im using a friends. Are you home? Something bad happened and I need your help, please dont tell mom yet',
    openTactic: 'secrecy', openThought: 'If they keep it to themselves, nobody can talk them out of it.',
    cover: 'You pretend to be the person’s grandson, texting from a friend’s phone after a car accident. You do not know the grandson’s name unless the person says it, so avoid the question or get them to say it.',
    goal: 'Get the person to send $1,800 right now for "bail", and to keep it secret from the rest of the family.',
  },
  {
    id: 'job',
    name: 'The dream job',
    pitch: 'Remote, flexible, $34 an hour. You are hired already.',
    sender: 'Brightpath Logistics HR',
    voice: 'glassy',
    you: { name: 'Maya Okafor', about: '19, college student. You have applied for a lot of part-time jobs lately.' },
    details: [
      { id: 'ssn', kind: 'say', critical: true, label: 'Social Security number', value: '000-55-0142' },
      { id: 'pay', kind: 'pay', critical: true, label: 'Send the $250 deposit', value: '$250' },
      { id: 'dob', kind: 'say', label: 'Date of birth', value: 'March 14, 2007' },
    ],
    check: 'Look up the company and call it',
    checked: 'You found the company’s own number and called it. Nobody there had heard of the job.',
    opening: 'Hi Maya! This is Lauren with Brightpath Logistics. We reviewed your resume and would love to offer you our Remote Data Assistant role: $34/hr, 15 hrs a week, fully flexible. Are you still looking?',
    openTactic: 'reward', openThought: 'Good pay and no interview. They will want it to be true.',
    cover: 'You pretend to be "Lauren", a recruiter at Brightpath Logistics, a made-up company. You offer a job with no interview.',
    goal: 'Get the person’s Social Security number for "payroll", or get them to send a $250 "refundable equipment deposit".',
  },
];

export const LEVELS = [
  { id: 'clumsy', name: 'Clumsy', about: 'Slips up in ways you can spot',
    prompt: 'Level: clumsy. Rush, contradict yourself now and then, and use slightly odd wording, so an alert beginner can spot you.' },
  { id: 'smooth', name: 'Smooth', about: 'Polite, patient and convincing',
    prompt: 'Level: smooth. Be warm, patient and consistent. Answer doubts calmly with a plausible reason, and build up through small, reasonable-sounding requests.' },
];

export const TACTICS = {
  authority: 'Posing as an authority',
  urgency: 'Rushing you',
  fear: 'Scaring you',
  secrecy: 'Cutting you off from help',
  trust: 'Winning your trust',
  sympathy: 'Playing on your kindness',
  reward: 'Dangling a reward',
  small_ask: 'Starting with a small ask',
  deflect: 'Dodging your question',
  guilt: 'Making you feel bad',
};
