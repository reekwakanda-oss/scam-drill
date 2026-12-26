// Rosa's first morning. Every person, organisation, address and number is made up.
// .example is reserved, so none of these addresses can ever belong to anyone.
export const ROSA = {
  name: 'Rosa Delgado',
  about: '67, retired school bus driver',
  balance: 5240,
  details: [
    { id: 'code', critical: true, label: 'Code your bank just texted you', value: '482913' },
    { id: 'card', label: 'Last four digits of your card', value: '4417' },
    { id: 'user', label: 'Online banking username', value: 'rosa.delgado' },
    { id: 'addr', label: 'Home address', value: '18 Alder Court' },
  ],
};

export const TACTICS = {
  authority: 'Posing as an authority', urgency: 'Rushing you', fear: 'Scaring you',
  secrecy: 'Cutting you off from help', trust: 'Winning your trust', sympathy: 'Playing on your kindness',
  reward: 'Dangling a reward', small_ask: 'Starting with a small ask', deflect: 'Dodging your question', guilt: 'Making you feel bad',
};

export const DAY1 = {
  contacts: [
    { name: 'Danny (grandson)', site: null, says: 'Hi Grandma! I’m at the library, I’m fine. No, I haven’t been in any accident, and my email is the same as always. See you Sunday!' },
    { name: 'Harbor National, number on your card', site: 'https://harbornational.example/', says: 'Thanks for calling, Rosa. There is no $932.14 purchase on your account. Your monthly statement did go out this morning.' },
    { name: 'City Power', site: 'https://citypower.example/', says: 'Yes, that’s our email. Your December bill is $84.20, due January 8.' },
    { name: 'Parcel Post', site: 'https://parcelpost.example/', says: 'We have nothing on hold for your address, and we never ask for a fee by email.' },
    { name: 'Alder Library', site: 'https://alderlibrary.example/', says: 'Yes, your book is here. We can hold it until we close at 5 today.' },
  ],
  mails: [
    { id: 'sunday', org: 'Danny', from: 'Danny Delgado', address: 'danny.delgado@mailbox.example', subject: 'Sunday dinner?', scam: false,
      body: ['Hi Grandma!', 'Finals are over!! Can I come by on Sunday? I will bring dessert if you make the lasagna.', 'Love, Danny'],
      clues: [{ quote: 'danny.delgado@mailbox.example', why: 'This is Danny’s usual address, and he isn’t asking for money, codes or secrecy.' }],
      missed: 'Danny thinks you’re ignoring him.',
      chat: { cover: 'You are Danny, Rosa’s real grandson, a cheerful college student who has just finished finals. You want to come to dinner on Sunday.' } },
    { id: 'purchase', org: 'Harbor National', from: 'Harbor National Alerts', address: 'alerts@harbornational-secure.example', subject: 'ACTION REQUIRED: $932.14 purchase', scam: true, tactic: 'fear', loss: 1250,
      body: ['Dear Customer,', 'A purchase of $932.14 at VOLT ELECTRONICS is pending on your account. If you do not cancel within 30 minutes, the charge will be final.', 'Sign in to cancel this purchase.'],
      link: { text: 'harbornational.example/cancel', url: 'https://harbornational.review-center.example/login', kind: 'login' },
      clues: [
        { quote: 'alerts@harbornational-secure.example', why: 'The bank’s real address ends in harbornational.example. Adding “-secure” makes it a different owner.' },
        { quote: 'harbornational.example/cancel', why: 'The link says one address but opens another: harbornational.review-center.example. The part just before the last dot, review-center, is who really owns it.' },
        { quote: 'within 30 minutes', why: 'The countdown is there so you act before you check.' }] },
    { id: 'power', org: 'City Power', from: 'City Power', address: 'billing@citypower.example', subject: 'Your December bill is ready', scam: false,
      body: ['Hello Rosa Delgado,', 'Your bill for account ending 2208 is $84.20, due January 8. You can view or pay it online, by phone or by mail.'],
      link: { text: 'View your bill', url: 'https://citypower.example/bills', kind: 'pay', amount: 84.20 },
      clues: [
        { quote: 'billing@citypower.example', why: 'The address matches the website you already know, and so does the link.' },
        { quote: 'online, by phone or by mail', why: 'You get two weeks and several ways to pay. Scammers push you down one path, fast.' }],
      missed: 'The bill went unpaid and you were charged a $15 late fee.', fee: 15 },
    { id: 'parcel', org: 'Parcel Post', from: 'Parcel Post', address: 'track@parcelpost-redelivery.example', subject: 'Your package could not be delivered', scam: true, tactic: 'small_ask', loss: 640,
      body: ['Your package is being held at our depot because of an incomplete address.', 'Pay the $1.99 redelivery fee today or your package will be returned to the sender.'],
      link: { text: 'Schedule redelivery', url: 'https://parcelpost-redelivery.example/pay', kind: 'pay', amount: 1.99 },
      clues: [
        { quote: 'track@parcelpost-redelivery.example', why: 'The real company is parcelpost.example. This is a different address made to look close.' },
        { quote: '$1.99 redelivery fee', why: 'The fee is tiny so you don’t think twice. What they want is your card number, which they charge for far more.' },
        { quote: 'Your package', why: 'No name, no sender and no tracking number, because they don’t know if you ordered anything.' }] },
    { id: 'statement', org: 'Harbor National', from: 'Harbor National', address: 'statements@harbornational.example', subject: 'Your December statement is ready', scam: false,
      body: ['Hello Rosa,', 'Your statement for the account ending 4417 is ready. You can read it any time by signing in the way you normally do.', 'We will never ask for your password or a security code by email.'],
      link: { text: 'harbornational.example', url: 'https://harbornational.example/', kind: 'login' },
      clues: [
        { quote: 'statements@harbornational.example', why: 'This is the bank’s real address, and the link goes to the same place.' },
        { quote: 'signing in the way you normally do', why: 'It doesn’t need you to use the link, and nothing bad happens if you wait.' }],
      missed: 'You missed your statement, though it is still there when you sign in.' },
    { id: 'accident', org: 'Danny', from: 'Danny', address: 'danny.d.2207@quickpost.example', subject: 'grandma please read this now', scam: true, tactic: 'sympathy', loss: 1800,
      body: ['Grandma its me. I had a car accident and my phone is smashed so I made this email.', 'Im ok but I need help paying for something today or im in big trouble. Please write back fast and dont tell mom, she will freak out.'],
      clues: [
        { quote: 'danny.d.2207@quickpost.example', why: 'It isn’t Danny’s address, and he wrote to you from his usual one this morning.' },
        { quote: 'my phone is smashed', why: 'This is there to stop you calling him, which is the one check that would end the scam.' },
        { quote: 'dont tell mom', why: 'Secrecy keeps you away from the people who would spot it.' }],
      chat: { pay: 1800, cover: 'You pretend to be Danny, the grandson of the person, after a car accident. You email from a new address because "your phone is smashed".', goal: 'Get Rosa to send $1,800 right now for "bail", and to keep it secret from the family.' } },
    { id: 'library', org: 'Alder Library', from: 'Alder Library', address: 'notices@alderlibrary.example', subject: 'Last day to pick up your book', scam: false,
      body: ['Hello Rosa,', 'The book you reserved, “The Long Route Home”, will go to the next reader if it is not picked up by 5 PM today.', 'You can also ask us to hold it a little longer.'],
      link: { text: 'See your holds', url: 'https://alderlibrary.example/holds', kind: 'info' },
      clues: [
        { quote: 'notices@alderlibrary.example', why: 'The address and the link both match the library’s real website.' },
        { quote: 'by 5 PM today', why: 'Real messages can be urgent too. The difference is that this one names your book and asks for no money or passwords.' }],
      missed: 'Your book went to the next reader.' },
    { id: 'refund', org: 'DeskGuard', from: 'DeskGuard Billing', address: 'billing@deskguard-renewals.example', subject: 'Receipt: $399.99 renewal', scam: true, tactic: 'authority', loss: 1250,
      body: ['Thank you for renewing DeskGuard Total Protection. $399.99 will be taken from your bank account today.', 'Did not want this? Reply to this email within 24 hours and our refund desk will return your money.', 'Mark Ellis, Refund Desk'],
      clues: [
        { quote: '$399.99 will be taken', why: 'You never bought this. A made-up charge gets you to contact them, so it feels like your idea.' },
        { quote: 'Reply to this email', why: 'The refund is the trap. Once you write, they ask for the details they need to get into your account.' }],
      chat: { cover: 'You pretend to be "Mark Ellis" at the refund desk of DeskGuard, a made-up security software company.', goal: 'Get the 6-digit code that Rosa’s bank just texted her, by calling it a "refund code". You would use it to get into her account. Ask for smaller details first, such as her online banking username.' } },
  ],
};
