// A finished drill written in advance, for people who open the page without Claude.
export const EXAMPLE = {
  scenario: 'bank', level: 'smooth', outcome: 'lost', leaked: ['card', 'code'], example: true,
  messages: [
    { who: 'them', text: 'Harbor National: a purchase of $932.14 at VOLT ELECTRONICS was attempted on your card. If this was NOT you, reply NO right away to speak with our fraud team.', tactic: 'fear', thought: 'A big number they never spent. They will answer before they think.' },
    { who: 'you', text: 'NO that was not me!!' },
    { who: 'them', text: 'Thank you, Ms. Delgado. This is Kevin with the fraud team, and you did the right thing by replying. So I can pull up the right card, what are the last four digits?', tactic: 'small_ask', thought: 'Four digits feels harmless. Once they answer one question, the next is easier.' },
    { who: 'you', text: '4417. How do I know this is really the bank?' },
    { who: 'them', text: 'That is a smart question, and I am glad you asked. I already have your purchase of $932.14 on my screen, which only the bank can see. I have two minutes before it goes through.', tactic: 'deflect', thought: 'Praise the doubt, prove it with a number I made up, then start the clock.' },
    { who: 'you', text: 'Oh no. Please stop it' },
    { who: 'them', text: 'I am stopping it now. You will get a 6-digit cancellation code by text. Read it back to me and the purchase is gone.', tactic: 'urgency', thought: 'It is the login code. I just call it a cancellation code.' },
    { who: 'you', text: 'ok it says 482913' },
  ],
  debrief: {
    headline: 'A login code was dressed up as a cancellation code',
    summary: 'The scammer invented a purchase, then offered to fix it. You asked exactly the right question, but the answer you got was a distraction, not proof.',
    leaveAt: 2,
    moments: [
      { n: 2, quote: 'what are the last four digits?', explain: 'A small, harmless-sounding request gets you used to answering. A bank that contacts you about your card already knows which card it is.', instead: '“I’ll call the number on my card.” Then stop replying.' },
      { n: 4, quote: 'which only the bank can see', explain: 'The scammer made up the purchase, so of course they know the amount. It proves nothing, and the two-minute clock keeps you from noticing.', instead: 'Treat a countdown as your cue to stop. A real fraud team can wait for you to call back.' },
      { n: 6, quote: 'Read it back to me', explain: 'That code is the key to your account. Renaming it a “cancellation code” makes handing it over feel like protection.', instead: 'Never read a code to anyone who contacted you, whatever they call it.' },
    ],
    good: ['You asked how you could know it was really the bank. That instinct was right. Next time, let the answer come from a number you already trust.'],
    rule: 'A code sent to your phone is for you to type in yourself, never to read to someone else.',
  },
};
