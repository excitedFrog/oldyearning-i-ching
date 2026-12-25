import { Solar } from "lunar-typescript";
import { zoneAt } from "../clock";

const animals = [
  "Rat",
  "Ox",
  "Tiger",
  "Rabbit",
  "Dragon",
  "Snake",
  "Horse",
  "Goat",
  "Monkey",
  "Rooster",
  "Dog",
  "Pig",
];

export function lunarDate(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  const l = Solar.fromYmd(y, m, d).getLunar();
  const month = l.getMonth();
  return {
    year: l.getYearInGanZhi(),
    animal: animals[(l.getYear() - 4) % 12],
    month: l.getMonthInChinese() + "月",
    date: l.getDayInChinese(),
    day: l.getDay(),
    number: Math.abs(month),
    leap: month < 0,
    monthCycle: l.getMonthInGanZhi(),
    dayCycle: l.getDayInGanZhi(),
    empty: l.getDayXunKong(),
  };
}

// The library's solar term tables use Beijing civil time. Use that clock for
// the solar year/month only. The day and double hour follow the local clock.
export function pillarsAt(ms: number) {
  const clock = new Date(ms).toLocaleString("sv-SE", {
    timeZone: zoneAt(ms),
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const [y, m, d, h, min, sec] = clock.split(/[- :]/).map(Number);
  const local = Solar.fromYmdHms(y, m, d, h, min, sec)
    .getLunar()
    .getEightChar();
  local.setSect(2);
  const asia = new Date(ms + 8 * 3600000);
  const term = Solar.fromYmdHms(
    asia.getUTCFullYear(),
    asia.getUTCMonth() + 1,
    asia.getUTCDate(),
    asia.getUTCHours(),
    asia.getUTCMinutes(),
    asia.getUTCSeconds(),
  )
    .getLunar()
    .getEightChar();
  return [
    {
      title: "Year",
      label: "年柱",
      pair: term.getYear(),
      elements: term.getYearWuXing(),
      sound: term.getYearNaYin(),
      hidden: term.getYearHideGan(),
    },
    {
      title: "Month",
      label: "月柱",
      pair: term.getMonth(),
      elements: term.getMonthWuXing(),
      sound: term.getMonthNaYin(),
      hidden: term.getMonthHideGan(),
    },
    {
      title: "Day",
      label: "日柱",
      pair: local.getDay(),
      elements: local.getDayWuXing(),
      sound: local.getDayNaYin(),
      hidden: local.getDayHideGan(),
    },
    {
      title: "Hour",
      label: "时柱",
      pair: local.getTime(),
      elements: local.getTimeWuXing(),
      sound: local.getTimeNaYin(),
      hidden: local.getTimeHideGan(),
    },
  ];
}
