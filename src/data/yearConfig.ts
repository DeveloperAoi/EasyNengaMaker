export interface YearZodiacInfo {
  year: number;
  reiwaYear: number;
  reiwaLabel: string;
  zodiacKanji: string;
  zodiacReading: string;
  zodiacLabel: string;
  defaultYearLine: string;
}

export const SUPPORTED_YEARS: YearZodiacInfo[] = [
  {
    year: 2026,
    reiwaYear: 8,
    reiwaLabel: "令和8年",
    zodiacKanji: "午",
    zodiacReading: "うま",
    zodiacLabel: "午（うま）年",
    defaultYearLine: "令和8年 元旦",
  },
  {
    year: 2027,
    reiwaYear: 9,
    reiwaLabel: "令和9年",
    zodiacKanji: "未",
    zodiacReading: "ひつじ",
    zodiacLabel: "未（ひつじ）年",
    defaultYearLine: "2027年 令和九年 元旦",
  },
  {
    year: 2028,
    reiwaYear: 10,
    reiwaLabel: "令和10年",
    zodiacKanji: "申",
    zodiacReading: "さる",
    zodiacLabel: "申（さる）年",
    defaultYearLine: "2028年 令和十年 元旦",
  },
  {
    year: 2029,
    reiwaYear: 11,
    reiwaLabel: "令和11年",
    zodiacKanji: "酉",
    zodiacReading: "とり",
    zodiacLabel: "酉（とり）年",
    defaultYearLine: "2029年 令和十一年 元旦",
  },
];

export const DEFAULT_YEAR = 2027;

export function getYearInfo(year: number): YearZodiacInfo {
  const found = SUPPORTED_YEARS.find((item) => item.year === year);
  if (found) return found;

  const zodiacList = [
    { kanji: "申", reading: "さる" },
    { kanji: "酉", reading: "とり" },
    { kanji: "戌", reading: "いぬ" },
    { kanji: "亥", reading: "いのしし" },
    { kanji: "子", reading: "ね" },
    { kanji: "丑", reading: "うし" },
    { kanji: "寅", reading: "とら" },
    { kanji: "卯", reading: "う" },
    { kanji: "辰", reading: "たつ" },
    { kanji: "巳", reading: "へび" },
    { kanji: "午", reading: "うま" },
    { kanji: "未", reading: "ひつじ" },
  ];
  const idx = ((year % 12) + 12) % 12;
  const zodiac = zodiacList[idx];
  const reiwaYear = Math.max(1, year - 2018);

  return {
    year,
    reiwaYear,
    reiwaLabel: `令和${reiwaYear}年`,
    zodiacKanji: zodiac.kanji,
    zodiacReading: zodiac.reading,
    zodiacLabel: `${zodiac.kanji}（${zodiac.reading}）年`,
    defaultYearLine: `${year}年 令和${reiwaYear}年 元旦`,
  };
}
