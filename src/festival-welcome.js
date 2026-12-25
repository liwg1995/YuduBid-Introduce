import { mountGreeting } from "./greeting-transition.js";

const festivals = {
  christmas: {
    title: "圣诞快乐！", label: "圣诞献礼", headline: ["愿好事，", "如礼而至。"],
    wish: "愿每个好想法，都成为值得期待的礼物。", seal: "❄",
    note: "把温暖留给相遇，把惊喜留给今天。", footer: "心有暖意 · 岁末有礼", effect: "snow"
  },
  newyear: {
    title: "新年快乐！", label: "元旦启新", headline: ["新的一年，", "好事正发生。"],
    wish: "翻开新的一页，让灵感奔向新的可能。", seal: "✦",
    note: "每一次新的开始，都值得认真期待。", footer: "万事向新 · 所愿皆成", effect: "confetti"
  },
  national: {
    title: "国庆快乐！", label: "盛世华诞", headline: ["山河锦绣，", "家国同庆。"],
    wish: "以创造致敬热爱，与美好一同向前。", seal: "庆",
    note: "愿山河无恙，愿生活常有新的光亮。", footer: "山河同庆 · 美好同行", effect: "stars"
  }
};

export function createFestivalWelcome(key, date = new Date()) {
  const theme = festivals[key];
  if (!theme) return;
  const formatter = new Intl.DateTimeFormat("zh-CN", { timeZone: "Asia/Shanghai", year: "numeric", month: "2-digit", day: "2-digit", weekday: "long" });
  const parts = formatter.formatToParts(date);
  const part = (name) => parts.find((value) => value.type === name).value;
  const year = part("year"), month = part("month"), day = part("day");
  const storageKey = `yudu-festival-${key}-${year}`;
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  const art = () => {
    const img = make("img", "festival-art");
    img.alt = "";
    img.src = `/assets/festival-${key}.webp`;
    img.width = 1024;
    img.height = 1024;
    img.draggable = false;
    return img;
  };
  const dock = make("aside", "zodiac-dock festival-dock");
  dock.dataset.seasonDecoration = "";
  dock.hidden = true;
  dock.setAttribute("aria-label", `${theme.label}小伙伴`);
  const replay = make("button", "zodiac-peek");
  replay.type = "button";
  replay.setAttribute("aria-label", `重播${theme.title}`);
  replay.append(art(), make("span", "zodiac-peek-label", "再收一份祝福"));
  const hide = make("button", "zodiac-hide", "×");
  hide.type = "button";
  hide.setAttribute("aria-label", "收起节日小伙伴");
  hide.addEventListener("click", () => { dock.hidden = true; });
  dock.append(replay, hide);

  const dialog = make("dialog", "zodiac-welcome festival-welcome");
  dialog.dataset.seasonDecoration = "";
  dialog.setAttribute("aria-label", theme.title);
  dialog.tabIndex = -1;
  dialog.setAttribute("autofocus", "");
  const celebration = make("p", "zodiac-celebration");
  for (const [index, letter] of Array.from(theme.title).entries()) {
    const span = make("span", "zodiac-celebration-letter", letter);
    span.style.setProperty("--letter-delay", `${index * .11}s`);
    celebration.append(span);
  }
  const sheen = make("span", "zodiac-celebration-sheen");
  sheen.setAttribute("aria-hidden", "true");
  celebration.append(sheen);
  const scene = make("div", "zodiac-arrival");
  const stage = make("div", "zodiac-stage festival-stage");
  stage.setAttribute("aria-hidden", "true");
  stage.append(make("span", "zodiac-halo"), art());
  const effects = make("div", `festival-effects festival-${theme.effect}`);
  effects.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 18; i++) {
    const particle = make("span", "", key === "christmas" ? "❄" : key === "national" ? "★" : "");
    particle.style.cssText = `--particle-left:${4 + i * 5.3}%;--particle-delay:-${i * .75}s;--particle-duration:${6 + i % 5}s;--particle-turn:${i % 2 ? -120 : 160}deg`;
    effects.append(particle);
  }
  const copy = make("div", "zodiac-welcome-copy");
  const seal = make("span", "festival-seal", theme.seal);
  seal.setAttribute("aria-hidden", "true");
  copy.append(seal, make("p", "zodiac-year", `${year} · ${theme.label}`));
  const heading = make("h2", "");
  theme.headline.forEach((line) => heading.append(make("span", "festival-heading-line", line)));
  copy.append(heading, make("p", "zodiac-wish", theme.wish), make("p", "zodiac-signature", "禹都和你，让每个好想法成真。"));
  const calendar = make("section", "zodiac-almanac festival-calendar");
  calendar.setAttribute("aria-label", "节日日期与祝福");
  const dateRow = make("div", "festival-date-row");
  const dateCopy = make("div", "");
  dateCopy.append(make("span", "", `${year}年 · ${part("weekday")}`), make("strong", "", theme.label));
  dateRow.append(make("strong", "festival-day", `${month}.${day}`), dateCopy);
  calendar.append(dateRow, make("p", "festival-note", theme.note));
  const accept = make("button", "zodiac-accept", "收到祝福");
  accept.type = "button";
  copy.append(calendar, make("p", "zodiac-card-blessing", theme.footer), accept);
  scene.append(stage, copy);
  dialog.append(effects, celebration, scene);

  return mountGreeting({
    dialog, dock, accept, replay, storageKey,
    theme: key, artwork: `/assets/festival-${key}.webp`
  });
}
