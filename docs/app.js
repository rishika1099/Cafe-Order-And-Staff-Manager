import * as api from "./engine.js";
api.main([]);
const $ = (id) => document.getElementById(id);
const clean = (value) =>
  String(value)
    .replace(/[\x00-\x1f]/g, " ")
    .trim();
const html = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
let timer;
function notify(message) {
  $("notice").textContent = message;
  clearTimeout(timer);
  timer = setTimeout(() => ($("notice").textContent = ""), 3400);
}
function exportFile(name, rows) {
  const csv = rows
    .map((row) =>
      row
        .map(
          (v) =>
            '"' +
            String(v)
              .replace(/^([\s]*[=+@-])/, "'$1")
              .replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  a.download = name + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
function persist(key, init) {
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      api.restore(saved);
      return;
    }
  } catch {}
  init();
}
function save(key) {
  try {
    localStorage.setItem(key, api.state());
  } catch {
    notify("Local storage unavailable. Changes last for this tab only.");
  }
}

const key = "cafeflow-v1",
  money = (v) => "$" + (v / 100).toFixed(2);
const menu = api
  .menu()
  .trim()
  .split("\n")
  .map((t) => t.split("\t"));
let basket = menu.map(() => 0),
  contacts = [];
function seed() {
  api.restore("101\t0\t0\n");
  api.contact("Staff", "Maya", "Shift lead");
  api.contact("Staff", "Noah", "Barista");
  api.contact("Customer", "Rae", "rae@example.com");
  api.order("Rae", "Maya", "0,1,0,0,1,0");
  api.order("Alex", "Noah", "0,0,1,0,0,0");
}
persist(key, seed);
function cup(i) {
  const bg = ["#f0d9bc", "#e8c6a9", "#eedfc9", "#dce4c1", "#deb9ac", "#f4d7a8"][
    i
  ];
  const fill = [
    "#4e2919",
    "#c4844b",
    "#af6c37",
    "#7f9c47",
    "#75412c",
    "#b76b36",
  ][i];
  return `<svg viewBox="0 0 180 120" style="background:${bg}" aria-hidden="true">
<ellipse cx="96" cy="95" rx="50" ry="10" fill="#512408" opacity=".14"/>
<g transform="translate(90 58) scale(${i === 0 ? 0.76 : 1})"><circle r="52" fill="#fff9ec"/><circle r="46" fill="none" stroke="#e9d7bd" stroke-width="2"/><rect x="31" y="-7" rx="7" width="24" height="14" fill="#e6d4b3"/><circle r="39" fill="#e3ccb0"/><circle cy="-3" r="38" fill="#fffef7"/><circle cy="-3" r="33" fill="${fill}"/>
${i === 2 ? '<g fill="#fff2" stroke="#fff7" transform="rotate(20)"><rect x="-24" y="-16" width="22" height="22" rx="5"/><rect x="3" y="-23" width="20" height="20" rx="4"/><rect y="1" width="23" height="18" rx="5"/></g>' : i === 0 ? '<circle r="30" cy="-3" fill="none" stroke="#ba7745" stroke-width="4"/>' : '<g fill="#fff7de" transform="rotate(-20)"><path d="M0 21Q-39 -6 -16 -15Q-6 -19 0 -9Q6 -19 16 -15Q39 -6 0 21"/><path d="M0 15 Q-30 -4 -14 -10 Q0 5 14 -10 Q30 -4 0 15" fill="' + fill + '"/><path d="M0 10Q-21 -11 0 -3Q21 -11 0 10"/></g>'}
</g></svg>`;
}
$("menu").innerHTML = menu
  .map(
    ([item, price], i) =>
      `<button data-add="${i}">${cup(i)}<span class="plus">+</span><b>${item}</b><small>${money(price)}</small></button>`,
  )
  .join("");
function draw() {
  const [meta, ...rows] = api
    .state()
    .trimEnd()
    .split("\n")
    .map((t) => t.split("\t"));
  contacts = rows.filter((r) => r[0] !== "Order");
  const tickets = rows.filter((r) => r[0] === "Order");
  $("stats").textContent =
    meta[1] + " served · " + money(meta[2]) + " in sales";
  $("count").textContent = tickets.length;
  $("serve").disabled = !tickets.length;
  $("queue").innerHTML =
    tickets
      .map(
        ([, id, name, staff, items, total]) =>
          `<div class="row listitem"><div><b>#${id} · ${html(name)}</b><small>${html(items)} · ${html(staff)}</small></div><b>${money(total)}</b></div>`,
      )
      .join("") || "<p>All caught up. No open orders.</p>";
  const selected = $("staff").value;
  for (const [type, id] of [
    ["Staff", "staff"],
    ["Customer", "regulars"],
  ]) {
    $(id).innerHTML = contacts
      .filter((r) => r[0] === type)
      .map((r) => "<option>" + html(r[1]) + "</option>")
      .join("");
  }
  if (selected) $("staff").value = selected;
  $("entries").innerHTML =
    contacts
      .filter((r) =>
        r.join(" ").toLowerCase().includes($("find").value.toLowerCase()),
      )
      .map(
        ([type, name, details]) =>
          `<div class="row listitem"><div><b>${html(name)}</b><small>${html(details)}</small></div><span class="badge">${type}</span></div>`,
      )
      .join("") || "<p>No matches</p>";
  $("items").innerHTML =
    menu
      .map(([name, price], i) =>
        basket[i]
          ? `<div class="row listitem"><div>${name}<small>${money(price * basket[i])}</small></div><div class="qty"><button aria-label="Remove one ${name}" type="button" data-minus="${i}">−</button><span>${basket[i]}</span><button aria-label="Add one ${name}" type="button" data-add="${i}">+</button></div></div>`
          : "",
      )
      .join("") || "<p>Select drinks to start an order.</p>";
  $("total").textContent = money(
    menu.reduce((n, m, i) => n + basket[i] * m[1], 0),
  );
  $("place").disabled = !basket.some(Boolean);
  save(key);
}
document.onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.add != null) {
    const i = b.dataset.add;
    basket[i] = Math.min(99, basket[i] + 1);
    draw();
  }
  if (b.dataset.minus != null) {
    basket[b.dataset.minus]--;
    draw();
  }
};
$("serve").onclick = () => {
  api.serve();
  draw();
  notify("Order served");
};
$("clear").onclick = () => {
  basket.fill(0);
  draw();
};
$("order").onsubmit = (e) => {
  e.preventDefault();
  const error = api.order(
    clean($("guest").value),
    $("staff").value,
    basket.join(","),
  );
  if (error) return notify(error);
  basket.fill(0);
  $("guest").value = "";
  draw();
  notify("Ticket queued");
};
$("contact").onsubmit = (e) => {
  e.preventDefault();
  const error = api.contact(
    $("kind").value,
    clean($("person").value),
    clean($("info").value),
  );
  if (error) return notify(error);
  $("find").value = "";
  e.target.reset();
  draw();
  notify("Entry saved");
};
$("find").oninput = draw;
$("export").onclick = () =>
  exportFile("directory", [["Type", "Name", "Details"], ...contacts]);
for (const id of ["orders", "people"])
  $(id).onclick = () => {
    $("directory").hidden = id === "orders";
    $("counter").hidden = id !== "orders";
    for (const b of ["orders", "people"])
      $(b).classList.toggle("primary", id === b);
  };
$("reset").onclick = () => {
  if (confirm("Replace all tickets and contacts with the sample shift?")) {
    seed();
    basket.fill(0);
    $("find").value = "";
    $("order").reset();
    draw();
  }
};
draw();
