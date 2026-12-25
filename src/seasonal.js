import { Solar, Lunar } from "lunar-javascript";
import { createSpringMascot } from "./spring-mascot.js";
import { createFestivalWelcome } from "./festival-welcome.js";

const themes = {
  christmas: { name: "圣诞节", greeting: "圣诞快乐，愿每个好想法都成为礼物。", emblem: "🎄", pair: "🎁", particle: "❄", accent: "#235b42", secondary: "#ac383e", glow: "#e3e9d9", wash: "#fff8ee" },
  newyear: { name: "元旦", greeting: "新年快乐，把新的灵感写成新的可能。", emblem: "✨", pair: "🎉", particle: "✦", accent: "#294e79", secondary: "#a07b38", glow: "#e5e7ed", wash: "#faf6ed" },
  spring: { name: "新春佳节", greeting: "新春纳福，愿好想法开花，好日子常在。", emblem: "🏮", pair: "🧧", particle: "✦", accent: "#b52d33", secondary: "#a16a20", glow: "#f4cfc3", wash: "#fff1e5" },
  qingming: { name: "清明", greeting: "清明时节，寄一份思念，迎一程春光。", emblem: "🌿", pair: "🍃", particle: "·", accent: "#3b6b57", secondary: "#67856b", glow: "#deebe0", wash: "#f3f7f2" },
  labour: { name: "劳动节", greeting: "致敬每一份认真，让创造被看见。", emblem: "🌻", pair: "✦", particle: "✦", accent: "#a44b31", secondary: "#8d732f", glow: "#f6e1bc", wash: "#fff8eb" },
  national: { name: "国庆节", greeting: "山河锦绣，家国同庆。", emblem: "🇨🇳", pair: "✦", particle: "★", accent: "#b02d37", secondary: "#a17a25", glow: "#f5d7bd", wash: "#fff3e7" },
  dragon: { name: "端午节", greeting: "端午安康，粽有好事发生。", emblem: "🎋", pair: "🌿", particle: "🍃", accent: "#287452", secondary: "#8c7836", glow: "#d8ebd6", wash: "#f0f7e9" },
  autumn: { name: "中秋节", greeting: "月满人团圆，好事正发生。", emblem: "🌕", pair: "🥮", particle: "✦", accent: "#845a2c", secondary: "#8c6f9e", glow: "#f5e3b9", wash: "#fff8eb" }
};

// All dates use Beijing time, independent of the visitor's timezone.
function getBeijingDate(date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Shanghai", year: "numeric", month: "numeric", day: "numeric"
  }).formatToParts(date);
  const value = (type) => Number(parts.find((part) => part.type === type).value);
  const year = value("year"), month = value("month"), day = value("day");
  const lunar = Solar.fromYmd(year, month, day).getLunar();
  return { month, day, lunar };
}

export function getSpringZodiac(date = new Date()) {
  const { lunar } = getBeijingDate(date);
  const year = lunar.getYear() + (lunar.getMonth() === 12 ? 1 : 0);
  const firstDay = Lunar.fromYmd(year, 1, 1);
  const animal = firstDay.getYearShengXiao();
  const symbols = { 鼠: "🐭", 牛: "🐂", 虎: "🐯", 兔: "🐇", 龙: "🐉", 蛇: "🐍", 马: "🐎", 羊: "🐏", 猴: "🐒", 鸡: "🐓", 狗: "🐕", 猪: "🐖" };
  return { year, animal, symbol: symbols[animal], name: firstDay.getYearInGanZhi() };
}

export function getHolidays(date = new Date()) {
  const { month, day, lunar } = getBeijingDate(date);
  const lunarMonth = lunar.getMonth(), lunarDay = lunar.getDay();
  const keys = [];
  if ((lunarMonth === 12 && lunarDay >= 29) || (lunarMonth === 1 && lunarDay <= 15)) keys.push("spring");
  if (month === 1 && day === 1) keys.push("newyear");
  if (lunar.getJieQi() === "清明") keys.push("qingming");
  if (month === 5 && day === 1) keys.push("labour");
  if (month === 10 && day === 1) keys.push("national");
  if (lunarMonth === 5 && lunarDay === 5) keys.push("dragon");
  if (lunarMonth === 8 && lunarDay === 15) keys.push("autumn");
  if (month === 12 && day === 25) keys.push("christmas");
  return keys;
}

