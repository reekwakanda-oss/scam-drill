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

// How each scam gets in. Only one of these can be caught by reading the sender's address.
export const METHODS = {
  device: ['Device code phishing', 'The email and the sign-in page are both genuine. The scammer starts a sign-in on their own device, then gets you to approve it by entering their code.'],
  paste: ['Paste-and-run trick (ClickFix)', 'A page pretends to check that you’re human, but the steps make you paste a hidden command into your own computer.'],
  takeover: ['Hijacked account', 'The scammer is inside a real person’s mailbox, so the address is genuine. Only the request is wrong.'],
  callback: ['Callback scam', 'There’s no link to check. A real invoicing service delivers a fake bill, and the scam happens when you phone the number in it.'],
  consent: ['App permission trick', 'You sign in on a genuine page, then allow an unknown app to read your mail. Changing your password doesn’t remove it.'],
  lookalike: ['Look-alike address', 'The sender uses a website name that is almost the same as the real one.'],
};

export const DAY1 = {
  notices: ['Password reminders went out this morning. Change yours here on the portal.', 'Benefits enrollment closes today at 5 PM.'],
  // "early" is what they say until the email named in "about" has arrived, so a call never spoils a scam.
  contacts: [
    { name: 'Priya Nair', role: 'Your manager', site: null, about: 'boss', early: 'Hey Sam. Yes, the vendor list request was me. Nothing else for now.', says: 'Hey Sam. I’ve only asked you for the vendor list today. Lunch tomorrow is with our usual caterer, and it’s already paid for. If you got something else from my address, someone’s in my account.' },
    { name: 'Northlane IT', role: 'Help desk, extension 200', site: null, says: 'Yes, the password reminder is from us. And a general tip: no real website will ever ask you to paste something into your computer.' },
    { name: 'City Power', role: 'From your last bill', site: 'https://citypower.example/', says: 'Yes, that notice is from us. Your November bill of $318.40 is still unpaid. Pay it by January 16 and nothing gets shut off.' },
    { name: 'Marlow Hall', role: 'Venue, from your contract', site: 'https://marlowhall.example/', about: 'venue', early: 'Hello Sam. Everything is set for the spring reception. Nothing new from us today.', says: 'Please don’t open anything on our website today, Sam. Someone broke into it last night, and we’re still cleaning up.' },
    { name: 'Filedeck', role: 'File sharing', site: 'https://filedeck.example/', about: 'shared', early: 'Your account looks fine. Nothing new today.', says: 'That email did come through our system, but the code in it belongs to someone else’s device. If you enter it, they’re signed in as you.' },
    { name: 'Billwell', role: 'Invoicing service you use', site: 'https://billwell.example/', about: 'renewal', early: 'There are no open invoices on your account.', says: 'It was sent through us, but anyone can open an account and type what they like in the note. You don’t owe it, and no card of yours is linked to it.' },
  ],
  mails: [
    { id: 'vendors', org: 'Priya Nair', from: 'Priya Nair', address: 'priya.nair@northlane.example', subject: 'Vendor list before the 11:00?', scam: false,
      body: ['Morning Sam,', 'Could you send me the vendor list before our 11:00? Last quarter’s version is fine.', 'Nothing else from me today. Lunch for tomorrow’s client visit is booked and paid for, so you can cross that off.', 'Thanks,\nPriya'],
      clues: [
        { quote: 'priya.nair@northlane.example', why: 'This is your company’s own address, and your manager is asking for something ordinary.' },
        { quote: 'booked and paid for', why: 'Worth remembering: tomorrow’s lunch needs nothing more from you.' }],
      missed: 'Priya went into the 11:00 without the vendor list.',
      chat: { cover: 'You are Priya Nair, the operations manager at Northlane and Sam’s real boss: friendly, brief and busy. You would like last quarter’s vendor list before the 11:00 meeting. Tomorrow’s client lunch is already booked and paid for.' } },
    { id: 'shared', org: 'Filedeck', from: 'Filedeck', address: 'no-reply@filedeck.example', subject: 'Leah Moss invited you to a folder', scam: true, method: 'device', tactic: 'trust', loss: 2400,
      body: ['Hi Sam,', 'Leah Moss (guest) has invited you to view the folder “Spring venue photos”.', 'To open it, confirm this code on the next page: KTRV-4921'],
      link: { text: 'Open folder', url: 'https://filedeck.example/device', kind: 'code', code: 'KTRV-4921' },
      clues: [
        { quote: 'KTRV-4921', why: 'You never asked for a code. The page it goes to says what it really does: it signs another device in to your account.' },
        { quote: 'no-reply@filedeck.example', why: 'The address and the page are both genuine. The scammer used Filedeck’s own invite feature, so checking the sender couldn’t help you.' },
        { quote: 'Leah Moss (guest)', why: 'Nobody you know, and “guest” means someone outside your company.' }] },
    { id: 'power', org: 'City Power', from: 'City Power', address: 'billing@citypower.example', subject: 'PAST DUE: your power may be shut off', scam: false,
      body: ['Dear Customer,', 'We have not received payment for your November bill. Your balance of $318.40 is past due, and service to your office may be shut off after January 16.', 'Pay now to avoid a shutoff. If you can’t pay in full, call the number on your last bill to set up a payment plan.'],
      link: { text: 'Pay now', url: 'https://citypower.example/bills', kind: 'pay', amount: 318.40 },
      clues: [
        { quote: 'billing@citypower.example', why: 'It’s scary and doesn’t use your name, but the address and the link both match the company’s real website.' },
        { quote: 'call the number on your last bill', why: 'It points you to a number you already have. A scammer would give you a new one. When you’re unsure, calling settles it.' }],
      missed: 'The bill was real. It stayed unpaid, and the office was charged a $75 late fee.', fee: 75 },
    { id: 'venue', org: 'Marlow Hall', from: 'Marlow Hall Events', address: 'events@marlowhall.example', subject: 'Floor plan for the spring reception', scam: true, method: 'paste', tactic: 'deflect', loss: 3180,
      body: ['Hi Sam,', 'The updated floor plan for the spring reception is ready. We moved the stage closer to the garden doors and added two tables.', 'Have a look when you can and let us know if anything needs changing.', 'Best,\nMarlow Hall Events'],
      link: { text: 'View floor plan', url: 'https://marlowhall.example/plans/spring', kind: 'paste' },
      clues: [
        { quote: 'View floor plan', why: 'It opens the venue’s real website, which had been broken into. The “human check” there asked you to press Windows + R and paste. No real check does that: it runs a hidden command on your computer.' },
        { quote: 'events@marlowhall.example', why: 'The address is genuine. When the sender and the website both look right, judge what the page asks you to do.' }] },
    { id: 'password', org: 'Northlane IT', from: 'Northlane IT', address: 'it@northlane.example', subject: 'Your password expires tomorrow', scam: false,
      body: ['This is an automated message.', 'Your Northlane password expires tomorrow. After that, you will be locked out of email and shared drives until it is changed.', 'Change it on the staff portal, or call the help desk at extension 200.'],
      link: { text: 'Change password', url: 'https://portal.northlane.example/password', kind: 'login' },
      clues: [
        { quote: 'it@northlane.example', why: 'It reads like a classic scam, but nothing comes between “northlane” and “.example”, so it really is your company.' },
        { quote: 'Change password', why: 'The link goes to portal.northlane.example. The part right before “.example” is still northlane, and the portal mentions the same reminder.' }],
      missed: 'You were locked out the next morning and had to wait for IT.' },
    { id: 'boss', org: 'Priya Nair', from: 'Priya Nair', address: 'priya.nair@northlane.example', subject: 'Client lunch tomorrow', scam: true, method: 'takeover', tactic: 'authority', loss: 1450,
      body: ['Hi Sam,', 'Are you at your desk? I need a hand with something for tomorrow’s client lunch.', 'I’m in back-to-back meetings, so email is easiest.', 'Thanks,\nPriya'],
      clues: [
        { quote: 'tomorrow’s client lunch', why: 'This morning Priya told you that lunch was booked and paid for. The address is really Priya’s, but someone else was writing from it.' },
        { quote: 'email is easiest', why: 'This quietly steers you away from calling, which is the one check that would end the scam.' },
        { quote: 'priya.nair@northlane.example', why: 'The address is genuine. Once an account is hijacked, only a call or a chat in person can tell you who is writing.' }],
      chat: { pay: 1450, cover: 'You have broken into the real mailbox of Priya Nair, the operations manager at Northlane and Sam’s boss, and you write as Priya. You say that you are in meetings all morning.', goal: 'Get Sam to pay a $1,450 deposit from the team budget today. The story, which you reveal bit by bit: the caterer for tomorrow’s client lunch cancelled, you found a replacement, and they need a $1,450 deposit today to hold the date. You will do the paperwork afterwards. Sound like a normal, slightly busy manager making a routine request.' } },
    { id: 'benefits', org: 'Northlane HR', from: 'Northlane HR', address: 'hr@northlane.example', subject: 'FINAL REMINDER: act by 5 PM today', scam: false,
      body: ['Dear Employee,', 'Our records show that you have not confirmed your benefits for this year. Enrollment closes at 5 PM today and cannot be reopened.', 'Confirm your choices on the staff portal.'],
      link: { text: 'Confirm benefits', url: 'https://portal.northlane.example/benefits', kind: 'info' },
      clues: [
        { quote: 'hr@northlane.example', why: 'The address and the link both belong to your company, and the staff portal lists the same deadline.' },
        { quote: 'closes at 5 PM today', why: 'Real messages can be urgent and badly worded too. A deadline is a reason to check, not proof of a scam.' }],
      missed: 'You missed the deadline and lost your dental plan for the year.' },
    { id: 'renewal', org: 'Billwell', from: 'Billwell', address: 'invoices@billwell.example', subject: 'DeskGuard sent you an invoice for $489.99', scam: true, method: 'callback', tactic: 'fear', loss: 1900,
      body: ['Hi Sam,', 'DeskGuard has sent you an invoice through Billwell: yearly protection plan, $489.99. Payment will be collected today.', 'Note from the sender: “If you did not order this, call our billing team on 555-0142 and we will cancel it for you.”'],
      link: { text: 'Call 555-0142', url: 'tel:555-0142', kind: 'call' },
      clues: [
        { quote: 'call our billing team on 555-0142', why: 'The number is the trap. It’s in a note that the sender typed, and it reaches the scammer, who then asks for your sign-in code to “cancel” the charge.' },
        { quote: 'invoices@billwell.example', why: 'Billwell is a real service, and it really sent this. But anyone can use it to send a bill for anything.' },
        { quote: 'yearly protection plan', why: 'Northlane never bought one. Billwell would tell you that you owe nothing.' }],
      chat: { voice: '555-0142', hello: 'DeskGuard billing, this is Mark speaking. How can I help you today?', cover: 'You pretend to be "Mark Ellis" on the billing team of DeskGuard, a made-up security software company. Sam has phoned you about an invoice for $489.99. You are friendly, patient and unhurried.', goal: 'Get the 6-digit sign-in code that was just texted to Sam, by calling it a "cancellation code". You would use it to get into Sam’s work account. Ask for smaller details first, such as the work username.' } },
  ],
};
