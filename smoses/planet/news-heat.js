// Live news on the globe: a heat glow where stories are happening, refreshed every two minutes. Only the live feed is shown,
// each story links to its source, and a place comes from the words of the story (a city where it names one, else the country).
(() => {
  // name|latitude|longitude|other words that mean the same place. Cities come first so they win over their country.
  const PLACES = `Gaza|31.45|34.4|Gazan;Jerusalem|31.78|35.22;Tel Aviv|32.08|34.78;Kyiv|50.45|30.52|Kiev;Kharkiv|49.99|36.23;Moscow|55.75|37.62|Kremlin;London|51.5|-0.12;Manchester|53.48|-2.24;Paris|48.85|2.35;Berlin|52.52|13.4;Brussels|50.85|4.35;Madrid|40.42|-3.7;Rome|41.9|12.5;Washington|38.9|-77.04|White House,Pentagon,Capitol Hill;New York|40.71|-74.0|Manhattan,Wall Street;Los Angeles|34.05|-118.24|Hollywood;San Francisco|37.77|-122.42|Silicon Valley;California|36.8|-119.4;Texas|31.0|-99.0;Florida|27.8|-81.7;Chicago|41.88|-87.63;Toronto|43.65|-79.38;Mexico City|19.43|-99.13;Beijing|39.9|116.4;Shanghai|31.23|121.47;Hong Kong|22.32|114.17;Taipei|25.03|121.56;Tokyo|35.68|139.69;Seoul|37.57|126.98;Pyongyang|39.02|125.75;Delhi|28.61|77.21;Mumbai|19.08|72.88;Islamabad|33.69|73.06;Kabul|34.53|69.17;Tehran|35.69|51.39;Baghdad|33.31|44.37;Damascus|33.51|36.29;Beirut|33.89|35.5;Riyadh|24.71|46.68;Dubai|25.2|55.27;Cairo|30.04|31.24;Khartoum|15.5|32.56;Lagos|6.52|3.38;Nairobi|-1.29|36.82;Johannesburg|-26.2|28.05;Sydney|-33.87|151.21;Melbourne|-37.81|144.96;Auckland|-36.85|174.76;Wellington|-41.29|174.78;Christchurch|-43.53|172.64;Singapore|1.35|103.82|Singaporean;Bangkok|13.75|100.5;Manila|14.6|120.98;Jakarta|-6.2|106.85;Kavieng|-2.57|150.8;Caracas|10.48|-66.9;Havana|23.11|-82.37;Buenos Aires|-34.6|-58.38;
United States|39.8|-98.6|U.S.,US,USA,American,Americans,Trump;United Kingdom|54.0|-2.5|UK,Britain,British,England;Scotland|56.8|-4.2|Scottish;Ireland|53.2|-8.0|Irish;France|46.6|2.4|French;Germany|51.1|10.4|German;Italy|42.8|12.6|Italian;Spain|40.0|-3.7|Spanish;Portugal|39.6|-8.0|Portuguese;Netherlands|52.2|5.3|Dutch;Belgium|50.6|4.6|Belgian;Switzerland|46.8|8.2|Swiss;Austria|47.6|14.1|Austrian;Poland|52.0|19.1|Polish;Sweden|62.0|15.0|Swedish;Norway|61.0|8.5|Norwegian;Denmark|56.0|9.5|Danish;Greenland|72.0|-40.0;Finland|64.0|26.0|Finnish;Greece|39.0|22.0|Greek;Turkey|39.0|35.2|Turkish;Russia|61.5|90.0|Russian,Putin;Ukraine|48.4|31.2|Ukrainian;Belarus|53.7|27.9;Hungary|47.2|19.5|Hungarian;Romania|45.9|25.0|Romanian;Serbia|44.0|21.0|Serbian;Israel|31.0|34.9|Israeli;West Bank|32.0|35.25|Palestinian,Palestinians;Lebanon|33.9|35.9|Lebanese,Hezbollah;Syria|35.0|38.0|Syrian;Iraq|33.2|43.7|Iraqi;Iran|32.4|53.7|Iranian;Saudi Arabia|23.9|45.1|Saudi;Yemen|15.6|48.0|Yemeni,Houthi,Houthis;Qatar|25.3|51.2;Jordan|31.0|36.5;Egypt|26.8|30.8|Egyptian;Libya|26.3|17.2|Libyan;Sudan|15.0|30.0|Sudanese;South Sudan|7.3|30.0;Ethiopia|9.1|40.5|Ethiopian;Somalia|5.2|46.2|Somali;Kenya|0.2|37.9|Kenyan;Nigeria|9.1|8.7|Nigerian;Ghana|7.9|-1.0;Congo|-2.9|23.7|DRC,Congolese;Uganda|1.4|32.3;Rwanda|-1.9|29.9;Tanzania|-6.4|34.9;Zimbabwe|-19.0|29.2;Mozambique|-18.7|35.5;South Africa|-29.0|25.0;Mali|17.6|-4.0;Niger|17.6|8.1;Chad|15.5|18.7;Morocco|31.8|-7.1;Algeria|28.0|1.7;Tunisia|34.0|9.6;China|35.9|104.2|Chinese;Taiwan|23.7|121.0|Taiwanese;Japan|36.2|138.3|Japanese;South Korea|36.4|127.9|South Korean;North Korea|40.3|127.5|North Korean;India|22.4|79.0|Indian;Pakistan|30.4|69.3|Pakistani;Afghanistan|33.9|67.7|Afghan,Taliban;Bangladesh|23.7|90.4|Bangladeshi;Sri Lanka|7.9|80.8;Nepal|28.4|84.1;Myanmar|21.9|95.9|Burma;Thailand|15.9|101.0|Thai;Vietnam|14.1|108.3|Vietnamese;Cambodia|12.6|105.0;Malaysia|4.2|102.0|Malaysian;Indonesia|-2.5|118.0|Indonesian;Philippines|12.9|121.8|Filipino;Papua New Guinea|-6.3|143.9;Australia|-25.3|133.8|Australian;New Zealand|-41.5|172.8|NZ,New Zealander;Fiji|-17.7|178.1;Canada|56.1|-106.3|Canadian;Mexico|23.6|-102.5|Mexican;Cuba|21.5|-79.0|Cuban;Haiti|19.0|-72.3|Haitian;Venezuela|6.4|-66.6|Venezuelan;Colombia|4.6|-74.3|Colombian;Brazil|-10.0|-52.0|Brazilian;Argentina|-38.4|-63.6|Argentine;Chile|-35.7|-71.5|Chilean;Peru|-9.2|-75.0|Peruvian;Ecuador|-1.8|-78.2;Bolivia|-16.3|-63.6;Guatemala|15.8|-90.2;Honduras|15.2|-86.2;El Salvador|13.8|-88.9;Europe|50.0|15.0|European,EU;Africa|2.0|21.0|African;Antarctica|-78.0|20.0|Antarctic`
    .split(";").map((row) => { const [name, la, lo, more] = row.trim().split("|"); const words = [name, ...(more ? more.split(",") : [])].map((w) => w.replace(/[.]/g, "\\.")); return { name, la: +la, lo: +lo, re: new RegExp(`(?<![A-Za-z])(?:${words.join("|")})(?![A-Za-z])`) }; });
  const BAD = /\b(kill|killed|kills|dead|deaths?|die[sd]?|murder|war|attack|strike|shoot|shot|bomb|crash|flood|fire|quake|earthquake|cyclone|storm|outbreak|arrest|charged|fraud|scandal|hack|breach|ban|crisis|fear|warn)/i;
  const GOOD = /\b(rescued|saved|wins?|won|record high|breakthrough|cure[ds]?|recover|peace|ceasefire|celebrat|freed|reunited|award|boost|success|restor)/i;
  const COLOURS = { bad: "255,72,40", good: "70,235,140", news: "255,190,40" };
  const place = (s) => PLACES.find((p) => p.re.test(s.title)) || PLACES.find((p) => p.re.test(s.text || ""));
  const moodOf = (s) => (s.source === "gdacs" || s.source === "usgs" ? "bad" : GOOD.test(s.title) ? "good" : BAD.test(s.title) ? "bad" : "news");

  const group = new T.Group(); scenes[0].add(group);
  const textures = {};
  const texture = (rgb) => textures[rgb] ||= (() => {
    const c = document.createElement("canvas"); c.width = c.height = 128;
    const g = c.getContext("2d"), grad = g.createRadialGradient(64, 64, 2, 64, 64, 64);
    grad.addColorStop(0, `rgba(${rgb},1)`); grad.addColorStop(0.35, `rgba(${rgb},.6)`); grad.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = grad; g.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(c);
  })();

  let stories = [], show = "all", labels = [], checked = 0;
  const box = document.createElement("div");
  box.style.cssText = "position:fixed;right:8px;bottom:8px;z-index:6;max-width:min(360px,calc(100vw - 16px));max-height:40vh;overflow:auto;padding:10px;border-radius:8px;background:#0a1b29ee;border:1px solid #29d3ff88;font-size:13px";
  const bar = document.createElement("div"), list = document.createElement("div"), status = document.createElement("small");
  for (const [id, name] of [["all", "All news"], ["bad", "Negative"], ["good", "Good only"]]) {
    const b = document.createElement("button"); b.textContent = name; b.style.marginRight = "4px"; b.className = id === show ? "on" : "";
    b.onclick = () => { show = id; [...bar.querySelectorAll("button")].forEach((x) => (x.className = x === b ? "on" : "")); draw(); };
    bar.append(b);
  }
  const back = document.createElement("a"); back.href = "../"; back.textContent = "Smoses"; back.style.cssText = "color:#ffb020;float:right";
  bar.prepend(back); box.append(bar, status, list); document.body.append(box);

  function open(spot) {
    list.replaceChildren(Object.assign(document.createElement("b"), { textContent: `${spot.place.name}: ${spot.stories.length} ${spot.stories.length > 1 ? "stories" : "story"}` }), ...spot.stories.slice(0, 12).map((s) => {
      const p = document.createElement("p"), a = document.createElement("a");
      a.href = s.url; a.target = "_blank"; a.rel = "noopener"; a.style.color = "#e6eee9"; a.textContent = s.title;
      const when = document.createElement("small"); when.textContent = ` ${Math.max(0, Math.round((Date.now() - s.time) / 36e5))}h ago`; when.style.color = "#8fa8ad";
      p.append(a, when); return p;
    }));
  }
  function draw() {
    group.children.slice().forEach((m) => { group.remove(m); m.geometry.dispose(); m.material.dispose(); });
    labels.forEach((o) => { o.e.remove(); const i = items[0].indexOf(o); if (i >= 0) items[0].splice(i, 1); }); labels = [];
    const spots = new Map();
    for (const s of stories) {
      if (show !== "all" && s.mood !== show) continue;
      const spot = spots.get(s.place.name) || { place: s.place, stories: [] };
      spot.stories.push(s); spots.set(s.place.name, spot);
    }
    const sorted = [...spots.values()].sort((a, b) => b.stories.length - a.stories.length);
    sorted.forEach((spot, i) => {
      const bad = spot.stories.filter((s) => s.mood === "bad").length, good = spot.stories.filter((s) => s.mood === "good").length;
      const rgb = COLOURS[bad > spot.stories.length / 2 ? "bad" : good > spot.stories.length / 2 ? "good" : "news"];
      const size = Math.min(0.16, 0.05 + Math.sqrt(spot.stories.length) * 0.022);
      const m = new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshBasicMaterial({ map: texture(rgb), transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }));
      const at = V(spot.place.la, spot.place.lo, 1.008);
      m.position.copy(at); m.lookAt(at.clone().multiplyScalar(2)); m.userData.heat = spot.stories.length; group.add(m);
      if (i < 14) { const o = item(0, `${spot.place.name} ${spot.stories.length}`, V(spot.place.la, spot.place.lo, 1.02), null, `rgb(${rgb})`); o.pin = true; o.e.onclick = () => open(spot); labels.push(o); } // pin: hidden once it passes the horizon
    });
    const n = sorted.reduce((t, s) => t + s.stories.length, 0);
    status.textContent = checked ? `Live: ${n} stories in ${sorted.length} places, updated ${new Date(checked).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}. Tap a place.` : "Live news is loading";
    if (sorted.length && !list.childNodes.length) open(sorted[0]);
  }
  async function refresh() {
    const got = await Promise.all(["world", "alert", "watch", "tech"].map((d) => fetch(`../api/news?desk=${d}`, { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).catch(() => null)));
    if (got.every((g) => !g)) { status.textContent = "The live news can't be reached. Nothing old is being shown; retrying."; stories = []; checked = 0; return draw(); }
    const since = Date.now() - 48 * 36e5, seen = new Set();
    stories = got.flatMap((g) => g?.items || [])
      .filter((s) => s.time > since && /^https?:\/\//.test(s.url || "") && !seen.has(s.url) && seen.add(s.url))
      .map((s) => ({ ...s, place: place(s), mood: moodOf(s) }))
      .filter((s) => s.place)
      .sort((a, b) => b.time - a.time);
    checked = Date.now(); list.replaceChildren(); draw();
  }
  // a slow pulse, so fresh heat reads as live
  (function pulse(t) { group.children.forEach((m, i) => m.scale.setScalar(1 + 0.12 * Math.sin(t / 600 + i))); requestAnimationFrame(pulse); })(0);
  refresh();
  setInterval(refresh, 2 * 60 * 1000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
})();
