const $ = (id) => document.getElementById(id);
const icons = {
  terms: "M3 5h18M3 12h18M3 19h12",
  layers: "M2 7 12 2 22 7 12 12ZM2 12l10 5 10-5M2 17l10 5 10-5",
  network: "M9 2h6v6H9zM2 16h6v6H2zM16 16h6v6h-6zM12 8v4M5 16v-4h14v4",
  book: "M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15",
  external: "M6 18 18 6M6 6h12v12",
  plus: "M4 12h16M12 4v16",
  minus: "M4 12h16",
  fit: "M3 9V3h6M15 3h6v6M3 15v6h6M21 15v6h-6",
  settings:
    "M3 7h4m6 0h8M3 17h9m6 0h3M7 7a3 3 0 1 0 6 0 3 3 0 1 0-6 0M12 17a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
  globe:
    "M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20",
  reset: "M3 4v6h6M3 10a9 9 0 1 1 1 7",
  prev: "M5 5v14M19 5 8 12l11 7Z",
  next: "M19 5v14M5 5l11 7-11 7Z",
  play: "M6 3l14 9-14 9Z",
  pause: "M6 4h4v16H6zM14 4h4v16h-4z",
  close: "M5 5l14 14M19 5 5 19",
};
function icon(key) {
  return `<svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="${["prev", "next", "play", "pause"].includes(key) ? "currentColor" : "none"}"><path d="${icons[key]}"/></svg>`;
}
document
  .querySelectorAll("[data-i]")
  .forEach((el) => el.insertAdjacentHTML("afterbegin", icon(el.dataset.i)));
const types = {
  A: [
    "IPv4 address",
    "Maps a hostname to a 32-bit address. Your browser uses this address to reach the site.",
  ],
  AAAA: [
    "IPv6 address",
    "Returns a 128-bit address for a connection over IPv6.",
  ],
  CNAME: [
    "Canonical name",
    "Points an alias to another hostname. A browser needs the target’s address before connecting.",
  ],
  MX: [
    "Mail exchange",
    "Lists mail servers for a domain. Lower numbers have higher priority.",
  ],
  NS: [
    "Name server",
    "Names the servers responsible for a zone. Parent zones also use NS records to delegate authority.",
  ],
  TXT: [
    "Text",
    "Publishes text such as ownership verification tokens or email sender policies.",
  ],
  SOA: [
    "Start of authority",
    "Identifies the primary server, admin contact, zone serial number and timing values for a zone.",
  ],
};
Object.entries(types).forEach(([k, [v]]) =>
  $("type").add(new Option(k + " — " + v, k)),
);
const names = [
  "Your computer",
  "Recursive resolver",
  "Root server",
  "TLD server",
  "Authoritative server",
  "Web server",
];
const roles = [
  "You enter a name in your browser. If the browser and operating system have no usable answer, a small DNS client called a stub resolver asks a recursive resolver.",
  "This server checks its cache, then follows referrals for you if needed. The time to live (TTL) on each record limits how long it can reuse that record.",
  "Root servers all publish the same root zone. It holds separate delegations for .com, .net, .uk and other top-level domains. A referral tells the resolver which set of servers to ask next.",
  "Each top-level domain has a set of authoritative servers. Several machines can serve the same zone, and one operator can manage multiple zones. If a server is unavailable, the resolver can try another. The parent publishes NS records (delegation) and sends them in a reply (referral), often with server addresses called glue.",
  "This server holds the zone’s published records. It can give a definitive answer or report that the name does not exist.",
  "Once DNS supplies an address, your browser connects directly to the site. The web server sends page content back to you. DNS servers never relay that page.",
];
let steps = [],
  step = 0,
  progress = 0,
  running = false,
  suffix,
  positions,
  scale = 1,
  offset = [0, 0],
  points = [],
  route;
const scene = $("scene"),
  nodes = names.map((name, i) => {
    const el = document.createElement("button");
    el.className = "node";
    el.title = "Click to inspect · Drag to move";
    el.onclick = () => {
      if (!moved) show(names[i], roles[i]);
    };
    scene.append(el);
    return el;
  });
