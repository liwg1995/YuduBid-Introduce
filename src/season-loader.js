// The build supplies Beijing calendar dates. Outside the table, defer to the full calendar.
const dates = SEASON_DATES;
let timer;
function checkDate() {
  clearTimeout(timer);
  const now = Date.now() + 8 * 3600000;
  const today = new Date(now);
  const day = (today.getUTCMonth() + 1) * 100 + today.getUTCDate();
  const year = dates[today.getUTCFullYear()];
  if (year && !(day >= year[0] && day <= year[1]) && !year.includes(day)) {
    timer = setTimeout(checkDate, 86400000 - now % 86400000);
    return;
  }

  // Once mounted, the theme handles midnight changes and cleanup itself.
  document.removeEventListener("visibilitychange", checkDate);
  const style = document.createElement("link");
  style.rel = "stylesheet";
  style.href = "/seasonal.css";
  const script = document.createElement("script");
  script.src = "/seasonal.js";
  // Keep the greeting out of the document until its dialog styles are ready.
  const preload = document.createElement("link");
  preload.rel = "preload";
  preload.as = "script";
  preload.href = script.src;
  style.onload = () => document.head.append(script);
  document.head.append(preload, style);
}
document.addEventListener("visibilitychange", checkDate);
checkDate();
