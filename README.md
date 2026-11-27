[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/Tangzhihui1998/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/Tangzhihui1998/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

# Friday Finds — Black Friday Deal Finder

A static deal finder for Black Friday 2026: 29 real deals from 7 US stores
(Amazon, Best Buy, Target, Costco, Kohl's, Walmart and The Home Depot),
across electronics, home, kitchen, toys, beauty and tools. Every deal shows
its product, store, sale price, usual price, discount, a link to the product
on the store, when the price was checked, where it was read, and an honest
"is it really a deal" signal with one sentence of evidence.

## How to run it

No build step, no network requests. Serve `app/` with any static server:

```sh
cd app
python3 -m http.server 8080
```

Then open <http://localhost:8080> in a desktop or phone browser. Search by
product name, filter by category, store and discount band, and sort by
biggest discount, lowest price, or most recently checked.

## Data sources and check time

Every price was read on **November 27, 2026, at 3:10 PM CST (Beijing
time)** from the deals source named on each deal card — the Houston News
Network Black Friday 2026 ads roundup (which names each store and price),
cross-checked for the Apple and Dyson headline deals against CNN
Underscored's Amazon Black Friday coverage of the same day. Discounts are
computed from the sale price and the usual price shown; the "is it really
a deal" signal is "New low" only where a source states a lowest-ever price,
"Good price" for a deep cut (35% off or $150+ saved), and "Routine sale"
otherwise, with the evidence written on the card. Prices move during
Black Friday — confirm the price at checkout before you buy.

Built for the make.fun Black Friday deal finder bounty: https://make.fun/bounty/black-friday-deal-finder-01
