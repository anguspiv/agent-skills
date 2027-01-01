// Draws "3 TO FRIDAY" and redraws every minute. Settings are read once, at start.
const APP = "app.evals.countdown";
const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

function draw(settings) {
  const days = (DAYS.indexOf(settings.target_day) - new Date().getDay() + 7) % 7;
  const text = settings.show_label ? `${days} TO ${settings.target_day.toUpperCase()}` : String(days);
  const element = { id: "days", type: "text", text, font: "small", align: "center", x: 36, y: 7 };
  return fetch("http://localhost/api/display/draw", {
    method: "POST",
    body: JSON.stringify({ application_name: APP, elements: [element] }),
  });
}

async function main() {
  const reply = await fetch(`http://localhost/api/apps/settings?app_id=${APP}`);
  const { values } = await reply.json();
  await draw(values);
  const timer = setInterval(() => draw(values), 60000);
  const unbind = listen("input", (event) => {
    if (event.key !== "back" || event.action !== "short") return;
    clearInterval(timer);
    setTimeout(unbind, 0);
  });
}

main();
