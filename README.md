<p align="center"><img src="docs/banner.svg" alt="Savely: save for what matters, on time" width="100%"></p>

# Savely

A savings planner for the things you are putting money aside for: a trip, a car, an emergency fund, a wedding, Umrah. Tell Savely what each goal costs and when you want it, and it works out what to put aside each month, checks whether you are on track, and gives you the date you will really get there at your current pace.

No account, no bank link, no server, no tracking. Everything stays in your browser and it works offline.

## Features

- **What it takes, in plain numbers.** Each goal with a date shows what you need per month, per week and per day to make it, and how many days are left.
- **On track or not.** Savely compares what you have with a steady plan from the day you started to your date, and tells you if you are ahead, on track or behind, and by how much.
- **Your real pace and a finish date.** It measures what you actually put aside over the last three months and tells you the day you will reach the goal, and whether that is before or after your date. Money that was already there when you started does not inflate the pace.
- **What if I saved more?** Type any monthly amount and see straight away when you would get there.
- **One budget for all your goals.** Enter what you can save each month and choose how to share it: dates first (each dated goal gets what it needs, nearest date first, the rest by priority), by priority (high, normal and low get 4, 2 and 1 shares), or evenly. No goal gets more than it still needs, every cent is accounted for, and if the budget is short of what your dates need, it says by how much. One tap puts the whole month aside.
- **Saving challenges.** The 52-week challenge (week n saves n times the first week, or biggest weeks first) and the 100-envelope challenge (envelopes of 1 to 100 times an amount, opened in a random order), each as a grid to tick off. The status follows the weeks, not a straight line.
- **Milestones.** A small celebration at 25, 50, 75 and 100 percent, once each.
- **Ten ready-made goals.** Emergency fund, trip, phone, laptop, car, home, wedding, Umrah, studies and gifts, each with a sensible date, icon and priority.
- **Money in and out.** Add money or take some out with a date and a note; you cannot take out more than the goal holds. A chart shows each goal's savings over time against its target.
- **Insights.** Total saved, this month, how many months in a row you saved, goals reached, a 12-month chart of money in and out, and the full history with a filter and CSV export.
- **Any currency.** Dinar, euro, dollar, pound, dirham, riyal and more, one per goal. Amounts can be typed the way you write them: `1 500`, `1,500.50`, `1.500,50`, `2k` or with Arabic digits.
- **Undo.** Every change can be undone from the message that appears.
- **Your data, your files.** Save a full backup as JSON and restore it on another device.
- **Three languages.** English, French and Arabic, with right-to-left layout and Arabic plural forms.
- **Light and dark.** Follows your device, or pick one.
- **Offline and installable.** A service worker caches the app; add it to your home screen and it opens like an app.

Want to look around first? On the first screen, tap **Try with sample goals**.

## Keyboard

| Key | Action |
| --- | --- |
| N | New goal |
| G | Goals |
| P | Monthly plan |
| I | Insights |
| Esc | Close a dialog |

## Run it

It's a static site with no build step and no dependencies.

```sh
npm start          # serves on http://localhost:8000
```

Or open `index.html` directly (the offline cache needs a server).

## Tests

```sh
npm test
```

The tests cover reading typed amounts, what each goal needs, pace and finish dates, on-track status, milestones, the budget split, both challenges, monthly totals and streaks, CSV export, loading saved data, the offline cache, and that every language has every string.

## How it's built

- `core.js`: money, dates, goals, pace, forecasts, the budget split and the challenges, with no access to the page so it can be tested in Node. Amounts are kept in whole cents so totals never drift.
- `i18n.js`: the English, French and Arabic text.
- `app.js`: the screens, dialogs and storage.
- `sw.js`: the offline cache.

## License

MIT