function show(name, body) {
  pause();
  $("content").innerHTML =
    "<h2>" +
    name +
    "</h2><p>" +
    body +
    '</p><a href="https://www.ibm.com/think/topics/dns" target="_blank" rel="noopener">Read IBM’s DNS guide ↗</a>';
  $("info").showModal();
}
$("closeInfo").onclick = () => $("info").close();
$("records").onclick = () => {
  show(
    "DNS records",
    Object.entries(types)
      .map(
        ([k, [v, d]]) =>
          `<button class="use" data-type="${k}">${k} · ${v} →</button><p>${d}</p>`,
      )
      .join(""),
  );
  document.querySelectorAll(".use").forEach(
    (b) =>
      (b.onclick = () => {
        $("type").value = b.dataset.type;
        $("info").close();
        setGlossary(false);
        build();
      }),
  );
};
$("sim").onclick = () =>
  show(
    "How to explore",
    "Press Play or choose a numbered step. Click a device to inspect it, drag it to move it, or drag the background to pan. Green queries seek an address, blue replies carry DNS data and purple shows the web connection.</p><p>This is a simulation with illustrative records, a simplified zone boundary and no browser cache. Play again to reuse the resolver’s saved answer. Try another host in the same zone to reuse its delegation, or clear the cache to start from the root. DNS lets a site move to a new address while people keep using the same name. Try changing the A record under Advanced settings.",
  );
