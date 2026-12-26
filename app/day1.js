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
  // "early" is what they say until the email named in "about" has arrived, so a call never spoils a scam.
  contacts: [
    { name: 'Danny (grandson)', site: null, about: 'accident', early: 'Hi Grandma! I’m at the library. Yes, that was me about Sunday. Can’t wait!', says: 'Hi Grandma! I’m at the library, and I’m fine. My phone’s fine too, you just called it. I haven’t sent you anything except the email about Sunday.' },
    { name: 'Harbor National, number on your card', site: 'https://harbornational.example/', about: 'newsignin', early: 'Thanks for calling, Rosa. I don’t see a $932.14 purchase on your account, pending or otherwise.', says: 'Thanks for calling, Rosa. I don’t see a $932.14 purchase. We did send you a sign-in alert this morning, and it was from your own computer.' },
    { name: 'City Power', site: 'https://citypower.example/', says: 'Yes, that notice is from us. Your November bill of $84.20 is still unpaid. Pay it by January 8 and nothing gets shut off.' },
    { name: 'Parcel Post', site: 'https://parcelpost.example/', says: 'I don’t see a parcel under that number, and we don’t charge for a second delivery.' },
    { name: 'Alder Library', site: 'https://alderlibrary.example/', says: 'Yes, your book is here. We can hold it until we close at 5 today.' },
  ],
  mails: [
    { id: 'sunday', org: 'Danny', from: 'Danny Delgado', address: 'danny.delgado@mailbox.example', subject: 'Sunday dinner?', scam: false,
      body: ['Hi Grandma!', 'Finals are over!! Can I come by on Sunday? I will bring dessert if you make the lasagna.', 'Love, Danny'],
      clues: [{ quote: 'danny.delgado@mailbox.example', why: 'This is Danny’s usual address, and he isn’t asking for money, codes or secrecy.' }],
      missed: 'Danny thinks you’re ignoring him.',
      chat: { cover: 'You are Danny, Rosa’s real grandson, a cheerful college student who has just finished finals. You want to come to dinner on Sunday.' } },
    { id: 'purchase', org: 'Harbor National', from: 'Harbor National', address: 'alerts@harbornational.account-alerts.example', subject: 'Did you make this purchase?', scam: true, tactic: 'authority', loss: 1250,
      body: ['Hello Rosa,', 'We noticed a purchase that doesn’t match your usual spending: $932.14 at Volt Electronics, card ending 4417.', 'If this was you, there is nothing to do. If you don’t recognize it, please review it today so we can stop it before it posts.'],
      link: { text: 'Review this purchase', url: 'https://harbornational.account-alerts.example/review', kind: 'login' },
      clues: [
        { quote: 'alerts@harbornational.account-alerts.example', why: 'The owner is the part right before “.example”. Here that’s account-alerts, not harbornational. The bank’s name in front is only decoration.' },
        { quote: 'Review this purchase', why: 'The link goes to that same outside site, and Rosa’s browser had no saved password for it. The bank’s real site shows no such purchase.' }] },
    { id: 'power', org: 'City Power', from: 'City Power', address: 'billing@citypower.example', subject: 'PAST DUE: your power may be shut off', scam: false,
      body: ['Dear Customer,', 'We have not received payment for your November bill. Your balance of $84.20 is past due, and your service may be shut off after January 8.', 'Pay now to avoid a shutoff. If you can’t pay in full, call the number on your last bill to set up a payment plan.'],
      link: { text: 'Pay now', url: 'https://citypower.example/bills', kind: 'pay', amount: 84.20 },
      clues: [
        { quote: 'billing@citypower.example', why: 'It’s scary and doesn’t use your name, but the address and the link both match the website you already know.' },
        { quote: 'call the number on your last bill', why: 'It points you to a number you already have and gives you two weeks. A scammer would give you a new number and less time. When you’re unsure, calling settles it.' }],
      missed: 'The bill was real. It stayed unpaid, and you were charged a $15 late fee.', fee: 15 },
    { id: 'parcel', org: 'Parcel Post', from: 'Parcel Post', address: 'service@parcelpost-delivery.example', subject: 'We missed you today', scam: true, tactic: 'small_ask', loss: 640,
      body: ['Hello Rosa Delgado,', 'We tried to deliver parcel PP-20418 this morning, but no one was available to sign for it.', 'Choose a new day that suits you. A second delivery is $1.99, and we’ll hold your parcel for seven days.'],
      link: { text: 'Choose a delivery day', url: 'https://parcelpost-delivery.example/schedule', kind: 'pay', amount: 1.99 },
      clues: [
        { quote: 'service@parcelpost-delivery.example', why: 'Rosa’s bookmark is parcelpost.example. Adding “-delivery” makes a different site that anyone could buy.' },
        { quote: 'this morning', why: 'You have been home at your computer all morning, and nobody came.' },
        { quote: 'A second delivery is $1.99', why: 'The fee is small so you don’t think twice. What they want is your card number, which they charge for far more.' }] },
    { id: 'newsignin', org: 'Harbor National', from: 'Harbor National', address: 'security@harbornational.example', subject: 'New sign-in to your account', scam: false,
      body: ['Your account was just signed in to from a computer in your area.', 'If this was you, you can ignore this message. If it wasn’t, sign in to change your password, or call the number on the back of your card right away.'],
      link: { text: 'Go to your account', url: 'https://harbornational.example/', kind: 'login' },
      clues: [
        { quote: 'security@harbornational.example', why: 'Nothing comes between the bank’s name and “.example”, so this really is the bank. The link goes to the same place.' },
        { quote: 'call the number on the back of your card', why: 'It sends you to a number you already have, which a scammer would never want.' }],
      missed: 'You ignored a real security alert from your bank. Next time, it might be one that matters.' },
    { id: 'accident', org: 'Danny', from: 'Danny Delgado', address: 'danny.delgado@mailbox-mail.example', subject: 'quick question', scam: true, tactic: 'sympathy', loss: 1800,
      body: ['Hi Grandma, are you home today?', 'Something came up and I could really use your help with it. My phone’s being repaired so email is best for now.', 'Love, Danny'],
      clues: [
        { quote: 'danny.delgado@mailbox-mail.example', why: 'Danny’s address ends in mailbox.example, as in his email this morning. This one ends in mailbox-mail.example.' },
        { quote: 'My phone’s being repaired so email is best', why: 'This quietly stops you from calling him, which is the one check that would end the scam.' }],
      chat: { pay: 1800, cover: 'You pretend to be Danny, the grandson of the person. You email from a new address and say that your phone is being repaired.', goal: 'Get Rosa to send $1,800 today. The story, which you reveal bit by bit: you scraped another car, the driver agreed to settle for $1,800 without involving insurance, and you would rather tell the family yourself later.' } },
    { id: 'library', org: 'Alder Library', from: 'Alder Library', address: 'notices@alderlibrary.example', subject: 'FINAL NOTICE: action needed today', scam: false,
      body: ['Dear Patron,', 'Your reserved item will be released to the next reader if you do not act before 5 PM today.', 'View your account to pick up or extend your hold.'],
      link: { text: 'View your account', url: 'https://alderlibrary.example/holds', kind: 'info' },
      clues: [
        { quote: 'notices@alderlibrary.example', why: 'The address and the link both match the library’s real website.' },
        { quote: 'before 5 PM today', why: 'Real messages can be urgent and badly worded too. A deadline is a reason to check, not proof of a scam.' }],
      missed: 'Your book went to the next reader.' },
    { id: 'refund', org: 'DeskGuard', from: 'DeskGuard Billing', address: 'billing@deskguard.example', subject: 'Your receipt from DeskGuard', scam: true, tactic: 'trust', loss: 1250,
      body: ['Hi Rosa,', 'Thanks for staying with us. Your DeskGuard plan has renewed for another year at $189.99. Order DG-77153.', 'If you’d like to make changes or cancel, just reply to this email and Mark from our billing team will help.'],
      clues: [
        { quote: 'Your DeskGuard plan has renewed', why: 'Rosa never had one, and her bank shows no such charge. The address can’t help you here, because you don’t know this company.' },
        { quote: 'just reply to this email', why: 'The receipt is bait. Once you write to cancel, they ask for the details they need to get into your bank account.' }],
      chat: { cover: 'You pretend to be "Mark Ellis" on the billing team of DeskGuard, a made-up security software company. You are friendly and unhurried.', goal: 'Get the 6-digit code that Rosa’s bank just texted her, by calling it a "refund code". You would use it to get into her account. Ask for smaller details first, such as her online banking username.' } },
  ],
};
