# Scam Drill

**An inbox game that teaches you to spot work scams by letting you fall for them safely.**

You are Sam, an operations coordinator at a small company, looking after a $12,000 team budget. Emails ping in while you work: your manager, IT, HR, vendors and the power company. Some are real and some are scams, and mistakes cost money either way. When the morning is over, a report marks every clue you could have used.

Built for ForgeHacks December 2026.

## Why

Business email scams, such as a fake invoice or a message that looks like it's from your manager, cost people and companies about $3 billion in 2025, according to the FBI's [Internet Crime Report](https://www.ic3.gov/AnnualReport/Reports/2025_IC3Report.pdf). Most training is a list of warning signs or a quiz with one screenshot per question. Real scams reach you while you are busy, look like messages you were expecting, and answer back when you doubt them. Scam Drill lets you practice that part.

## How it plays

- **A whole pretend computer.** Movable windows, a taskbar, notifications, and Mail, Browser and Phone apps.
- **Check before you decide.** Show the sender's address, see where a link really goes, check the company's staff portal, or call a number you already have.
- **Real emails matter too.** Half of the first inbox is genuine, including a scary shutoff notice and a final reminder that turn out to be real. Calling everything a scam is a losing strategy.
- **Scammers write back.** Reply to one and it adapts to what you say.
- **A running score.** You find out straight away whether each call was right, with the full explanation in the report.
- **A new inbox each day,** written around whatever fooled you.

## The scams

On the first morning, **every sender address and every link is genuine**, so "check the address" is not enough. Each scam uses a different method that attackers really use:

| Method | What happens |
| --- | --- |
| [Device code phishing](https://www.malwarebytes.com/blog/how-to/2026/09/how-device-code-phishing-gives-scammers-access-to-your-account) | A real sign-in page asks for a code, which signs the scammer's device in to your account |
| [ClickFix](https://www.group-ib.com/blog/clickfix-the-social-engineering-technique-hackers-use-to-manipulate-victims/) | A hacked site shows a fake human check that makes you paste a hidden command |
| [Hijacked account](https://abnormal.ai/threat-intelligence/digest/multiple-employees-engage-with-a-compromised-vendor-account-requesting-new-banking-details) | Your manager's real mailbox, with someone else typing |
| [Callback scam](https://blog.barracuda.com/2026/08/28/callback-phishing-fake-invoice-toad-attacks) | A real invoicing service delivers a fake bill with a phone number. Call it and Claude answers |

Later days add [app permission tricks](https://www.ic3.gov/PSA/2026/PSA260901) and at most one look-alike address.

## How it uses AI

Claude has four jobs:

1. **Plays the scammer** in live email threads and on a phone call. With each reply it also records the tactic it used and what it was trying to make you feel, which the report shows you afterwards.
2. **Plays genuine senders,** so that being able to reply doesn't give the answer away.
3. **Coaches you** on the pattern across your decisions, not just the score.
4. **Writes the next inbox,** aimed at the tricks that worked on you.

Code, not the model, decides everything that affects the result: whether a detail was given away, what it cost and what you scored. Generated emails are checked before they are used. Each address and link must use the reserved `.example` domain, each quoted clue must really appear in the email, and every scam must be one you can catch: a look-alike has to use a different domain, and the others need a phone call that exposes them. Emails that break a rule are dropped.

## Safety

- Every person, company and address is made up, and nothing is ever sent to anyone.
- Long numbers that aren't part of the game, such as a real card number, are hidden before anything reaches the model.
- The scammer can't share links, phone numbers or addresses, and only asks for the made-up details in its scenario.
- If a player seems upset or asks to stop, it drops the act and points them to real help.

## Run it

```
npm start      # then open http://localhost:8000
npm test       # rules and content tests, Node 22 or later
```

There is nothing to install and there are no API keys. The first morning is playable anywhere. The AI features work when the page is opened as a Claude artifact, where they run on the viewer's own Claude account.

## Code

| File | What it holds |
| --- | --- |
| `app/day1.js` | The first morning's emails, clues and contacts |
| `app/engine.js` | Scoring, leak detection, prompts and checks on model output |
| `app/app.js` | Game state and the desktop, mail, browser, phone and report screens |
| `app/ui.js` | Small helpers for elements, icons and sound |
| `app/wallpaper*.jpg` | Original wallpapers, rendered in code for this project |
| `test/` | Tests for the rules and the content |

Written with help from Claude Code.
