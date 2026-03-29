# Žolík

Online multiplayer Slovak card game (rummy variant). Play with 2-6 friends in real time.

**Play now: [zolik-red.vercel.app](https://zolik-red.vercel.app)**

## Rules

- 2 standard decks + 4 jokers (108 cards)
- Form melds: runs of the same suit or sets of the same rank (min 3 cards)
- First laydown requires 51+ points and at least one pure sequence
- Turn: Draw → Play (meld, lay off, swap joker) → Discard
- Jokers are wild (50 penalty points if left in hand)
- Scoring: A=15, J/Q/K=10, 2-10=face value, Joker=50
- Game ends when someone reaches 500 points — lowest score wins

## Tech Stack

- Next.js (App Router)
- Tailwind CSS
- Upstash Redis (shared game state)
- Deployed on Vercel

## Development

```bash
npm install
npm run dev
```

Requires `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` environment variables (create a free database at [console.upstash.com](https://console.upstash.com)).
