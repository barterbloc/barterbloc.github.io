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

This repository is a static site with no server.

- **Sandbox (works here):** a demo community from ten countries, kept in your own browser's storage. Switch identities from the header to play every side of a trade, a dispute or a jury.
- **Live commons (off here):** the shared ledger needs a database to pass blocks between visitors. The Claude-hosted version of Barterbloc provides one. On GitHub Pages the app detects that it is missing and shows the sandbox instead.

To run the live commons on this site, connect a shared store (for example Firebase or Supabase) in place of `DbStore` in `app.js`.

## Run it locally

No build step and no dependencies. Serve the folder with any static server, for example:

```
python -m http.server 8000
```

Then open http://localhost:8000.

## Files

| File | What it is |
| --- | --- |
| `index.html` | Page shell, tabs and phone navigation |
| `app.js` | Ledger rules, sandbox, views and everything else |
| `app.css` | Styles for all brands and colour modes |
| `net3d.js` | The 3D network view |
| `thumb.png` | Preview image |
