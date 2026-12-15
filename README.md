# Barterbloc

**Open it: https://barterbloc.github.io**

A global barter marketplace where people trade goods, services and knowledge for time, direct swaps and courtesy instead of money. Every action is signed in the browser and sealed into a small blockchain that each visitor's browser checks for itself, so no currency or middleman sits between traders.

## What it does

- **Trading without money:** offers and requests, direct swaps, and mutual time credits (an hour of anyone's help is worth one hour). Balances always add up to zero, and credit limits grow with trust.
- **Life areas:** products, services, learning, food, housing and stays, land and real estate, rides and transport, shipping, care, and tools.
- **Trust:** star reviews from verified trades, a reputation score out of 100, vouches, and dispute resolution by community jury.
- **Community:** skill-swap matching with three-way swap circles, group trades of up to 8 people, events with RSVPs and check-ins, causes and donations, yard sales, and barter auctions.
- **Funding tracker:** a public page that follows every donated hour from donor to cause to receiver, like a fundraiser page you can audit. It shows progress towards each cause's goal, a flow map of where the hours went, a live record of each gift from signature to sealed block, and a statement for each cause that must balance (raised = granted + held). Open it at `#funding`; no account is needed to check it.
- **Donation receipts:** every gift, grant and charity sale has a numbered receipt that rechecks its own proof in the browser: the giver's signature, the block that sealed it and how deep that block is. Receipts for gifts to a cause also show where those hours went next, followed first in, first out. Members get a list of their receipts, a yearly giving statement and a CSV export. A receipt can be shared as a link (`#funding/r/<id>`). Time credits are not money, so these are not tax receipts.
- **Impact reports:** each cause has a printable, shareable report (`#funding/c/<cause>`) with its progress, a chart of hours raised and granted, who was helped and why, who gave, the checks anyone can repeat and the full statement as a table or CSV. Stewards post signed impact updates, with an optional count of people reached; the report marks those figures as reported by the steward, because the ledger can check hours but not words.
- **Volunteer hours tracker:** members log time they gave a cause, in person or online (`#volunteer`). The cause's steward confirms each log on the ledger; the steward's own hours are confirmed by an endorser. Every impact report shows the cause's volunteer hours by month and by person. Volunteer hours never change anyone's time balance.
- **Company teams:** a company or organisation starts a team, sets a yearly goal and lets colleagues in. Hours its members log for the team appear on a printable, shareable team report (`#volunteer/co/<team>`) with progress against the goal, hours by month, cause and person, and a CSV export.
- **Leaderboard and badges:** seven boards with fair-play limits and monthly seasons, plus 25 achievement badges with bronze, silver and gold levels.
- **Volunteer badges and board:** a Volunteer hours board (only steward-confirmed hours count, at most 10 h per cause per period), a ranking of company teams, and four badges: Volunteer, Good neighbour, Team player and Verifier.
- **Personal avatars:** every member gets an avatar worked out from their address and can design their own (skin, hair, outfit, extras, backdrop). The choice is a seven-digit code signed onto the ledger, and the avatar shows on the leaderboard, profiles and in the market square.
- **3D market square:** the top of the Market page shows members as their avatars around four stalls (goods, services, knowledge, gifts) and the ledger in the middle. Recent trades play out as two people meeting and handing parcels across, coloured by what changed hands. Drag to turn, click a person for their profile or a stall for its listings. It pauses off screen and stays still for people who prefer reduced motion.
- **Mentorship:** members with 5 or more completed trades and good reviews can mentor newcomers in the life areas they choose (`#mentors`). Newcomers see their best matches, scored on life area, skills they want to learn, place, shared language and reputation, and ask one mentor at a time. Sessions are logged on the ledger, an active mentorship adds 2 hours to the newcomer's credit limit, and after 2 sessions and 3 completed trades the mentor can graduate them, which earns the Mentor badge.
- **Trade protection:** every trade card shows its four protected steps (agreed, hours held, both confirm, settled) and how long the other side has left to answer. Every listing and proposal shows a safety check worked out from the ledger: the owner's record, reports, policy flags, prices far above the usual, life-area advice and your mentor.
- **Policies and compliance:** a Trust and safety page (`#safety`) with versioned policies (guidelines, no-money rule, prohibited and restricted items, regulated life areas, disputes, reviews, the mentorship code, privacy, taxes and local law), a scan of every open listing against them, a personal checklist and a downloadable barter record for tax time. The same check runs while you write a listing, and prohibited items cannot be posted.
- **Community forum:** eight boards (`#forum`): Introductions, Trading tips, Pricing and value, Looking for, Local groups, Safety and disputes, Mentoring corner, and Ideas for the commons. Threads and replies are signed on the ledger, can carry one of your listings, and are searchable. Members mark posts helpful, the person who asked picks the answer (which earns the Helper badge and community score), and three reports from members with a trade or vouch hide a post. The composer warns about payment talk, prohibited items and phone numbers or emails, and posting is rate-limited.
- **Referral program:** every member has an invite link (`#invite`) to copy, share or email. People who join with it start with 1 extra hour of credit, and once they complete a first trade with someone other than the person who invited them, that person's credit limit rises by 1 hour (up to 3) and counts toward the Ambassador badge. Rewards are credit, never money.
- **Market analytics:** a dashboard (`#analytics`) of hours traded, completed trades, active traders, new listings, completion rate, time to complete and cross-border trading, each compared with the previous period. It also shows offers against requests by life area (to find demand nobody is meeting), what trades were worth in hours, where trading happens, the most popular listings and requests still waiting for an offer. Filter by period, life area and country. Members also see their own trading: hours given and received, reply time, acceptance rate, and how their listings compare with the market middle. Every chart has a table view and a CSV download.
- **Value check:** a tool (`#value`) that compares the hours asked for a good or service with similar offers and trades on the ledger, with equal time, and with a rough industry reference (pay ratios between kinds of work, or a local price turned into hours with your own reference hour). It gives a verdict, a range chart and a suggested number of hours. It is a guide, not advice, and never handles money.
- **Network view:** a 3D map of who traded what with whom.
- **Design:** four brand identities, light, dark and high-contrast modes, and a phone-app layout.

## How the ledger works

- Each identity is an ECDSA P-256 key pair made in the browser. The private key never leaves it.
- Actions are grouped into blocks, chained by SHA-256 hash and sealed with a small proof of work. The longest valid chain wins.
- Every browser replays the whole chain and re-checks every signature and trade rule. There is no coin and no reward for sealing blocks.

## Sandbox and live commons

- **Live commons:** the shared ledger for real members. On this site it runs on a Firebase Realtime Database, reached with Firebase's own web library. The database only stores and passes along blocks, pending actions, messages and photos: every browser still checks every signature, block and trade rule itself, so the database cannot forge or change a trade.
- **Sandbox:** a demo community from ten countries, kept in your own browser's storage. Switch identities from the header to play every side of a trade, a dispute or a jury.

### What the database stores

| Path | What it holds | Rules |
| --- | --- | --- |
| `bb1/blocks` | Sealed blocks, as signed JSON | Anyone can read; signed-in members can add; nothing can be changed or deleted |
| `bb1/pool` | Signed actions waiting for a block | Anyone can read; a member can add only actions signed by an identity linked to their own account; an entry can be cleared only after it is 5 minutes old |
| `bb1/owners` | Which account each identity is linked to | Write-once; an account can read only its own links |
| `bb1/users` | Each account's encrypted key backup | Only that account can read or write it |
| `bb1/msgs` | Messages, end-to-end encrypted in the browser | Fetched one member's address at a time; write-once; sent only from an identity linked to the sender's account |
| `bb1/pics` | Listing photos as small JPEGs, named by their SHA-256 hash | Signed-in members only; write-once; browsers check each photo against its hash |
| `bb1/config/brand` | Optional default brand for everyone | Read-only; set it in the Firebase console |

The full rules are in [`database.rules.json`](database.rules.json). Paste them into the Firebase console (Realtime Database, Rules) whenever they change.

### Accounts

Anyone can browse the live commons and check the ledger without an account. To take part, a member signs in with Google or with an email address and password (Firebase Authentication), and email addresses must be verified first.

- The first time an identity acts, it is linked to the signed-in account, and that link can never move. After that, only that account can post actions or messages for the identity.
- An account can keep an encrypted backup of its identity keys, locked with a passphrase that never leaves the browser, and restore it on another device.
- The account says who may write; the signatures still say who did what. Every browser checks every signature and rule, as before.

The free Spark plan allows 1 GB stored, 10 GB of downloads a month and 100 visitors connected at once. Keep an eye on usage in the Firebase console.

### Use your own database

1. Create a Firebase project and a Realtime Database (locked mode is fine).
2. Paste [`database.rules.json`](database.rules.json) into its Rules tab and publish.
3. In Authentication, turn on the Google and Email/Password sign-in methods, and add your site's domain under Settings, Authorized domains.
4. Register a web app in Project settings and copy its config values into [`firebase-config.js`](firebase-config.js).

These values are public identifiers that every Firebase website ships, not secrets: the database rules decide who may read or write. Until `apiKey` is filled in, the live commons is read-only and sign-in stays off.

## Run it locally

No build step. The only outside code is Firebase's web library, loaded from Google's CDN in live mode. Serve the folder with any static server, for example:

```
python -m http.server 8000
```

Then open http://localhost:8000.

## Files

| File | What it is |
| --- | --- |
| `index.html` | Page shell, tabs and phone navigation |
| `app.js` | Ledger rules, sandbox, the Firebase connector, accounts, views and everything else |
| `firebase-config.js` | Public Firebase settings for the live commons |
| `database.rules.json` | Security rules for the Firebase Realtime Database |
| `app.css` | Styles for all brands and colour modes |
| `net3d.js` | The 3D network view |
| `market3d.js` | The 3D market square with avatars |
| `thumb.png` | Preview image |
