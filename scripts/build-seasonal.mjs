import { build } from "esbuild";
import { readFile } from "node:fs/promises";

const calendarLicense = await readFile(new URL("../node_modules/lunar-javascript/LICENSE", import.meta.url), "utf8");

await build({
  entryPoints: ["src/seasonal.js"],
  outfile: "public/seasonal.js",
  bundle: true,
  banner: { js: `/*! lunar-javascript\n${calendarLicense} */` },
  minify: true,
  format: "iife",
  target: ["es2020"],
  legalComments: "eof"
});

// Avoid shipping the lunar calendar and animations on ordinary days.
const { Lunar } = await import("lunar-javascript");
const dates = {};
const monthDay = (solar) => solar.getMonth() * 100 + solar.getDay();
for (let year = 2020; year <= 2100; year++) {
  const solarDay = (month, day) => monthDay(Lunar.fromYmd(year, month, day).getSolar());
  dates[year] = [
    monthDay(Lunar.fromYmd(year - 1, 12, 29).getSolar()), solarDay(1, 15),
    monthDay(Lunar.fromYmd(year, 1, 1).getJieQiTable()["清明"]),
    solarDay(5, 5), solarDay(8, 15), 101, 501, 1001, 1225
  ];
}
await build({
  entryPoints: ["src/season-loader.js"],
  outfile: "public/season-loader.js",
  define: { SEASON_DATES: JSON.stringify(dates) },
  minify: true,
  format: "iife",
  target: ["es2020"]
});
