import { mountGreeting } from "./greeting-transition.js";

const animals = {
  鼠: [0, "scurry", "灵鼠献瑞", "灵感常在，好运常来。"],
  牛: [1, "stride", "金牛送福", "耕耘有成，新岁丰盈。"],
  虎: [2, "pounce", "瑞虎迎春", "虎虎生风，大展新程。"],
  兔: [3, "hop", "玉兔报喜", "前途似锦，喜事连连。"],
  龙: [4, "soar", "祥龙献瑞", "龙腾瑞气，福满新岁。"],
  蛇: [5, "glide", "灵蛇纳福", "灵动生新，万事顺遂。"],
  马: [6, "gallop", "骏马报喜", "骏马奔腾，万事向新。"],
  羊: [7, "walk", "瑞羊送福", "三阳开泰，喜气盈门。"],
  猴: [8, "swing", "金猴献瑞", "好事成双，灵感满堂。"],
  鸡: [9, "flutter", "金鸡报晓", "一鸣惊喜，新岁可期。"],
  狗: [10, "bound", "福犬迎春", "福气相伴，岁岁平安。"],
  猪: [11, "waddle", "金猪送喜", "福满家门，喜乐丰年。"]
};

// Shared by the home page and guides; a greeting is shown once per tab / lunar year.
export function createSpringMascot(zodiac, calendar) {
  const [index, motion, headline, wish] = animals[zodiac.animal];
  const storageKey = `yudu-spring-greeting-${zodiac.year}`;
  const make = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text) node.textContent = text;
    return node;
  };
  const sprite = () => {
    const node = make("span", "zodiac-sprite");
    node.setAttribute("aria-hidden", "true");
    node.style.backgroundPosition = `${index % 4 * 100 / 3}% ${Math.floor(index / 4) * 50}%`;
    return node;
  };

  const dock = make("aside", "zodiac-dock");
  dock.dataset.seasonDecoration = "";
  dock.setAttribute("aria-label", `${zodiac.animal}年吉祥物`);
  dock.hidden = true;
  const replay = make("button", "zodiac-peek");
  replay.type = "button";
  replay.setAttribute("aria-label", `${headline}，点击再看一次新春报喜`);
  replay.append(sprite(), make("span", "zodiac-peek-label", "给你拜年啦"));
  const hide = make("button", "zodiac-hide", "×");
  hide.type = "button";
  hide.setAttribute("aria-label", "收起新春吉祥物");
  hide.addEventListener("click", () => { dock.hidden = true; });
  dock.append(replay, hide);

  const dialog = make("dialog", "zodiac-welcome");
  dialog.dataset.seasonDecoration = "";
  dialog.dataset.motion = motion;
  dialog.setAttribute("aria-label", `${zodiac.name}${zodiac.animal}年，${headline}`);
  dialog.tabIndex = -1;
  dialog.autofocus = true;
  const accept = make("button", "zodiac-accept", "收到祝福");
  accept.type = "button";
  const celebration = make("p", "zodiac-celebration");
  for (const [index, letter] of Array.from("新春快乐！").entries()) {
    const character = make("span", "zodiac-celebration-letter", letter);
    character.style.setProperty("--letter-delay", `${index * .11}s`);
    celebration.append(character);
  }
  const sheen = make("span", "zodiac-celebration-sheen");
  sheen.setAttribute("aria-hidden", "true");
  celebration.append(sheen);
  const scene = make("div", "zodiac-arrival");
  const stage = make("div", "zodiac-stage");
  const halo = make("span", "zodiac-halo");
  halo.setAttribute("aria-hidden", "true");
  const traveller = make("div", "zodiac-traveller");
  const character = make("div", "zodiac-character");
  character.append(sprite());
  traveller.append(character);
  const sparks = make("div", "zodiac-sparks");
  sparks.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 12; i++) {
    const spark = make("i", "");
    spark.style.setProperty("--spark-angle", `${i * 30}deg`);
    spark.style.setProperty("--spark-delay", `${1.7 + i % 3 * .12}s`);
    sparks.append(spark);
  }
  const crackers = make("div", "zodiac-crackers");
  crackers.setAttribute("aria-hidden", "true");
  crackers.append(make("span", "zodiac-cracker-knot"), make("span", "zodiac-fuse"));
  for (let i = 0; i < 8; i++) {
    const pop = make("span", "zodiac-cracker-pop");
    pop.style.setProperty("--pop-delay", `${1.5 + i * .2}s`);
    pop.append(make("span", "zodiac-cracker-body"), make("span", "zodiac-cracker-flash"), make("span", "zodiac-cracker-smoke"));
    for (let j = 0; j < 5; j++) {
      const paper = make("i", "zodiac-cracker-paper");
      const angle = j / 5 * Math.PI * 2 + i;
      paper.style.setProperty("--paper-x", `${Math.cos(angle) * (24 + j * 7)}px`);
      paper.style.setProperty("--paper-y", `${Math.sin(angle) * 26 + 30}px`);
      paper.style.setProperty("--paper-turn", `${j * 110 - 220}deg`);
      pop.append(paper);
    }
    crackers.append(pop);
  }
  stage.append(halo, sparks, traveller, crackers);
  const copy = make("div", "zodiac-welcome-copy");
  const ornament = make("div", "zodiac-copy-ornament");
  ornament.setAttribute("aria-hidden", "true");
  const cloud = make("span", "zodiac-cloud");
  cloud.innerHTML = '<svg viewBox="0 0 220 110" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8 83h126c28 0 27-35 7-35-17 0-18 24-3 24h36c37 0 40-53 7-53-22 0-31 29-12 37 12 5 22-8 14-16M43 98h127M9 65h63c17 0 18-24 2-24-12 0-14 18-3 18M96 36c-14 0-20-20-5-28 17-9 30 12 19 23" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  ornament.append(cloud, make("span", "zodiac-fu-seal", "福"));
  copy.append(ornament);
  copy.append(make("p", "zodiac-year", `${zodiac.name} · ${zodiac.animal}年`),
    make("h2", "", headline), make("p", "zodiac-wish", wish),
    make("p", "zodiac-signature", "禹都和你，一起迎新。"));
  scene.append(stage, copy);
  const almanac = make("section", "zodiac-almanac");
  almanac.setAttribute("aria-label", "今日农历与传统历俗");
  const calendarHeading = make("div", "zodiac-calendar-date");
  calendarHeading.append(make("span", "", "今日农历"), make("strong", "", calendar.date), make("span", "zodiac-lunar-year", calendar.year));
  const fortunes = make("div", "zodiac-fortunes");
  for (const [kind, label, items] of [["yi", "宜", calendar.yi], ["ji", "忌", calendar.ji]]) {
    const row = make("p", `zodiac-fortune zodiac-${kind}`);
    row.append(make("b", "", label), make("span", "", items.join(" · ") || "无"));
    fortunes.append(row);
  }
  almanac.append(calendarHeading, fortunes, make("small", "zodiac-calendar-note", "传统历俗 · 新岁添趣"));
  copy.append(almanac);
  copy.append(make("p", "zodiac-card-blessing", "岁岁常欢愉 · 年年皆胜意"));
  copy.append(accept);
  dialog.append(celebration, scene);

  return mountGreeting({
    dialog, dock, accept, replay, storageKey,
    theme: "spring", artwork: "/assets/spring-zodiac.webp"
  });
}
