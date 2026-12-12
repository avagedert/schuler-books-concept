/* Schuler Books — shared layout and page behaviour.
   Each page sets <body data-page="..."> and this file renders what that page needs. */
(function () {
  const SB = window.SB;
  const $ = (sel, root = document) => root.querySelector(sel);
  const page = document.body.dataset.page;

  const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const bySlug = Object.fromEntries(Object.keys(SB.books).map((t) => [slug(t), t]));

  function stars(n, label) {
    let html = "";
    for (let i = 0; i < 5; i++) {
      const icon = n >= i + 1 ? "fa-solid fa-star" : n >= i + 0.5 ? "fa-solid fa-star-half-stroke" : "fa-regular fa-star";
      html += `<i class="${icon}" aria-hidden="true"></i>`;
    }
    return `<span class="stars" role="img" aria-label="${esc(label || `${n} out of 5 stars`)}">${html}</span>`;
  }

  /* ---------- header + footer ---------- */
  function renderHeader() {
    const el = $("#site-header");
    if (!el) return;
    const links = [["index.html", "Home", "home"], ["browse.html", "Browse", "browse"], ["recommendations.html", "Recommendations", "recommendations"], ["events.html", "Events", "events"]];
    const current = (key) => (document.body.dataset.nav === key ? ' aria-current="page"' : "");
    el.innerHTML = `
      <div class="disclaimer" role="note">Student concept project. Not affiliated with Schuler Books.</div>
      <header class="site-header">
        <a class="logo" href="index.html"><img src="images/schuler-logo.png" alt="Schuler Books home"></a>
        <nav class="main-nav" aria-label="Main">
          ${links.map(([href, label, key]) => `<a href="${href}"${document.body.dataset.nav === key ? ' aria-current="page"' : ""}>${label}</a>`).join("")}
        </nav>
        <div class="action-icons">
          <span title="Search"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><span class="sr-only">Search</span></span>
          <a href="profile-info.html" title="Your reading profile"><i class="fa-solid fa-user" aria-hidden="true"></i><span class="sr-only">Your reading profile</span></a>
          <span title="Wishlist"><i class="fa-solid fa-heart" aria-hidden="true"></i><span class="sr-only">Wishlist</span></span>
          <a class="cart" href="checkout.html" title="Cart"${current("cart")}><i class="fa-solid fa-cart-shopping" aria-hidden="true"></i><span class="sr-only">Cart</span></a>
        </div>
      </header>
      <nav class="tab-bar" aria-label="Main (tab bar)">
        <a class="tab" href="index.html"${current("home")}><i class="fa-solid fa-house" aria-hidden="true"></i>Home</a>
        <a class="tab" href="browse.html"${current("browse")}><i class="fa-solid fa-book-open" aria-hidden="true"></i>Browse</a>
        <a class="tab center" href="recommendations.html"${current("recommendations")}><span class="bubble"><i class="fa-solid fa-book-open-reader" aria-hidden="true"></i></span>For You</a>
        <a class="tab" href="events.html"${current("events")}><i class="fa-solid fa-calendar-days" aria-hidden="true"></i>Events</a>
        <a class="tab" href="checkout.html"${current("cart")}><i class="fa-solid fa-cart-shopping" aria-hidden="true"></i>Cart</a>
      </nav>`;
  }

  function renderFooter() {
    const el = $("#site-footer");
    if (!el) return;
    /* icons only: this concept site links to no real accounts */
    const social = [["facebook", "Facebook"], ["instagram", "Instagram"], ["tiktok", "TikTok"], ["youtube", "YouTube"], ["threads", "Threads"]];
    el.innerHTML = `
      <footer class="site-footer">
        <div class="footer-nav"><div class="footer-inner">
          <div class="store-locations">
            ${SB.stores.map((s) => `<div><h3>${s.name}</h3><p>${s.street}<br>${s.city}</p><p>${s.phone}</p><p>${s.hours}</p></div>`).join("")}
          </div>
          <div class="footer-divider"></div>
          <div class="footer-links">
            <nav aria-label="About Schuler Books"><span>Our Story</span><span>Chapbook Café</span><span>Work at Schuler Books</span></nav>
            <div class="social-links">
              ${social.map(([icon, label]) => `<span role="img" aria-label="${label}"><i class="fa-brands fa-${icon}" aria-hidden="true"></i></span>`).join("")}
            </div>
          </div>
        </div></div>
        <div class="footer-legal"><div class="footer-inner"><span>Privacy Policy</span><span>Terms and Conditions</span><span>ADA Compliance</span><span class="copyright">© 2026 Schuler Books</span></div></div>
      </footer>`;
  }

  /* ---------- book cards ---------- */
  function popoverHTML(title) {
    const b = SB.books[title];
    const head = `<div class="ident"><span class="body-2">${esc(title)}</span><span class="label-1">${esc(b.a)}</span></div>`;
    if (b.staff) {
      return `${head}
        <div class="staff"><div><p class="subhead-1 text-secondary">${esc(b.sn)}</p><span class="label-1">${esc(b.sl)}</span></div>${stars(b.s)}</div>
        <p class="body body-1" style="margin:0">${esc(b.rev)}</p>`;
    }
    const firstPara = b.desc.split("\n\n")[0];
    return `${head}
      <div class="rating">${stars(b.s)}<span>${esc(b.r)}</span></div>
      <p class="body body-1" style="margin:0">${esc(firstPara)}</p>`;
  }

  function bookCardHTML(title, index, total) {
    const b = SB.books[title];
    const left = index >= total - 2 ? " pop-left" : "";
    return `<div class="book-card${left}">
        <a href="book.html?b=${slug(title)}">
          <img src="images/covers/${slug(title)}.jpg" alt="Cover of ${esc(title)}" loading="lazy">
          <span class="info"><span class="title">${esc(title)}</span><span class="author">${esc(b.a)}</span><span>${esc(b.p)}</span></span>
        </a>
        <div class="popover" aria-hidden="true">${popoverHTML(title)}</div>
      </div>`;
  }

  function rowHTML(row, browseAllHref) {
    return `<section class="section">
        <div class="section-head"><h2 class="header-type">${row.h}</h2>${browseAllHref ? `<a class="text-link" href="${browseAllHref}">Browse All <i class="fa-solid fa-chevron-right" aria-hidden="true"></i></a>` : ""}</div>
        <div class="book-row" id="row-${++rowCount}">${row.t.map((t, i) => bookCardHTML(t, i, row.t.length)).join("")}</div>
        <div class="row-foot"><button class="btn btn-secondary row-more" type="button" aria-expanded="false" aria-controls="row-${rowCount}">See more</button></div>
      </section>`;
  }
  let rowCount = 0;

  /* rows never scroll sideways: CSS shows 7 / 4 / 2 books, and "See more" opens the rest in place */
  function renderRows(container, rows, browseAllHref) {
    container.innerHTML = rows.map((r) => rowHTML(r, browseAllHref)).join("");
    container.querySelectorAll(".row-more").forEach((btn) => btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") !== "true";
      document.getElementById(btn.getAttribute("aria-controls")).classList.toggle("expanded", open);
      btn.setAttribute("aria-expanded", String(open));
      btn.textContent = open ? "See less" : "See more";
    }));
  }

  /* ---------- pages ---------- */
  const pages = {};

  pages.home = function () {
    const slides = [...document.querySelectorAll(".hero-slides > *")];
    const dots = $(".hero-dots");
    let current = 0, timer;
    dots.innerHTML = slides.map((_, i) => `<button type="button" aria-label="Show slide ${i + 1}"></button>`).join("");
    const show = (i) => {
      current = (i + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle("active", k === current));
      [...dots.children].forEach((d, k) => d.setAttribute("aria-current", k === current ? "true" : "false"));
    };
    const start = () => { clearInterval(timer); timer = setInterval(() => show(current + 1), 15000); };
    [...dots.children].forEach((d, i) => d.addEventListener("click", () => { show(i); start(); }));
    show(0); start();
    renderRows($("#home-rows"), SB.rows.home, "browse.html");
    $("#sign-up").addEventListener("submit", (e) => { e.preventDefault(); location.href = "profile-1.html"; });
  };

  pages.browse = function () { renderRows($("#browse-rows"), SB.rows.browse, null); };
  pages.recommendations = function () { renderRows($("#recs-rows"), SB.rows.recs, "browse.html"); };

  pages.book = function () {
    const title = bySlug[new URLSearchParams(location.search).get("b")] || "The Secret History";
    const b = SB.books[title];
    document.title = `${title} | Schuler Books`;
    const [date, publisher, isbn, pages_, language] = b.d;
    let desc, bigRating, ratingSub;
    if (b.staff) {
      desc = `<p>“${esc(b.rev)}” — ${esc(b.sn)}, ${esc(b.sl)}</p>`;
      bigRating = `${b.s}<span>/5</span>`; ratingSub = `Staff rating from ${esc(b.sn)}`;
    } else {
      desc = b.desc.split("\n\n").map((p, i) => `<p${i ? ' class="press"' : ""}>${esc(p)}</p>`).join("");
      if (b.r === "No ratings yet") { bigRating = "—<span>/5</span>"; ratingSub = "No ratings yet"; }
      else { const [score, count] = b.r.split(" · "); bigRating = `${score.replace("/5", "")}<span>/5</span>`; ratingSub = `based on ${count}`; }
    }
    $("#book").innerHTML = `
      <div class="book-top">
        <div class="cover"><img src="images/covers/${slug(title)}.jpg" alt="Cover of ${esc(title)}"></div>
        <div>
          <div class="book-ident">
            <h1 class="header-type" style="color:var(--text-quaternary)">${esc(title)}</h1>
            <span class="label-1" style="color:var(--text-primary)">${esc(b.a)}</span>
            <span class="body-2">${esc(b.p)}</span>
          </div>
          <ul class="book-details">
            <li><b>Publish Date:</b> ${esc(date)}</li><li><b>Publisher:</b> ${esc(publisher)}</li><li><b>ISBN:</b> ${esc(isbn)}</li><li><b>Pages:</b> ${esc(pages_)}</li><li><b>Language:</b> ${esc(language)}</li>
          </ul>
        </div>
        <div class="book-options">
          <div class="row">
            <div class="titled-dropdown qty-field desktop-only"><label for="qty">QTY</label><select id="qty">${[1, 2, 3, 4, 5].map((n) => `<option>${n}</option>`).join("")}</select></div>
            <div class="titled-dropdown store-field"><label for="store">Store Location</label><select id="store"><option>Grand Rapids - 5 on hand</option><option>Okemos</option><option>Ann Arbor</option><option>West Bloomfield</option></select></div>
          </div>
          <div class="titled-dropdown desktop-only"><label for="format">Available Formats</label><select id="format"><option>${esc(b.f)}</option></select></div>
          <div class="mobile-field format-field phone-only" role="group" aria-labelledby="format-chips-label"><span class="field-label" id="format-chips-label">Format</span>
            <div class="format-chips"><button type="button" class="pill" aria-pressed="true">${esc(b.f)}</button></div></div>
          <div class="mobile-field qty-field phone-only" role="group" aria-labelledby="stepper-label"><span class="field-label" id="stepper-label">Quantity</span>
            <div class="stepper"><button type="button" id="qty-down" aria-label="Decrease quantity"><i class="fa-solid fa-minus" aria-hidden="true"></i></button><output id="qty-out" aria-live="polite">1</output><button type="button" id="qty-up" aria-label="Increase quantity"><i class="fa-solid fa-plus" aria-hidden="true"></i></button></div></div>
          <div class="buttons"><button class="btn" type="button" data-msg="Added to your cart.">Add to Cart</button><button class="btn btn-secondary wish" type="button" data-msg="Added to your wishlist."><i class="fa-solid fa-heart phone-only" aria-hidden="true"></i><span class="wish-label">Add to Wishlist</span></button></div>
          <p class="body-1 text-secondary" id="cart-status" role="status" aria-live="polite" style="margin:-20px 0 0"></p>
        </div>
        <div class="book-description"><h2>Description</h2>${desc}</div>
      </div>
      <div class="book-bottom">
        <div>
          <div class="rating-summary"><div><p class="big-rating">${bigRating}</p><p class="body-3" style="margin:6px 0 0">${ratingSub}</p></div>${stars(b.s)}</div>
          <div class="tag-group"><h3>Mood</h3><div class="tag-list">${b.m.map((m) => `<span class="pill tag">${esc(m)}</span>`).join("")}</div></div>
          <div class="tag-group"><h3>Common Critiques</h3><div class="tag-list">${b.c.map((c) => `<span class="pill tag">${esc(c.trim())}</span>`).join("")}</div></div>
        </div>
        ${b.rv.length ? `<div class="reviews">
          ${b.rv.map(([name, n, text]) => `<article class="review"><header><span class="subhead-1">${esc(name)}</span>${stars(n)}</header><p>${esc(text)}</p></article>`).join("")}
          <a class="text-link" href="browse.html">Browse All <i class="fa-solid fa-chevron-right" aria-hidden="true"></i></a>
        </div>` : "<div></div>"}
      </div>`;
    document.querySelectorAll(".book-options .btn").forEach((btn) => btn.addEventListener("click", () => { $("#cart-status").textContent = btn.dataset.msg; }));
    /* phone quantity stepper, kept in step with the desktop QTY dropdown (1 to 5) */
    const qty = $("#qty"), out = $("#qty-out"), down = $("#qty-down"), up = $("#qty-up");
    const setQty = (n) => { n = Math.min(5, Math.max(1, n)); qty.value = String(n); out.textContent = n; down.disabled = n <= 1; up.disabled = n >= 5; };
    down.addEventListener("click", () => setQty(+qty.value - 1));
    up.addEventListener("click", () => setQty(+qty.value + 1));
    qty.addEventListener("change", () => setQty(+qty.value));
    setQty(1);
  };

  pages.events = function () {
    const DOW = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const now = new Date();
    const today = now.getFullYear() === 2026 && now.getMonth() === 10 ? now.getDate() : null;
    const state = { date: "all", time: "all", loc: "all", day: null };
    const WEEKS = { w1: [1, 7], w2: [8, 14], w3: [15, 21], w4: [22, 30] };
    const dateOk = (d) => {
      const dow = (d - 1) % 7; // Nov 1, 2026 is a Sunday
      if (state.date === "all") return true;
      if (WEEKS[state.date]) return d >= WEEKS[state.date][0] && d <= WEEKS[state.date][1];
      if (state.date === "wkday") return dow >= 1 && dow <= 5;
      if (state.date === "wknd") return dow === 0 || dow === 6;
      return true;
    };
    /* start hour (0-23) from strings like "6:30 – 8:00pm", "11:00am – 3:30pm", "11:00am" */
    const startHour = (t) => {
      const [start, end = ""] = t.split("–").map((s) => s.trim().toLowerCase());
      const mer = (start.match(/am|pm/) || end.match(/am|pm/) || ["am"])[0];
      let h = parseInt(start, 10);
      if (mer === "pm" && h < 12) h += 12;
      if (mer === "am" && h === 12) h = 0;
      return h;
    };
    const timeOk = (e) => {
      const h = startHour(e[3]);
      return state.time === "all" || (state.time === "morning" && h < 12) ||
        (state.time === "afternoon" && h >= 12 && h < 17) || (state.time === "evening" && h >= 17);
    };
    const matches = (e) => (state.loc === "all" || e[2] === state.loc) && dateOk(e[0]) && timeOk(e);
    const eventsOn = (d) => SB.events.filter((e) => e[0] === d && matches(e));
    $("#loc-filter").innerHTML = `<option value="all">All locations</option>` + SB.stores.map((s) => `<option>${s.name}</option>`).join("");

    function drawCalendar() {
      let html = DOW.map((d) => `<div class="dow">${d}</div>`).join("");
      for (let d = 1; d <= 30; d++) {
        const n = eventsOn(d).length;
        html += `<button type="button" class="day${n ? " has" : ""}${d === today ? " today" : ""}${state.day === d ? " selected" : ""}" data-day="${d}" ${n ? `aria-pressed="${state.day === d}"` : "disabled"} aria-label="November ${d}, ${n} event${n === 1 ? "" : "s"}">
          <span class="num">${d}</span>${n ? `<span class="count">${n} event${n === 1 ? "" : "s"}</span>` : ""}</button>`;
      }
      $("#calendar").innerHTML = html;
      document.querySelectorAll(".day.has").forEach((b) => b.addEventListener("click", () => {
        state.day = state.day === +b.dataset.day ? null : +b.dataset.day;
        drawCalendar(); drawList();
      }));
    }
    const cardHTML = (e) => `<article class="event-card">
        <img src="images/events/${e[5]}.jpg" alt="${esc(e[1])}, ${esc(e[2])}">
        <div class="info">
          <span class="body-2">${esc(e[1])}</span><span class="text-secondary">${esc(e[2])} · ${esc(e[3])}</span>
          <span class="type">${esc(e[4])}</span>
          <button class="btn btn-secondary rsvp" type="button">RSVP</button>
          <p class="text-secondary rsvp-status" role="status" aria-live="polite" style="margin:0"></p>
        </div></article>`;
    const dayTitle = (d) => `${DOW[(d - 1) % 7]}, November ${d}`;
    function drawList() {
      const el = $("#day-events");
      /* cards only appear for the day that was clicked */
      if (!state.day) {
        const any = SB.events.some(matches);
        el.innerHTML = `<p class="empty-note">${any ? "Select a highlighted day to see its events." : "No events match these filters."}</p>`;
        return;
      }
      el.innerHTML = `<h2>${dayTitle(state.day)}</h2>
        <div class="event-cards">${eventsOn(state.day).map(cardHTML).join("")}</div>`;
      /* demo only: RSVP shows a message and sends nothing */
      el.querySelectorAll(".rsvp").forEach((b) => b.addEventListener("click", () => { b.nextElementSibling.textContent = "RSVP saved."; }));
    }
    const onFilter = (key) => (e) => { state[key] = e.target.value; state.day = null; drawCalendar(); drawList(); };
    $("#date-filter").addEventListener("change", onFilter("date"));
    $("#time-filter").addEventListener("change", onFilter("time"));
    $("#loc-filter").addEventListener("change", onFilter("loc"));
    drawCalendar(); drawList();
  };

  /* ---------- profile set-up + quiz ---------- */
  const STEPS = { info: 1, genres: 2, student: 3, grade: 4, authors: 5, books: 6 };

  function progressHTML(label, frac, right = "") {
    return `<div class="progress"><div class="label"><span>${label}</span><span id="progress-right">${right}</span></div><div class="bar"><span style="width:${Math.round(frac * 100)}%"></span></div></div>`;
  }
  function flowNav(back, next) {
    return `<div class="flow-nav">${back ? `<a class="nav-pill" href="${back}"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i> Back</a>` : `<span></span>`}
      <a class="nav-pill" id="next" href="${next}" aria-disabled="true">Next <i class="fa-solid fa-chevron-right" aria-hidden="true"></i></a></div>`;
  }
  /* the card, with the Back / Next pills below it on the photo background */
  const flowCol = (card, nav) => `<div class="flow-col">${card}${nav}</div>`;
  const setNext = (ok) => $("#next").setAttribute("aria-disabled", ok ? "false" : "true");

  /* step 1: basic information (prototype only; nothing is saved or sent) */
  pages.info = function () {
    $("#flow").innerHTML = flowCol(`<form class="flow-card" id="info-form" novalidate>
        ${progressHTML("Step 1 of 6 · Basic information", 1 / 6)}
        <h1>Create your account</h1>
        <div class="info-form">
          <div class="names">
            <label class="sr-only" for="info-first">First Name</label><input class="input" id="info-first" placeholder="First Name" autocomplete="given-name" required>
            <label class="sr-only" for="info-last">Last Name</label><input class="input" id="info-last" placeholder="Last Name" autocomplete="family-name" required>
          </div>
          <label class="sr-only" for="info-email">Email Address</label><input class="input full" id="info-email" type="email" placeholder="Email Address" autocomplete="email" required>
          <label class="sr-only" for="info-password">Password</label><input class="input full" id="info-password" type="password" placeholder="Password" autocomplete="new-password" required>
          <div class="titled-dropdown"><label for="info-store">Home Store</label>
            <select id="info-store" required><option value="">Choose a store</option>${SB.stores.map((s) => `<option>${s.name}</option>`).join("")}</select></div>
          <a class="btn btn-secondary" href="index.html">Opt out of personalization</a>
        </div>
      </form>`, flowNav(null, "profile-1.html"));
    const fields = [...document.querySelectorAll("#info-form input, #info-form select")];
    const filled = () => fields.every((f) => f.value.trim() !== "") && $("#info-email").value.includes("@");
    const update = () => setNext(filled());
    fields.forEach((f) => { f.addEventListener("input", update); f.addEventListener("change", update); });
    $("#info-form").addEventListener("submit", (e) => { e.preventDefault(); if (filled()) location.href = "profile-1.html"; });
    update();
  };

  pages.genres = function () {
    const GENRES = ["Fantasy", "Science Fiction", "Dystopian", "Action & Adventure", "Historical Fiction", "Thriller", "Romance", "Literary Fiction", "Contemporary Fiction", "LGBTQ+", "Young Adult", "Biography", "Women’s Fiction", "Self-Help", "True Crime", "New Adult Fiction", "Essays", "Cooking", "Religion & Spirituality", "Graphic Novel", "Short Story", "Art & Photography", "Poetry", "Autobiography"];
    $("#flow").innerHTML = flowCol(`<div class="flow-card wide">
        ${progressHTML("Step 2 of 6 · Genres", 2 / 6, "0 of 3 picked")}
        <h1>Select at least 3 Genres</h1>
        <div class="genre-grid">${GENRES.map((g) => `<button type="button" class="pill" aria-pressed="false">${g}</button>`).join("")}</div>
      </div>`, flowNav("profile-info.html", "profile-2.html"));
    const update = () => { const n = document.querySelectorAll('.genre-grid [aria-pressed="true"]').length; $("#progress-right").textContent = `${n} of 3 picked`; setNext(n >= 3); };
    document.querySelectorAll(".genre-grid .pill").forEach((p) => p.addEventListener("click", () => { p.setAttribute("aria-pressed", p.getAttribute("aria-pressed") === "true" ? "false" : "true"); update(); }));
  };

  function radioStep({ progress, frac, question, name, options, back, next, save }) {
    $("#flow").innerHTML = flowCol(`<form class="flow-card" onsubmit="return false">
        ${progressHTML(progress, frac)}
        <h1>${question}</h1>
        <fieldset class="radio-group"><legend class="sr-only">${question}</legend>
          ${options.map((o, i) => `<label class="radio"><input type="radio" name="${name}" value="${i}"><span>${o}</span></label>`).join("")}
        </fieldset>
      </form>`, flowNav(back, next));
    document.querySelectorAll(`input[name="${name}"]`).forEach((r) => r.addEventListener("change", () => { setNext(true); if (save) save(options[+r.value]); }));
  }

  pages.student = () => radioStep({ progress: "Step 3 of 6 · Student or educator", frac: 3 / 6, question: "Are you a student or educator?", name: "student", options: ["Yes, I am a student or educator", "No, I am not a student or educator"], back: "profile-1.html", next: "profile-3.html" });
  pages.grade = () => radioStep({ progress: "Step 4 of 6 · Grade level", frac: 4 / 6, question: "What grade level are you in/do you teach?", name: "grade", options: ["Elementary (grades K-5)", "Middle School (6-8)", "High School (9-12)", "Undergraduate", "Masters or PhD Student"], back: "profile-2.html", next: "profile-4.html" });

  function searchStep({ progress, frac, placeholder, need, items, back, next }) {
    $("#flow").classList.add("on-dark");
    $("#flow").innerHTML = `<div class="search-step">
        ${progressHTML(progress, frac, `0 of ${need} added`)}
        <div class="search-wrap">
          <div class="search-bar"><span class="icon"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i></span>
            <button type="button" class="field" aria-expanded="false" aria-controls="suggestions">${placeholder}</button></div>
          <ul class="suggestions" id="suggestions" hidden>${items.map((t, i) => `<li><button type="button" data-i="${i}">${t}</button></li>`).join("")}</ul>
        </div>
        <div class="chips" aria-live="polite"></div>
        ${flowNav(back, next)}
      </div>`;
    const field = $(".search-bar .field"), list = $("#suggestions"), chips = $(".chips");
    const added = new Set();
    const toggleList = (open) => { list.hidden = !open; field.setAttribute("aria-expanded", String(open)); };
    const draw = () => {
      list.querySelectorAll("li").forEach((li) => { li.hidden = added.has(+li.firstChild.dataset.i); });
      chips.innerHTML = [...added].map((i) => `<button type="button" class="chip" data-i="${i}" aria-label="Remove ${items[i]}">${items[i]} <i class="fa-solid fa-xmark" aria-hidden="true"></i></button>`).join("");
      chips.querySelectorAll(".chip").forEach((c) => c.addEventListener("click", () => { added.delete(+c.dataset.i); draw(); }));
      $("#progress-right").textContent = `${added.size} of ${need} added`;
      setNext(added.size >= need);
    };
    field.addEventListener("click", () => toggleList(list.hidden));
    list.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { added.add(+b.dataset.i); toggleList(false); draw(); }));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") toggleList(false); });
    draw();
  }

  pages.authors = () => searchStep({ progress: "Step 5 of 6 · Favorite authors", frac: 5 / 6, placeholder: "Add two of your favorite authors", need: 2, items: ["Madeline Miller", "James Clear", "Donna Tartt", "Kazuo Ishiguro", "Susanna Clarke"], back: "profile-3.html", next: "profile-5.html" });
  pages.books = () => searchStep({ progress: "Step 6 of 6 · Favorite books", frac: 1, placeholder: "Add three of your favorite books", need: 3, items: ["Circe", "Atomic Habits", "The Song of Achilles", "The Secret History", "Project Hail Mary", "Klara and the Sun", "Jonathan Strange & Mr Norrell"], back: "profile-4.html", next: "profile-done.html" });

  /* quiz answers are kept for the result page's "Why this book" line */
  const QUIZ_KEY = "sb-quiz";
  const quizAnswers = () => { try { return JSON.parse(sessionStorage.getItem(QUIZ_KEY)) || {}; } catch { return {}; } };
  const saveAnswer = (key, word) => { try { const a = quizAnswers(); a[key] = word; sessionStorage.setItem(QUIZ_KEY, JSON.stringify(a)); } catch {} };
  const toWord = (opt, none) => ({ "All of the above": "all three", "None of the above": none }[opt] || opt.toLowerCase());

  pages.quiz1 = () => { try { sessionStorage.removeItem(QUIZ_KEY); } catch {} radioStep({ progress: "Question 1 of 3", frac: 1 / 3, question: "What season is it currently?", name: "season", options: ["Winter", "Spring", "Summer", "Autumn"], back: null, next: "quiz-2.html", save: (o) => saveAnswer("season", toWord(o)) }); };
  pages.quiz2 = () => radioStep({ progress: "Question 2 of 3", frac: 2 / 3, question: "Do you prefer dogs, cats, or plants?", name: "pet", options: ["Dogs", "Cats", "Plants", "All of the above", "None of the above"], back: "quiz-1.html", next: "quiz-3.html", save: (o) => saveAnswer("pet", toWord(o, "no pets")) });
  pages.quiz3 = () => radioStep({ progress: "Question 3 of 3", frac: 1, question: "What is your go-to drink when you’re reading?", name: "drink", options: ["Coffee", "Tea", "Pop", "Water", "None of the above"], back: "quiz-2.html", next: "quiz-result.html", save: (o) => saveAnswer("drink", toWord(o, "no drink")) });

  pages.result = function () {
    const a = quizAnswers();
    const why = `You chose ${a.season || "autumn"}, ${a.pet || "cats"} and ${a.drink || "tea"}, so we picked a moody, slow-burn campus mystery.`;
    const title = "The Secret History", b = SB.books[title];
    $("#flow").innerHTML = `<div class="result-card">
        <img src="images/covers/${slug(title)}.jpg" alt="Cover of ${title}">
        <div class="details">
          <span class="text-secondary">We recommend</span>
          <div><h1 class="header-type">${title}</h1><span class="label-1">${b.a}</span></div>
          <div class="rating" style="display:flex;gap:10px;align-items:center">${stars(b.s)}<span>${b.r}</span></div>
          <div class="why"><b>Why this book</b><p>${esc(why)}</p></div>
          <p style="margin:0">At an elite Vermont college, a group of brilliant, eccentric classics students fall under the spell of a charismatic professor. Their pursuit of a life beyond ordinary morality ends in murder.</p>
          <div class="result-actions"><a class="btn" href="book.html?b=${slug(title)}">View book</a><button class="btn btn-secondary" type="button" id="wish">Add to Wishlist</button></div>
          <p class="text-secondary" id="wish-status" role="status" aria-live="polite" style="margin:0"></p>
          <div class="result-links"><a class="text-link" href="quiz-1.html">Retake quiz <i class="fa-solid fa-chevron-right" aria-hidden="true"></i></a><a class="text-link" href="recommendations.html">See more for you <i class="fa-solid fa-chevron-right" aria-hidden="true"></i></a></div>
        </div>
      </div>`;
    $("#wish").addEventListener("click", () => { $("#wish-status").textContent = "Added to your wishlist."; });
  };

  /* ---------- checkout (demo: collects nothing, sends nothing) ---------- */
  pages.checkout = function () {
    const root = $("#checkout");
    const money = (n) => `$${n.toFixed(2)}`;
    const SHIP_FEE = 4.99, TAX = 0.06;
    /* invented demo order, address and card */
    const items = [
      { title: "Wild Dark Shore", qty: 1 },
      { title: "The Correspondent", qty: 1 }
    ].map((it) => ({ ...it, price: parseFloat(SB.books[it.title].p.replace("$", "")), book: SB.books[it.title] }));
    const state = { method: "pickup", store: "Okemos" };

    const totals = () => {
      const sub = items.reduce((s, it) => s + it.price * it.qty, 0);
      const ship = state.method === "ship" ? SHIP_FEE : 0;
      const tax = Math.round(sub * TAX * 100) / 100;
      return { sub, ship, tax, total: sub + ship + tax, count: items.reduce((s, it) => s + it.qty, 0) };
    };

    function render() {
      root.innerHTML = `
        <div class="checkout-head">
          <h1 class="page-title">Checkout</h1>
          <p class="text-secondary" id="item-count"></p>
        </div>
        <div class="checkout">
          <div class="checkout-main">
            <section class="checkout-section" aria-labelledby="order-h">
              <h2 class="checkout-h" id="order-h">Your order</h2>
              <ul class="order-items">
                ${items.map((it, i) => `<li class="order-item">
                  <a href="book.html?b=${slug(it.title)}"><img src="images/covers/${slug(it.title)}.jpg" alt="Cover of ${esc(it.title)}"></a>
                  <div class="order-info">
                    <a class="subhead-1" href="book.html?b=${slug(it.title)}">${esc(it.title)}</a>
                    <span class="label-1">${esc(it.book.a)}</span>
                    <span class="caption">${esc(it.book.f)}</span>
                    <div class="order-row">
                      <div class="stepper" role="group" aria-label="Quantity of ${esc(it.title)}">
                        <button type="button" data-i="${i}" data-d="-1" aria-label="Decrease quantity"><i class="fa-solid fa-minus" aria-hidden="true"></i></button>
                        <output id="qty-${i}" aria-live="polite">${it.qty}</output>
                        <button type="button" data-i="${i}" data-d="1" aria-label="Increase quantity"><i class="fa-solid fa-plus" aria-hidden="true"></i></button>
                      </div>
                      <span class="body-1" id="line-${i}"></span>
                    </div>
                  </div>
                </li>`).join("")}
              </ul>
            </section>

            <section class="checkout-section" aria-labelledby="get-h">
              <h2 class="checkout-h" id="get-h">Get it by</h2>
              <div class="format-chips" role="group" aria-labelledby="get-h">
                <button type="button" class="pill" data-method="pickup"><i class="fa-solid fa-store" aria-hidden="true"></i> Pick up</button>
                <button type="button" class="pill" data-method="ship"><i class="fa-solid fa-truck" aria-hidden="true"></i> Ship to me</button>
              </div>
              <div id="pickup-panel" class="method-panel">
                <div class="titled-dropdown"><label for="pickup-store">Store location</label>
                  <select id="pickup-store">${SB.stores.map((s) => `<option${s.name === state.store ? " selected" : ""}>${esc(s.name)}</option>`).join("")}</select></div>
                <p class="method-note"><i class="fa-solid fa-circle-check" aria-hidden="true"></i> <span id="pickup-note"></span></p>
              </div>
              <div id="ship-panel" class="method-panel" hidden>
                <div class="saved-box">
                  <i class="fa-solid fa-location-dot" aria-hidden="true"></i>
                  <div><b>Jordan Reed</b><br>1428 Maple Hollow Drive<br>Lansing, MI 48911</div>
                  <span class="demo-label">Demo</span>
                </div>
                <p class="method-note ship"><i class="fa-solid fa-truck" aria-hidden="true"></i> Arrives in 3–5 business days · ${money(SHIP_FEE)}</p>
              </div>
            </section>
          </div>

          <aside class="checkout-side" aria-label="Payment and total">
            <section class="checkout-section" aria-labelledby="pay-h">
              <h2 class="checkout-h" id="pay-h">Pay with</h2>
              <div class="saved-box">
                <i class="fa-regular fa-credit-card" aria-hidden="true"></i>
                <div><b>Visa ending in 4242</b><br><span class="caption">Saved demo card · nothing is charged</span></div>
                <span class="demo-label">Demo</span>
              </div>
            </section>
            <section class="checkout-section" aria-labelledby="sum-h">
              <h2 class="checkout-h" id="sum-h">Summary</h2>
              <dl class="totals" id="totals"></dl>
              <button class="btn place-order" type="button" id="place-order">Place order</button>
            </section>
          </aside>
        </div>`;

      root.querySelectorAll(".stepper button").forEach((b) => b.addEventListener("click", () => {
        const it = items[+b.dataset.i];
        it.qty = Math.min(5, Math.max(1, it.qty + +b.dataset.d));
        update();
      }));
      root.querySelectorAll("[data-method]").forEach((b) => b.addEventListener("click", () => { state.method = b.dataset.method; update(); }));
      $("#pickup-store").addEventListener("change", (e) => { state.store = e.target.value; update(); });
      $("#place-order").addEventListener("click", confirm);
      update();
    }

    function update() {
      const t = totals();
      $("#item-count").textContent = `${t.count} ${t.count === 1 ? "book" : "books"}`;
      items.forEach((it, i) => {
        $(`#qty-${i}`).textContent = it.qty;
        $(`#line-${i}`).textContent = money(it.price * it.qty);
        const [down, up] = root.querySelectorAll(`.stepper button[data-i="${i}"]`);
        down.disabled = it.qty <= 1; up.disabled = it.qty >= 5;
      });
      root.querySelectorAll("[data-method]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.method === state.method)));
      $("#pickup-panel").hidden = state.method !== "pickup";
      $("#ship-panel").hidden = state.method !== "ship";
      $("#pickup-note").textContent = `In stock at ${state.store} · ready today after 4pm`;
      $("#totals").innerHTML = `
        <div><dt>Subtotal</dt><dd>${money(t.sub)}</dd></div>
        <div><dt>${state.method === "ship" ? "Shipping" : "Pickup"}</dt><dd>${t.ship ? money(t.ship) : "Free"}</dd></div>
        <div><dt>Tax (6%)</dt><dd>${money(t.tax)}</dd></div>
        <div class="grand"><dt>Total</dt><dd>${money(t.total)}</dd></div>`;
    }

    function confirm() {
      const t = totals();
      const store = SB.stores.find((s) => s.name === state.store);
      const where = state.method === "pickup"
        ? `<p><b>Pick up at Schuler Books ${esc(store.name)}</b><br>${esc(store.street)}<br>${esc(store.city)}</p><p>Ready today after 4pm. Bring your order number to the front counter.</p>`
        : `<p><b>Shipping to Jordan Reed</b><br>1428 Maple Hollow Drive<br>Lansing, MI 48911</p><p>Arrives in 3–5 business days.</p>`;
      root.innerHTML = `
        <section class="confirm" aria-labelledby="confirm-h">
          <span class="confirm-icon"><i class="fa-solid fa-check" aria-hidden="true"></i></span>
          <h1 class="page-title" id="confirm-h" tabindex="-1">Order placed</h1>
          <p class="text-secondary">Order SB-20481 · ${t.count} ${t.count === 1 ? "book" : "books"} · ${money(t.total)} on demo Visa 4242</p>
          <div class="confirm-card">
            ${where}
            <ul class="confirm-items">${items.map((it) => `<li><img src="images/covers/${slug(it.title)}.jpg" alt=""><span><b>${esc(it.title)}</b><br>Qty ${it.qty} · ${money(it.price * it.qty)}</span></li>`).join("")}</ul>
          </div>
          <div class="confirm-actions">
            <a class="btn" href="recommendations.html">See more for you</a>
            <a class="text-link" href="browse.html">Keep browsing <i class="fa-solid fa-chevron-right" aria-hidden="true"></i></a>
          </div>
        </section>`;
      window.scrollTo(0, 0);
      $("#confirm-h").focus();
    }

    render();
  };

  /* block disabled Next links */
  document.addEventListener("click", (e) => { const a = e.target.closest('a[aria-disabled="true"]'); if (a) e.preventDefault(); });

  renderHeader();
  renderFooter();
  if (pages[page]) pages[page]();
})();
