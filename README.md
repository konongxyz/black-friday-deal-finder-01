# DealHawk — 48 Real Black Friday Deals, Ranked by True Discount

[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/konongxyz/black-friday-deal-finder-01/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/konongxyz/black-friday-deal-finder-01/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

DealHawk is a static Black Friday deal finder built for the [make.fun Black Friday deal finder bounty](https://make.fun/c/black-friday-deal-finder-01): 48 real Black Friday and Cyber Monday deals across 7 stores and 8 categories, each with its product, store, store link, sale price, usual price, discount, the time its price was checked, and an honest signal for whether it is really a deal — with the evidence for that signal on the card.

## How it works

- `app/index.html` — the page shell: header stats, cross-store comparison, filters, deal grid, method footer.
- `app/deals.js` — the 48 deals. Every price was read by the maker on 27 Nov 2026 from the deals source named on the card (PopSci, Tom's Guide, Mashable, 9to5Toys, Best Buy's own Black Friday release, Costco.com, Nintendo.com, TechRadar, The World Data, BeeBulletin). Nothing was invented.
- `app/filters.js` — pure deal math: discount percent, dollars saved, filtering, sorting, cross-store grouping, header stats.
- `app/render.js` — turns filtered deals into DOM cards.
- `app/app.js` — wires the controls; state lives in the URL query (`?q=&store=&cat=&min=&sort=&sig=`), so any filtered view is a shareable link.
- `main.ts` — copies `app/` and `screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with `buildDossier` from `vendor/makefun-frontend.ts`.

Search and filters (category, store, minimum discount, signal) all work, and the list sorts by biggest discount, most dollars saved, or price. The same product at several stores is compared in one strip, cheapest first — Beats Studio Pro, for example, is $129.99 at Costco against $149.00 at Amazon and $149.99 at Target.

## Run it

Serve `app/` with any static server and open `index.html`, or run the entrypoint:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

No build step, no network request: every file the site loads lives under `app/`, and the only external addresses are the store links on the deal cards.

## License

MIT — see [LICENSE](LICENSE).