if (typeof document !== "undefined") {
  let timer;
  let current = "";
  let greetingObserver;
  let edgeObserver;
  let edgeVisibility;
  let disposeMascot;
  function updateTheme() {
    clearTimeout(timer);
    const keys = getHolidays();
    const key = keys[0] || "";
    const root = document.documentElement;
    const zodiac = key === "spring" ? getSpringZodiac() : null;
    const identity = keys.join(",") + (zodiac ? `${zodiac.year}-${Math.floor((Date.now() + 8 * 3600000) / 86400000)}` : "");
    if (identity !== current) {
      current = identity;
      greetingObserver?.disconnect();
      edgeObserver?.disconnect();
      edgeVisibility?.disconnect();
      disposeMascot?.();
      document.querySelectorAll("[data-season-decoration]").forEach((node) => node.remove());
      root.removeAttribute("data-season");
      root.removeAttribute("data-season-name");
      for (const variable of ["accent", "secondary", "glow", "wash", "emblem", "pair", "actor", "companion"]) {
        root.style.removeProperty("--season-" + variable);
      }
      if (key) {
        const theme = themes[key];
        root.dataset.season = key;
        root.dataset.seasonName = keys.map((id) => themes[id].name).join(" · ");
        for (const variable of ["accent", "secondary", "glow", "wash"]) root.style.setProperty("--season-" + variable, theme[variable]);
        root.style.setProperty("--season-emblem", JSON.stringify(theme.emblem));
        root.style.setProperty("--season-pair", JSON.stringify(zodiac?.symbol || (keys.length > 1 ? themes[keys[1]].emblem : theme.pair)));

        const actors = {
          christmas: ["🎁", "❄"],
          newyear: ["🎉", "✨"],
          spring: [zodiac?.symbol, "🧨"],
          qingming: ["🍃", "🌿"],
          labour: ["🌻", "✦"],
          national: ["🇨🇳", "★"],
          dragon: ["🛶", "🎋"],
          autumn: ["🌕", "🐇"]
        };
        const [actor, companion] = actors[key];
        edgeVisibility = new IntersectionObserver((entries) => {
          for (const entry of entries) entry.target.classList.toggle("edge-visible", entry.isIntersecting);
        });
        const edgeHosts = ".nav, .guide-nav, .hero-image-frame, .film-frame, .image-trigger, .guide-shot a, .button, .download-split";
        const decorateEdges = (container) => {
          if (container.nodeType !== Node.ELEMENT_NODE || container.hasAttribute("data-season-decoration")) return;
          const hosts = container.matches(edgeHosts) ? [container] : container.querySelectorAll(edgeHosts);
          hosts.forEach((host) => {
            if (host.matches(".download-split .button") || host.querySelector(":scope > .season-edge")) return;
            const edge = document.createElement("span");
            edge.dataset.seasonDecoration = "";
            edge.className = "season-edge";
            edge.setAttribute("aria-hidden", "true");
            const runner = document.createElement("span");
            runner.className = "edge-runner";
            const character = document.createElement("span");
            character.className = "edge-character";
            character.textContent = actor;
            runner.append(character);
            const partner = document.createElement("span");
            partner.className = "edge-partner";
            partner.textContent = companion;
            edge.append(runner, partner);
            host.append(edge);
            edgeVisibility.observe(edge);
          });
        };
        decorateEdges(document.body);
        edgeObserver = new MutationObserver((changes) => {
          for (const change of changes) change.addedNodes.forEach(decorateEdges);
        });
        edgeObserver.observe(document.body, { childList: true, subtree: true });

        const banner = document.createElement("aside");
        banner.dataset.seasonDecoration = "";
        banner.className = "season-banner";
        const title = document.createElement("strong");
        title.textContent = root.dataset.seasonName;
        const message = document.createElement("span");
        message.textContent = theme.greeting;
        if (zodiac) {
          banner.classList.add("spring-greeting");
          const seal = document.createElement("span");
          seal.className = "spring-zodiac";
          seal.textContent = zodiac.symbol;
          seal.setAttribute("aria-hidden", "true");
          title.textContent = `${zodiac.animal}年纳福`;
          const year = document.createElement("span");
          year.className = "spring-year";
          year.textContent = `${zodiac.name} · 生肖${zodiac.animal}`;
          const copy = document.createElement("span");
          copy.className = "spring-copy";
          message.textContent = "新春快乐，愿好想法开花，好日子常在。";
          copy.append(year, title, message);
          banner.append(seal, copy);
        } else {
          banner.append(title, message);
        }
        const placeGreeting = () => {
          const host = document.querySelector(".season-greeting-slot, .guide-hero");
          if (!host) return false;
          host.prepend(banner);
          greetingObserver?.disconnect();
          return true;
        };
        if (!placeGreeting()) {
          greetingObserver = new MutationObserver(placeGreeting);
          greetingObserver.observe(document.body, { childList: true, subtree: true });
        }

        const scene = document.createElement("div");
        scene.dataset.seasonDecoration = "";
        scene.className = "season-scene";
        scene.setAttribute("aria-hidden", "true");
        const ornaments = document.createElement("div");
        ornaments.className = "season-ornaments";
        for (const symbol of [theme.emblem, zodiac ? "🏮" : (keys.length > 1 ? themes[keys[1]].emblem : theme.pair)]) {
          const ornament = document.createElement("span");
          ornament.textContent = symbol;
          ornaments.append(ornament);
        }
        scene.append(ornaments);
        if (zodiac) {
          const couplets = document.createElement("div");
          couplets.className = "spring-couplets";
          for (const text of ["灵感成佳作", "新岁启新程"]) {
            const strip = document.createElement("span");
            strip.textContent = text;
            couplets.append(strip);
          }
          const blessing = document.createElement("div");
          blessing.className = "spring-blessing";
          const word = document.createElement("span");
          word.textContent = "福";
          blessing.append(word);
          scene.append(couplets, blessing);
        }
        if (key !== "qingming") {
          const particles = document.createElement("div");
          particles.className = "season-particles";
          for (let index = 0; index < 20; index++) {
            const flake = document.createElement("span");
            flake.textContent = theme.particle;
            flake.style.left = `${2 + index * 5}%`;
            flake.style.animationDelay = `-${index * 1.7}s`;
            flake.style.animationDuration = `${15 + index % 5 * 3}s`;
            particles.append(flake);
          }
          scene.append(particles);
        }
        document.body.append(scene);
        if (zodiac) {
          const { lunar } = getBeijingDate(new Date());
          disposeMascot = createSpringMascot(zodiac, {
            year: `${lunar.getYearInChinese()}年 · ${lunar.getYearInGanZhi()}年`,
            date: `${lunar.getMonthInChinese()}月${lunar.getDayInChinese()}`,
            yi: lunar.getDayYi().slice(0, 3),
            ji: lunar.getDayJi().slice(0, 3)
          });
        } else if (["christmas", "newyear", "national"].includes(key)) {
          disposeMascot = createFestivalWelcome(key);
        }
      }
    }
    // Recompute exactly at the next Beijing midnight, including lunar boundaries.
    const now = Date.now();
    const nextMidnight = Math.floor((now + 8 * 3600000) / 86400000) * 86400000 + 86400000 - 8 * 3600000;
    timer = setTimeout(updateTheme, Math.max(1, nextMidnight - now));
  }
  updateTheme();
  document.addEventListener("visibilitychange", updateTheme);
}