$("advanced").onclick = () => {
  $("extra").hidden = !$("extra").hidden;
  $("advanced").innerHTML =
    icon($("extra").hidden ? "plus" : "minus") + "Advanced settings";
  if (!$("extra").hidden) $("extra").scrollIntoView({ block: "nearest" });
};
// Cache only simulated records. Deadlines use elapsed real time, independent of playback.
const cache = new Map();
function build() {
  for (const [key, deadline] of cache)
    if (deadline <= Date.now()) cache.delete(key);
  pause();
  let host = $("domain").value.trim().toLowerCase().replace(/\.$/, "");
  const valid =
    host.length <= 253 &&
    host.includes(".") &&
    host
      .split(".")
      .every((s) => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(s));
  if (!valid) host = "www.example.com";
  let ip = $("address").value.trim();
  const ipValid =
    ip.split(".").length === 4 &&
    ip.split(".").every((x) => /^\d{1,3}$/.test(x) && +x < 256);
  if (!ipValid) ip = "192.0.2.1";
  const parts = host.split("."),
    zone = parts.slice(host.endsWith(".co.uk") ? -3 : -2).join("."),
    type = $("type").value;
  suffix = "." + parts.at(-1);
  names[3] = suffix + " TLD server";
  nodes.forEach(
    (el, i) =>
      (el.innerHTML = model(i, suffix) + "<span>" + names[i] + "</span>"),
  );
  const qname = ["NS", "MX", "SOA", "TXT"].includes(type) ? zone : host;
  const query = qname + " · " + type;
  const fail = $("scenario").selectedIndex,
    answerKey = "answer:" + query,
    tldKey = "ns:" + suffix,
    zoneKey = "ns:" + zone,
    hit = !fail && cache.has(answerKey),
    knownZone = !fail && cache.has(zoneKey),
    knownTld = !fail && cache.has(tldKey);
  const values = {
    A: ip,
    AAAA: "2001:db8::1",
    MX: "10 mail." + zone,
    NS: "ns1." + zone,
    TXT: '"verification=demo"',
    SOA: "ns1." + zone + ". admin." + zone + ". 42 3600 900 604800 300",
    CNAME: "origin." + zone,
  };
  const missing = fail === 1 && !hit,
    broken = fail === 2 && !hit;
  const result =
    broken ? "SERVFAIL"
    : missing ? "NXDOMAIN"
    : type === "CNAME" && host === zone ? "NOERROR · No CNAME at zone apex"
    : type + " " + values[type];
  steps = [];
  function add(a, b, title, body, data, kind = 0, save = null) {
    steps.push({ a, b, title, body, data, kind, save });
  }
  add(
    0,
    1,
    "Ask the resolver",
    (["A", "AAAA"].includes(type) ?
      "Your browser needs an IP address to open " +
      host +
      ". With no local answer, your computer asks a recursive DNS resolver."
    : "Your DNS client asks for a " + type + " record. " + types[type][1]),
    query,
  );
  const absentZone = missing && qname === zone;
  add(1, 1, hit ? "Cache hit" : "Cache miss",
    hit ? "The resolver has a fresh record for this name and type. It can reply without asking another DNS server."
    : knownZone ? "No answer for this question, but the resolver remembers which server manages " + zone + ". It can skip the root and TLD."
    : knownTld ? "No answer or domain delegation, but the resolver still knows how to reach the " + suffix + " servers."
    : "The resolver checks for a fresh answer, then for saved directions. Neither is available.",
    hit ? result : knownZone ? "Saved delegation · " + zone : knownTld ? "Saved referral · " + suffix : "No saved records",
    hit ? 1 : 0);
  if (!hit && !broken) {
    if (!knownZone && !knownTld) {
      add(1, 2, "Start at the root",
        "Root servers share the same directory of top-level domains. The resolver reads the last label of " + host + " and asks for the servers responsible for " + suffix + ".",
        suffix + " · NS");
      add(2, 1, "Root referral",
        "The root delegates each suffix to a set of name servers. This reply, called a referral, lists the servers for " + suffix + ". It gives directions, not the website address.",
        suffix + " → TLD name servers", 1, tldKey);
    }
    if (!knownZone) {
      add(1, 3, "Find the domain",
        "Several servers can publish the same " + suffix + " zone. The resolver asks one of them which name servers manage " + zone + ".",
        zone + " · NS");
      if (absentZone)
        add(3, 1, "Domain not found", "The parent has no such domain, so there is no delegation to follow.", result, 1);
      else
        add(3, 1, "TLD referral",
          "Delegation means the parent assigns responsibility for " + zone + " to its own name servers. This referral gives one server’s name (NS) and its address (glue) so the resolver can reach it.",
          zone + " → ns1." + zone + " · glue 192.0.2.53", 1, zoneKey);
    }
    if (!absentZone) {
      add(
        1,
        4,
        "Ask the authority",
        "The resolver sends the full question to the server that holds the zone records.",
        query,
      );
      add(
        4,
        1,
        missing ? "Name not found" : "Read the answer",
        missing ?
          "The authoritative server reports that this name does not exist."
        : "The authoritative server replies. " +
            types[type][1] +
            " The resolver saves this reply for 300 seconds.",
        result,
        1,
        missing ? null : answerKey,
      );
    }
  }
  add(
    1,
    0,
    broken ? "Resolution failed"
    : missing ? "Return the error"
    : hit ? "Use the cached answer"
    : "Return the answer",
    broken ?
      "The resolver could not complete the lookup. No address is available."
    : missing ? "The client receives NXDOMAIN. It cannot connect to the site."
    : (hit ?
        "A valid cached reply skips the root, TLD and zone servers. "
      : "The resolver sends the result to your computer. ") +
      (!["A", "AAAA"].includes(type) ?
        "This record lookup ends here. Choose A or AAAA to follow a web visit."
      : "Your browser can now contact the site."),
    result,
    1,
  );
  if (!missing && !broken && ["A", "AAAA"].includes(type)) {
    add(
      0,
      5,
      "Request the page",
      "Your browser connects to the returned address, establishes a secure TLS session and sends an HTTPS request for the site.",
      values[type] + " · GET /",
      2,
    );
    add(
      5,
      0,
      "Receive the page",
      "The web server sends HTML directly back to the browser. DNS made it possible to find the server using a name. Press Play again to see a cache hit, or try another name in the same zone to reuse the delegation.",
      "200 OK · text/html",
      2,
    );
  }
  $("track").replaceChildren(
    ...steps.map((s, j) => {
      let el = document.createElement("button");
      el.textContent = j + 1;
      el.title = s.title;
      el.onclick = () => jump(j);
      return el;
    }),
  );
  jump(0);
  if (!valid || !ipValid)
    $("story").insertAdjacentHTML(
      "afterbegin",
      "<p>" +
        (!valid ?
          "Enter a domain like www.example.com."
        : "Enter a valid IPv4 address.") +
        " Using the default for now.</p>",
    );
}
const mobile = matchMedia("(max-width:600px)");
function restore() {
  positions =
    mobile.matches ?
      [
        [0.17, 0.41],
        [0.48, 0.41],
        [0.68, 0.105],
        [0.85, 0.41],
        [0.75, 0.78],
        [0.2, 0.78],
      ]
    : [
        [0.155, 0.465],
        [0.45, 0.465],
        [0.65, 0.16],
        [0.853, 0.465],
        [0.685, 0.78],
        [0.245, 0.78],
      ];
  offset = [0, 0];
  scale = 1;
  layout();
}
function layout() {
  const w = scene.clientWidth,
    h = scene.clientHeight;
  const size = Math.min(176, w * 0.18, h * 0.29) * scale;
  scene.style.setProperty("--size", size + "px");
  points = positions.map(([x, y], i) => {
    const X = w * (0.5 + (x - 0.5) * scale) + offset[0],
      Y = h * (0.5 + (y - 0.5) * scale) + offset[1];
    nodes[i].style.left = X + "px";
    nodes[i].style.top = Y + "px";
    return [X, Y + size * 0.095];
  });
  if (!steps.length) return;
  const { a, b, kind } = steps[step],
    color = ["#83ce25", "#5183fa", "#9962ef"][kind];
  const line = (i, j) => `M${points[i]} L${points[j]}`;
  $("lines").innerHTML =
    [
      [0, 1],
      [1, 2],
      [1, 3],
      [1, 4],
      [0, 5],
    ]
      .map(
        ([i, j]) =>
          `<path d="${line(i, j)}" stroke="#bcc6cf" stroke-width="2.5" stroke-dasharray="6 6"/>`,
      )
      .join("") +
    `<path d="${line(a, b)}" stroke="${color}" stroke-width="4"/>`;
  $("packet").style.cssText =
    "background:" + color + ";box-shadow:0 0 0 6px " + color + "40";
  $("packet").hidden = a === b;
  route = [points[a], points[b], size];
  move();
}
function move() {
  const [p, q, s] = route,
    d = Math.hypot(q[0] - p[0], q[1] - p[1]),
    edge = Math.min(0.42, (s * 0.41) / (d || 1));
  const t = edge + (1 - 2 * edge) * (progress === 0 && !step ? 0.18 : progress);
  $("packet").style.left = p[0] + (q[0] - p[0]) * t + "px";
  $("packet").style.top = p[1] + (q[1] - p[1]) * t + "px";
}
let moved = false,
  drag;
