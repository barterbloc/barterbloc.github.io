# Barterbloc

A global barter marketplace where people trade goods, services and knowledge for time, direct swaps and courtesy instead of money. Every action is signed in the browser and sealed into a small blockchain that each visitor's browser checks for itself, so no currency or middleman sits between traders.

## What it does

- **Trading without money:** offers and requests, direct swaps, and mutual time credits (an hour of anyone's help is worth one hour). Balances always add up to zero, and credit limits grow with trust.
- **Life areas:** products, services, learning, food, housing and stays, land and real estate, rides and transport, shipping, care, and tools.
- **Trust:** star reviews from verified trades, a reputation score out of 100, vouches, and dispute resolution by community jury.
- **Community:** skill-swap matching with three-way swap circles, group trades of up to 8 people, events with RSVPs and check-ins, causes and donations, yard sales, and barter auctions.
- **Leaderboard and badges:** six boards with fair-play limits and monthly seasons, plus 18 achievement badges with bronze, silver and gold levels.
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
| `bb1/blocks` | Sealed blocks, as signed JSON | Anyone can read and add; nothing can be changed or deleted |
| `bb1/pool` | Signed actions waiting for a block | Anyone can read and add; an entry can be cleared only after it is 5 minutes old, and browsers clear only entries already sealed |
| `bb1/msgs` | Messages, end-to-end encrypted in the browser | Fetched one member's address at a time; write-once |
| `bb1/pics` | Listing photos as small JPEGs, named by their SHA-256 hash | Write-once; browsers check each photo against its hash |
| `bb1/config/brand` | Optional default brand for everyone | Read-only; set it in the Firebase console |

The full rules are in [`database.rules.json`](database.rules.json). Paste them into the Firebase console (Realtime Database, Rules) whenever they change.

There are no accounts: anyone can add data. Junk is ignored, because browsers check everything, but it still takes up space, so keep an eye on usage in the Firebase console. The free Spark plan allows 1 GB stored, 10 GB of downloads a month and 100 visitors connected at once.

### Use your own database

1. Create a Firebase project and a Realtime Database (locked mode is fine).
2. Paste [`database.rules.json`](database.rules.json) into its Rules tab and publish.
3. Set `FB_URL` near the top of the storage section of `app.js` to your database URL.

Set `FB_URL` to an empty string to switch the live commons off and offer only the sandbox.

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
| `app.js` | Ledger rules, sandbox, the Firebase connector, views and everything else |
| `database.rules.json` | Security rules for the Firebase Realtime Database |
| `app.css` | Styles for all brands and colour modes |
| `net3d.js` | The 3D network view |
| `thumb.png` | Preview image |
