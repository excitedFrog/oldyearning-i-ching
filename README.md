# 渴慕 · Yearning I Ching

**[打开 Open it](https://excitedfrog.github.io/oldyearning-i-ching/)**

一部可在浏览器里翻开的《易经》。掷三枚铜钱，读本卦与变、互、错、综四卦，再看六十四张牌如何将经文与《密教模拟器》的八项准则并置。中英对照，中文在前。供静思与消遣之用，不作预言。卦与所问之事只存在你自己的浏览器里。

An illustrated Book of Changes for the browser. Cast three coins, read the figure and its four relatives, and browse 64 cards that set the classical text beside eight principles from _Cultist Simulator_.

It is made for reflection and entertainment. It predicts nothing.

## What it does

- Casts with the browser's random number generator, or takes throws you make with your own coins.
- Shows the original, changed, nuclear, opposite and reversed figures, follows each changing line into all five, and says which passage applies to your cast.
- Prints the received Chinese text of the judgment, 彖傳, 大象, line texts and 小象, each with a modern Chinese note, and gives every figure and line a 渴慕 Yearning in Chinese and English.
- Compares the principles of two figures by what their relation asks.
- Draws the 纳甲 six-line chart from the date and hour of your first throw, in your own time zone.

## Your readings stay with you

There is no account, and readings and questions are never sent anywhere. Finished readings and their questions are saved in your browser's local storage. Use **Export** in History to keep a copy, because clearing site data deletes them. **Import** adds the readings from such a file.

A build with a `VITE_ANALYTICS_TOKEN` counts visits with [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/), which uses no cookies, and says so at the foot of the page. The counter runs in a separate empty page, `visit.html`, and is not given your readings, your questions or the section you are in. A build without the token has no counter.

## Run it

```bash
npm install
npm run dev
npm test
npm run build
```

A push to `main` publishes the `dist` folder to GitHub Pages.

## Sources and credits

- The Chinese text follows the received 周易 and 易傳 as transcribed at [Chinese Wikisource](https://zh.wikisource.org/wiki/周易).
- The English and Chinese readings and the 64 card illustrations were made with AI. They are one interpretation of the classic and not a translation of it.
- This is unofficial content based on _Cultist Simulator_ by Weather Factory Ltd. The eight principles and their icons are theirs, used under the [Sixth History Community Licence](https://weatherfactory.biz/sixth-history-community-licence/). It is not affiliated with or endorsed by Weather Factory. You can find out more and support _Cultist Simulator_ at [weatherfactory.biz](https://weatherfactory.biz/cultist-simulator/).
- Fonts: EB Garamond, Source Serif 4 and DM Sans, under the SIL Open Font License.
- Calendar calculations: [lunar-typescript](https://github.com/6tail/lunar-typescript), MIT.

See `NOTICES.txt` for the full licence texts.