scene.onpointerdown = (e) => {
  const el = e.target.closest(".node");
  drag = { x: e.clientX, y: e.clientY, i: nodes.indexOf(el) };
  moved = false;
  (el || scene).setPointerCapture(e.pointerId);
};
scene.onpointermove = (e) => {
  if (!drag) return;
  const dx = e.clientX - drag.x,
    dy = e.clientY - drag.y;
  if (!moved && Math.hypot(dx, dy) < 4) return;
  moved = true;
  if (drag.i < 0) {
    offset[0] += dx;
    offset[1] += dy;
  } else {
    const pos = positions[drag.i];
    pos[0] += dx / (scene.clientWidth * scale);
    pos[1] += dy / (scene.clientHeight * scale);
  }
  drag.x = e.clientX;
  drag.y = e.clientY;
  layout();
};
scene.onpointerup = scene.onpointercancel = () => (drag = null);
$("fit").onclick = restore;
$("zin").onclick = () => {
  scale = Math.min(2, scale + 0.15);
  layout();
};
$("out").onclick = () => {
  scale = Math.max(0.6, scale - 0.15);
  layout();
};
function render() {
  const s = steps[step];
  // Commit replies once, after they reach the resolver, including manual stepping.
  for (const reply of steps.slice(0, step)) {
    if (!reply.save) continue;
    const ttl = reply.save.startsWith("answer:") ? 300 : 900;
    cache.set(reply.save, Date.now() + ttl * 1000);
    reply.save = null;
  }
  const check = steps[1];
  const badge = step === 0 ? "Cache" : step === 1 ? check.title :
    s.a === 2 || s.title === "TLD referral" ? "Referral" :
    s.a === 1 && s.b === 4 ? "Delegation" :
    s.a === 1 && s.b === 0 && cache.has("answer:" + steps[0].data) ? "Cached" : "Cache";
  nodes[1].dataset.badge = badge;
  for (const i of [2, 3, 4]) delete nodes[i].dataset.badge;
  if (s.a === 2) nodes[2].dataset.badge = "NS · " + suffix;
  if (s.title === "TLD referral") nodes[3].dataset.badge = "NS + glue";
  if (s.a === 4) nodes[4].dataset.badge = "Zone reply";
  nodes[1].classList.toggle("checking", step === 1);
  $("cacheState").textContent = "Automatic · " + cache.size + " saved";
  $("caption").textContent =
    step === 0 && !running && !progress ?
      "Click a device to inspect · Drag to move"
    : s.title + " · " + s.data;
  $("story").innerHTML =
    `<div class="kicker">STEP ${String(step + 1).padStart(2, "0")} / ${String(steps.length).padStart(2, "0")}</div><h3>${s.title}</h3><p>${s.body}</p><div class="data"><b>${s.a === s.b ? "Inside the resolver" : names[s.a] + " → " + names[s.b]}</b>${s.data}</div><small>Simulated data</small>`;
  nodes.forEach((n, i) => n.classList.toggle("current", i === s.a));
  Array.from($("track").children).forEach(
    (b, j) =>
      (b.className =
        j === step ? "now"
        : j < step ? "done"
        : ""),
  );
  $("prev").disabled = !step;
  $("next").disabled = step === steps.length - 1;
  layout();
  buttons();
}
function buttons() {
  $("play").innerHTML = icon(running ? "pause" : "play");
  $("play").title = running ? "Pause" : "Play";
  $("status").textContent =
    running ? "Playing"
    : progress >= 1 ? "Finished"
    : step || progress ? "Paused"
    : "Ready";
}
let last, frame;
function pause() {
  running = false;
  cancelAnimationFrame(frame);
  buttons();
}
function jump(n) {
  pause();
  step = n;
  progress = 0;
  render();
}
function tick(now) {
  progress += ((now - last) * parseFloat($("speed").value)) / 4200;
  last = now;
  if (progress >= 1) {
    if (step === steps.length - 1) {
      progress = 1;
      move();
      pause();
      return;
    }
    step++;
    progress = 0;
    render();
  } else move();
  frame = requestAnimationFrame(tick);
}
$("play").onclick = () => {
  if (running) return pause();
  if (progress >= 1 || (!progress && (step === 0 || step === steps.length - 1))) build();
  running = true;
  last = performance.now();
  render();
  frame = requestAnimationFrame(tick);
};
$("reset").onclick = build;
$("clearCache").onclick = () => {
  cache.clear();
  build();
};
$("prev").onclick = () => jump(step - 1);
$("next").onclick = () => {
  if (step === 0) build();
  jump(step + 1);
};
for (const id of ["domain", "type"])
  $(id).onchange = build;
for (const id of ["scenario", "address"])
  $(id).onchange = $("clearCache").onclick;
restore();
build();
new ResizeObserver(layout).observe(scene);
mobile.onchange = restore;
