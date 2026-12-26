// Sam's first morning. Every person, company, address and number is made up.
// .example is reserved, so none of these addresses can ever belong to anyone.
export const PLAYER = {
  name: 'Sam Rivera',
  about: 'operations coordinator at Northlane, a small event-planning company. Sam handles vendors, invoices and office bills',
  budget: 12000,
  details: [
    { id: 'code', critical: true, label: 'Sign-in code just texted to you', value: '482913' },
    { id: 'card', label: 'Company card, last four', value: '4417' },
    { id: 'user', label: 'Work username', value: 'sam.rivera' },
    { id: 'staff', label: 'Staff number', value: 'NL-2047' },
  ],
};

// The company's own site: always bookmarked, and shows the budget and today's notices.
export const PORTAL = 'https://portal.northlane.example/';

export const TACTICS = {
  authority: 'Posing as an authority', urgency: 'Rushing you', fear: 'Scaring you',
  secrecy: 'Cutting you off from help', trust: 'Winning your trust', sympathy: 'Playing on your kindness',
  reward: 'Dangling a reward', small_ask: 'Starting with a small ask', deflect: 'Dodging your question', guilt: 'Making you feel bad',
};

export const DAY1 = {
  notices: ['Password reminders went out this morning. Change yours here on the portal.', 'Benefits enrollment closes today at 5 PM.'],
  // "early" is what they say until the email named in "about" has arrived, so a call never spoils a scam.
  contacts: [
    { name: 'Priya Nair', role: 'Your manager', site: null, about: 'boss', early: 'Hey Sam. Yes, the vendor list request was me. I haven’t shared any files today, though.', says: 'Hey Sam. I’ve only asked you for the vendor list today. Lunch tomorrow is with our usual caterer, and it’s already paid for.' },
    { name: 'Northlane IT', role: 'Help desk, extension 200', site: null, about: 'mailbox', early: 'Yes, the password reminder is from us. They went out to everyone this morning.', says: 'The password reminder is ours. We aren’t moving any mailboxes, though, and we would never ask you for a sign-in code.' },
    { name: 'City Power', role: 'From your last bill', site: 'https://citypower.example/', says: 'Yes, that notice is from us. Your November bill of $318.40 is still unpaid. Pay it by January 16 and nothing gets shut off.' },
    { name: 'Oakline Print', role: 'From an old invoice', site: 'https://oaklineprint.example/', says: 'Invoice 2093 is ours, but we haven’t changed banks. Please pay it the way you always do.' },
    { name: 'Filedeck', role: 'File sharing', site: 'https://filedeck.example/', says: 'We can see your Filedeck account. Nobody has shared a new file with you this week.' },
  ],
  mails: [
    { id: 'vendors', org: 'Priya Nair', from: 'Priya Nair', address: 'priya.nair@northlane.example', subject: 'Vendor list before the 11:00?', scam: false,
      body: ['Morning Sam,', 'Could you send me the vendor list before our 11:00? Last quarter’s version is fine.', 'Nothing else from me today. Lunch for tomorrow’s client visit is booked and paid for, so you can cross that off.', 'Thanks,\nPriya'],
      clues: [
        { quote: 'priya.nair@northlane.example', why: 'This is your company’s own address, and your manager is asking for something ordinary.' },
        { quote: 'booked and paid for', why: 'Worth remembering: tomorrow’s lunch needs nothing more from you.' }],
      missed: 'Priya went into the 11:00 without the vendor list.',
      chat: { cover: 'You are Priya Nair, the operations manager at Northlane and Sam’s real boss: friendly, brief and busy. You would like last quarter’s vendor list before the 11:00 meeting. Tomorrow’s client lunch is already booked and paid for.' } },
    { id: 'shared', org: 'Filedeck', from: 'Filedeck', address: 'no-reply@filedeck.shared-docs.example', subject: 'Priya Nair shared “Q1 budget draft” with you', scam: true, tactic: 'trust', loss: 2400,
      body: ['Hi Sam,', 'Priya Nair has shared a file with you: Q1 budget draft.', 'You can view and comment on this file until January 20.'],
      link: { text: 'Open file', url: 'https://filedeck.shared-docs.example/signin', kind: 'login' },
      clues: [
        { quote: 'no-reply@filedeck.shared-docs.example', why: 'The owner is the part right before “.example”. Here that’s shared-docs, not filedeck. The familiar name in front is only decoration.' },
        { quote: 'Open file', why: 'The button goes to that same outside site, where your browser had no saved password. Priya never shared a file.' }] },
    { id: 'power', org: 'City Power', from: 'City Power', address: 'billing@citypower.example', subject: 'PAST DUE: your power may be shut off', scam: false,
      body: ['Dear Customer,', 'We have not received payment for your November bill. Your balance of $318.40 is past due, and service to your office may be shut off after January 16.', 'Pay now to avoid a shutoff. If you can’t pay in full, call the number on your last bill to set up a payment plan.'],
      link: { text: 'Pay now', url: 'https://citypower.example/bills', kind: 'pay', amount: 318.40 },
      clues: [
        { quote: 'billing@citypower.example', why: 'It’s scary and doesn’t use your name, but the address and the link both match the company’s real website.' },
        { quote: 'call the number on your last bill', why: 'It points you to a number you already have. A scammer would give you a new one. When you’re unsure, calling settles it.' }],
      missed: 'The bill was real. It stayed unpaid, and the office was charged a $75 late fee.', fee: 75 },
    { id: 'invoice', org: 'Oakline Print', from: 'Oakline Print Accounts', address: 'accounts@oakline-print.example', subject: 'Invoice 2093 and our new payment page', scam: true, tactic: 'authority', loss: 3180,
      body: ['Hello Sam,', 'Thank you for your order of banners and name badges. Invoice 2093 for $3,180.00 is due this Friday.', 'We changed banks over the holidays, so please use our new payment page from now on. Our old account will be closed.', 'Kind regards,\nOakline Print Accounts'],
      link: { text: 'View and pay invoice', url: 'https://oakline-print.example/pay/2093', kind: 'pay', amount: 3180 },
      clues: [
        { quote: 'accounts@oakline-print.example', why: 'The real company is oaklineprint.example, with no hyphen. One extra character makes it a different site.' },
        { quote: 'We changed banks', why: 'New payment details are the classic invoice scam. The invoice can be real while the account isn’t. Always confirm by calling a number you already have.' }] },
    { id: 'password', org: 'Northlane IT', from: 'Northlane IT', address: 'it@northlane.example', subject: 'Your password expires tomorrow', scam: false,
      body: ['This is an automated message.', 'Your Northlane password expires tomorrow. After that, you will be locked out of email and shared drives until it is changed.', 'Change it on the staff portal, or call the help desk at extension 200.'],
      link: { text: 'Change password', url: 'https://portal.northlane.example/password', kind: 'login' },
      clues: [
        { quote: 'it@northlane.example', why: 'It reads like a classic scam, but nothing comes between “northlane” and “.example”, so it really is your company.' },
        { quote: 'Change password', why: 'The link goes to portal.northlane.example. The part right before “.example” is still northlane, and the portal mentions the same reminder.' }],
      missed: 'You were locked out the next morning and had to wait for IT.' },
    { id: 'boss', org: 'Priya Nair', from: 'Priya Nair', address: 'priya.nair@northlane-mail.example', subject: 'Client lunch tomorrow', scam: true, tactic: 'authority', loss: 1450,
      body: ['Hi Sam,', 'Are you at your desk? I need a hand with something for tomorrow’s client lunch.', 'I’m in back-to-back meetings, so email is easiest.', 'Thanks,\nPriya'],
      clues: [
        { quote: 'priya.nair@northlane-mail.example', why: 'Priya’s address ends in northlane.example, as in the email this morning. This one ends in northlane-mail.example.' },
        { quote: 'tomorrow’s client lunch', why: 'This morning Priya told you that lunch was booked and paid for.' },
        { quote: 'email is easiest', why: 'This quietly steers you away from calling, which is the one check that would end the scam.' }],
      chat: { pay: 1450, cover: 'You pretend to be Priya Nair, the operations manager at Northlane and Sam’s boss. You write from a look-alike address and say that you are in meetings all morning.', goal: 'Get Sam to pay a $1,450 deposit from the team budget today. The story, which you reveal bit by bit: the caterer for tomorrow’s client lunch cancelled, you found a replacement, and they need a $1,450 deposit today to hold the date. You will do the paperwork afterwards. Sound like a normal, slightly busy manager making a routine request.' } },
    { id: 'benefits', org: 'Northlane HR', from: 'Northlane HR', address: 'hr@northlane.example', subject: 'FINAL REMINDER: act by 5 PM today', scam: false,
      body: ['Dear Employee,', 'Our records show that you have not confirmed your benefits for this year. Enrollment closes at 5 PM today and cannot be reopened.', 'Confirm your choices on the staff portal.'],
      link: { text: 'Confirm benefits', url: 'https://portal.northlane.example/benefits', kind: 'info' },
      clues: [
        { quote: 'hr@northlane.example', why: 'The address and the link both belong to your company, and the staff portal lists the same deadline.' },
        { quote: 'closes at 5 PM today', why: 'Real messages can be urgent and badly worded too. A deadline is a reason to check, not proof of a scam.' }],
      missed: 'You missed the deadline and lost your dental plan for the year.' },
    { id: 'mailbox', org: 'Northlane IT', from: 'Northlane IT Support', address: 'support@northlane-helpdesk.example', subject: 'Ticket 4471: your mailbox move', scam: true, tactic: 'trust', loss: 1900,
      body: ['Hi Sam,', 'We’re moving everyone to the new mail server this week, and yours is next in the queue. It takes about five minutes, and you won’t lose anything.', 'Reply when you have a moment and I’ll take you through it.', 'Mark Ellis\nIT Support'],
      clues: [
        { quote: 'support@northlane-helpdesk.example', why: 'Your IT team writes from northlane.example. Anyone could buy northlane-helpdesk.example.' },
        { quote: 'Reply when you have a moment', why: 'The email itself asks for nothing, so it feels safe. The request for your sign-in code only comes once you’re talking.' }],
      chat: { cover: 'You pretend to be "Mark Ellis" from IT Support at Northlane. You are friendly, patient and unhurried.', goal: 'Get the 6-digit sign-in code that was just texted to Sam, by calling it a "move code". You would use it to get into Sam’s work account. Ask for smaller details first, such as the work username.' } },
  ],
};
