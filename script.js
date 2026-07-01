/* ============================================================
   Ledger & Co — interactive features (vanilla JS, no deps)
   ============================================================ */
(function () {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const fmt = (n) => Math.round(n).toLocaleString("en-GB");

  /* ---- Year ---- */
  const yr = $("#year");
  if (yr) yr.textContent = new Date().getFullYear();

  /* ============================================================
     Mobile nav
     ============================================================ */
  const toggle = $("#navToggle");
  const links = $("#navLinks");
  if (toggle && links) {
    const close = () => { links.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); };
    toggle.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    links.addEventListener("click", (e) => { if (e.target.closest("a")) close(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  }

  /* ============================================================
     (a) Services cards
     ============================================================ */
  const services = [
    { id: "accounts", title: "Company accounts", from: "£55", icon: "doc",
      desc: "Statutory year-end accounts prepared and filed with Companies House and HMRC, on time, every time.",
      points: ["Companies House filing", "Corporation tax (CT600)", "Director's review meeting"] },
    { id: "tax", title: "Tax returns", from: "£35", icon: "calc",
      desc: "Self Assessment and corporation tax returns handled end to end, with every allowable expense claimed.",
      points: ["Self Assessment (SA100)", "Tax planning advice", "HMRC correspondence"] },
    { id: "bookkeeping", title: "Bookkeeping", from: "£60", icon: "ledger",
      desc: "Tidy, up-to-date books in Xero or QuickBooks so you always know exactly where you stand.",
      points: ["Bank reconciliation", "Receipt capture app", "Monthly management view"] },
    { id: "payroll", title: "Payroll & CIS", from: "£30", icon: "people",
      desc: "Fully managed payroll, payslips, pensions auto-enrolment and CIS for contractors, RTI compliant.",
      points: ["Payslips & RTI filing", "Auto-enrolment pensions", "CIS for subcontractors"] },
    { id: "vat", title: "VAT returns", from: "£40", icon: "percent",
      desc: "Making Tax Digital compliant VAT returns, with the right scheme chosen to keep you efficient.",
      points: ["MTD-compliant filing", "Flat-rate vs standard advice", "VAT registration"] },
    { id: "advisory", title: "Advisory & forecasts", from: "£50", icon: "chart",
      desc: "Cash-flow forecasts, budgets and quarterly check-ins to help you make confident decisions.",
      points: ["Cash-flow forecasting", "Quarterly strategy call", "Profit improvement plan"] }
  ];

  const icons = {
    doc: '<path d="M14 3v5h5M8 3h6l5 5v11a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1z"/><path d="M9 13h6M9 17h4"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h0M8 15h2M12 15h2M16 15v2"/>',
    ledger: '<path d="M4 5a2 2 0 012-2h13v18H6a2 2 0 01-2-2z"/><path d="M9 3v18M13 8h3M13 12h3"/>',
    people: '<circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0112 0M16 8a3 3 0 010 6M15 14a6 6 0 015 6"/>',
    percent: '<path d="M19 5L5 19"/><circle cx="7.5" cy="7.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/>',
    chart: '<path d="M4 4v16h16"/><path d="M8 16l3-4 3 2 4-6"/>'
  };

  const sg = $("#servicesGrid");
  if (sg) {
    sg.innerHTML = services.map(s => `
      <article class="service-card reveal">
        <div class="service-icon" aria-hidden="true">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[s.icon]}</svg>
        </div>
        <h3>${s.title}</h3>
        <p>${s.desc}</p>
        <ul>${s.points.map(p => `<li>${p}</li>`).join("")}</ul>
        <div class="service-meta">
          <div class="price">${s.from}<span> /mo + VAT</span></div>
          <a class="btn btn-ghost" href="#estimator" style="padding:.5rem .9rem;font-size:.86rem">Add to estimate</a>
        </div>
      </article>`).join("");
  }

  /* ============================================================
     (b) Fee estimator
     ============================================================ */
  const estForm = $("#estForm");
  if (estForm) {
    const bizType = $("#bizType");
    const turnover = $("#turnover");
    const checks = $$('#estChecks input[type="checkbox"]');
    const elLow = $("#estLow"), elHigh = $("#estHigh"), elBreak = $("#estBreakdown");

    // base fee + per-band multiplier; business type adds complexity
    const bizBase = { sole: 18, partnership: 24, ltd: 35, landlord: 22 };
    const bizLabel = { sole: "Sole trader base", partnership: "Partnership base", ltd: "Ltd company base", landlord: "Landlord base" };
    const turnoverMult = [0.7, 1.0, 1.35, 1.8, 2.4]; // by band index
    const svcLabel = {
      accounts: "Year-end accounts", tax: "Tax returns", bookkeeping: "Bookkeeping",
      payroll: "Payroll", vat: "VAT returns", advisory: "Advisory / forecasts"
    };

    function recalc() {
      const bt = bizType.value;
      const band = parseInt(turnover.value, 10);
      const mult = turnoverMult[band];
      const base = bizBase[bt];
      let subtotal = base;
      const rows = [`<li><span>${bizLabel[bt]}</span><span>£${fmt(base)}</span></li>`];

      checks.forEach(c => {
        if (c.checked) {
          const fee = parseFloat(c.dataset.fee) * mult;
          subtotal += fee;
          rows.push(`<li><span>${svcLabel[c.value]}</span><span>£${fmt(fee)}</span></li>`);
        }
      });

      // small multi-service discount
      const ticked = checks.filter(c => c.checked).length;
      let discount = 0;
      if (ticked >= 4) { discount = subtotal * 0.1; rows.push(`<li><span>Bundle discount (10%)</span><span>−£${fmt(discount)}</span></li>`); }
      const total = subtotal - discount;

      elLow.textContent = fmt(total * 0.92);
      elHigh.textContent = fmt(total * 1.12);
      elBreak.innerHTML = rows.join("");
    }

    bizType.addEventListener("change", recalc);
    turnover.addEventListener("change", recalc);
    checks.forEach(c => c.addEventListener("change", recalc));
    recalc();
  }

  /* ============================================================
     (c) Consultation scheduler
     ============================================================ */
  const bookForm = $("#bookForm");
  if (bookForm) {
    const dayGrid = $("#dayGrid");
    const slotGrid = $("#slotGrid");
    const chosenDay = $("#chosenDay");
    const chosenSlot = $("#chosenSlot");
    const success = $("#bookSuccess");
    const successMsg = $("#bookSuccessMsg");

    // Build next 8 working days
    const dows = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const days = [];
    const d = new Date();
    while (days.length < 8) {
      d.setDate(d.getDate() + 1);
      const dow = d.getDay();
      if (dow !== 0 && dow !== 6) days.push(new Date(d));
    }
    dayGrid.innerHTML = days.map((dt, i) => `
      <button type="button" aria-pressed="false" data-label="${dows[dt.getDay()]} ${dt.getDate()} ${dt.toLocaleString("en-GB",{month:"short"})}">
        <span class="dow">${dows[dt.getDay()]}</span>
        <span class="dom">${dt.getDate()}</span>
      </button>`).join("");

    const slots = ["09:30", "10:30", "11:30", "13:30", "14:30", "15:30", "16:30"];
    slotGrid.innerHTML = slots.map(s => `<button type="button" aria-pressed="false">${s}</button>`).join("");

    function singleSelect(grid, btn, hidden, value) {
      $$("button", grid).forEach(b => b.setAttribute("aria-pressed", "false"));
      btn.setAttribute("aria-pressed", "true");
      hidden.value = value;
    }

    dayGrid.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      singleSelect(dayGrid, b, chosenDay, b.dataset.label);
      $("#dayErr").textContent = "";
    });
    slotGrid.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      singleSelect(slotGrid, b, chosenSlot, b.textContent);
      $("#slotErr").textContent = "";
    });

    function setErr(id, msg) { const el = $("#" + id); if (el) el.textContent = msg; return !msg; }
    const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

    bookForm.addEventListener("submit", (e) => {
      e.preventDefault();
      success.classList.remove("show");
      const name = $("#bname").value.trim();
      const email = $("#bemail").value.trim();
      let ok = true;
      ok = setErr("dayErr", chosenDay.value ? "" : "Please choose a day.") && ok;
      ok = setErr("slotErr", chosenSlot.value ? "" : "Please choose a time.") && ok;
      ok = setErr("nameErr", name ? "" : "Please enter your name.") && ok;
      ok = setErr("emailErr", !email ? "Please enter your email." : (emailOk(email) ? "" : "Enter a valid email address.")) && ok;

      if (!ok) {
        const firstErr = $$(".form-err", bookForm).find(p => p.textContent);
        if (firstErr) firstErr.previousElementSibling && firstErr.scrollIntoView({ block: "center" });
        return;
      }

      successMsg.textContent = `Thanks ${name.split(" ")[0]}! Your consultation is pencilled in for ${chosenDay.value} at ${chosenSlot.value}. We've sent a confirmation to ${email} (demo — no real email is sent).`;
      success.classList.add("show");
      success.scrollIntoView({ behavior: "smooth", block: "center" });
      bookForm.querySelector("button[type=submit]").textContent = "Consultation requested ✓";
    });
  }

  /* ============================================================
     (d) FAQ accordion
     ============================================================ */
  const faqs = [
    { q: "Do you offer fixed monthly fees?", a: "Yes. Most clients pay a single fixed monthly fee covering their agreed services, with no surprise bills. Use our fee estimator above for a guide price in under a minute." },
    { q: "Which accounting software do you support?", a: "We are certified partners for Xero, QuickBooks and FreeAgent, and fully Making Tax Digital ready. Not on software yet? We'll set you up and migrate your records at no extra cost." },
    { q: "Can you take over from my current accountant?", a: "Absolutely, and switching is simple. We write to your previous accountant for professional clearance and handle the handover of records, so you barely lift a finger." },
    { q: "Do you work with sole traders as well as limited companies?", a: "Yes. We support sole traders, partnerships, limited companies, landlords and contractors right across Reading and Berkshire." },
    { q: "When is my Self Assessment tax return due?", a: "Online Self Assessment returns for the 2025/26 tax year must be filed and paid by 31 January 2027. We recommend getting your figures to us before December to avoid the rush and any last-minute stress." },
    { q: "Is the first consultation really free?", a: "It is, with no obligation. We'd rather make sure we're the right fit for each other. You'll leave the call with a clear fixed-fee quote and a plan, whether or not you join us." }
  ];

  const faqList = $("#faqList");
  if (faqList) {
    faqList.innerHTML = faqs.map((f, i) => `
      <div class="faq-item reveal">
        <h3 style="margin:0">
          <button class="faq-q" aria-expanded="false" aria-controls="faqa-${i}" id="faqq-${i}">
            <span>${f.q}</span>
            <svg class="chev" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 9l6 6 6-6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
        </h3>
        <div class="faq-a" id="faqa-${i}" role="region" aria-labelledby="faqq-${i}">
          <div class="faq-a-inner">${f.a}</div>
        </div>
      </div>`).join("");

    $$(".faq-q", faqList).forEach(btn => {
      btn.addEventListener("click", () => {
        const open = btn.getAttribute("aria-expanded") === "true";
        // close others
        $$(".faq-q", faqList).forEach(b => {
          b.setAttribute("aria-expanded", "false");
          b.parentElement.nextElementSibling.style.maxHeight = null;
        });
        if (!open) {
          btn.setAttribute("aria-expanded", "true");
          const panel = btn.parentElement.nextElementSibling;
          panel.style.maxHeight = panel.scrollHeight + "px";
        }
      });
    });
  }

  /* ============================================================
     (e) Testimonials with star ratings
     ============================================================ */
  const testimonials = [
    { name: "Sarah Whitfield", role: "Founder, Thistle Creative", seed: "sarahw", rating: 5,
      quote: "Switching to Ledger & Co was the best decision I made all year. They spotted reliefs my old accountant missed and saved us over £4,000. I actually understand my numbers now." },
    { name: "Daniel Osei", role: "Director, Caversham Joinery Ltd", seed: "danielo", rating: 5,
      quote: "Payroll and CIS used to be a monthly headache. Now it just happens. The team replies the same day and never make me feel daft for asking questions." },
    { name: "Priya Nair", role: "Sole trader, Reading", seed: "priyan", rating: 5,
      quote: "Fixed monthly fee, no nasty surprises, and my Self Assessment was done weeks before the deadline. Honestly couldn't recommend them more highly." },
    { name: "Tom Bradshaw", role: "Landlord, Berkshire", seed: "tomb", rating: 4,
      quote: "Really clear advice on my property portfolio and the tax side of things. Friendly, local and genuinely on your side. The forecasts have helped me plan my next purchase." }
  ];

  function starRow(n) {
    let s = "";
    for (let i = 1; i <= 5; i++) {
      s += `<svg width="18" height="18" viewBox="0 0 24 24" fill="${i <= n ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 2l2.9 6.3 6.9.7-5.1 4.6 1.4 6.8L12 17.8 5.9 20.4l1.4-6.8L2.2 9l6.9-.7z" stroke-linejoin="round"/></svg>`;
    }
    return s;
  }

  const tg = $("#testiGrid");
  if (tg) {
    tg.innerHTML = testimonials.map(t => `
      <figure class="testi-card reveal">
        <div class="stars" role="img" aria-label="${t.rating} out of 5 stars">${starRow(t.rating)}</div>
        <blockquote>“${t.quote}”</blockquote>
        <figcaption class="testi-who">
          <img src="https://i.pravatar.cc/96?u=boz-demo-ledgerco-4" alt="" width="46" height="46" loading="lazy" />
          <div><strong>${t.name}</strong><span>${t.role}</span></div>
        </figcaption>
      </figure>`).join("");
  }

  /* ============================================================
     Scroll reveal (IntersectionObserver)
     ============================================================ */
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reveals = $$(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach(r => r.classList.add("in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(r => io.observe(r));
  }
})();
