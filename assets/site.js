(() => {
  "use strict";
  { let w = innerWidth; const setH = () => document.documentElement.style.setProperty("--hero-h", Math.max(560, innerHeight) + "px"); setH(); addEventListener("resize", () => { if (innerWidth !== w) { w = innerWidth; setH(); } }); }
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const D = window.APERTO || {};
  const q = new URLSearchParams(location.search);
  if (q.has("static")) document.documentElement.classList.add("static");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches || q.has("static");
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const money = (n) => "$" + Math.round(n).toLocaleString("en-US");
  const hash = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE = (v) => { const d = v.replace(/\D/g, ""); return /^[+(\d][\d\s().-]*$/.test(v) && d.length >= 7 && d.length <= 15; };

  /* ---------- шапка, меню ---------- */
  const hdr = $(".hdr");
  if (hdr && hdr.classList.contains("hdr--over")) {
    const f = () => hdr.classList.toggle("is-solid", scrollY > 24);
    f(); addEventListener("scroll", f, { passive: true });
  }
  const sheet = $("#sheet"), burger = $(".burger[aria-controls]");
  let lastFocus = null;
  const openSheet = () => { lastFocus = document.activeElement; sheet.hidden = false; burger.setAttribute("aria-expanded", "true"); document.body.style.overflow = "hidden"; const c = $("[data-close]", sheet); c && c.focus(); };
  const closeSheet = () => { sheet.hidden = true; burger.setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; lastFocus && lastFocus.focus(); };
  if (burger) {
    burger.addEventListener("click", openSheet);
    $$("[data-close]", sheet).forEach((b) => b.addEventListener("click", closeSheet));
    $$("a", sheet).forEach((a) => a.addEventListener("click", () => { sheet.hidden = true; document.body.style.overflow = ""; burger.setAttribute("aria-expanded", "false"); }));
    sheet.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeSheet();
      if (e.key === "Tab") { const f = $$("a,button", sheet).filter((x) => x.offsetParent); const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    });
    matchMedia("(min-width:1000px)").addEventListener("change", (m) => { if (m.matches && !sheet.hidden) closeSheet(); });
  }
  $$(".dd").forEach((dd) => {
    const b = $(".dd__b", dd);
    b.addEventListener("click", () => { const o = !dd.classList.contains("open"); $$(".dd.open").forEach((x) => { x.classList.remove("open"); $(".dd__b", x).setAttribute("aria-expanded", "false"); }); dd.classList.toggle("open", o); b.setAttribute("aria-expanded", String(o)); });
  });
  document.addEventListener("click", (e) => { if (!e.target.closest(".dd")) $$(".dd.open").forEach((x) => { x.classList.remove("open"); $(".dd__b", x).setAttribute("aria-expanded", "false"); }); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") $$(".dd.open").forEach((x) => { x.classList.remove("open"); const b = $(".dd__b", x); b.setAttribute("aria-expanded", "false"); b.focus(); }); });

  /* ---------- появление блоков ---------- */
  if (!reduce && "IntersectionObserver" in window) {
    const targets = $$(".frow,.strip__p,.q,.steps li,.defs>div,.plan,.rel__a,.ig__c,.team__m,.cc");
    targets.forEach((t) => t.classList.add("rv"));
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    targets.forEach((t) => io.observe(t));
    setTimeout(() => targets.forEach((t) => t.classList.add("in")), 4000);
  }

  /* ---------- виджет записи ---------- */
  const SVC = D.services || [], STAFF = D.staff || [];
  const CELLS = 16; // 9:00–17:00 по 30 минут
  const cellLabel = (c) => { const m = 540 + c * 30, h = Math.floor(m / 60), mm = m % 60; return (h > 12 ? h - 12 : h) + ":" + String(mm).padStart(2, "0") + (h >= 12 ? " PM" : " AM"); };
  const dayKey = (d) => d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const MN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const CLIENTS = ["Dana K.", "Priya S.", "Leo M.", "Sam T.", "Omar R.", "Hana B.", "Tess W.", "Ruth A.", "Kim L.", "Ava P.", "Noor H.", "Jules C."];
  const busyCache = {};
  const busyMap = (staffId, dk) => {
    const k = staffId + dk; if (busyCache[k]) return busyCache[k];
    const cells = Array(CELLS).fill(null), evs = [];
    for (let i = 0; i < CELLS; i++) {
      if (cells[i]) continue;
      const h = hash(k + ":" + i);
      if (h % 100 < 24) {
        const len = 1 + (h >>> 8) % 3; if (i + len > CELLS) continue;
        const svc = SVC.filter((s) => (STAFF.find((x) => x.id === staffId) || { can: [] }).can.includes(s.id));
        const s = svc[(h >>> 12) % (svc.length || 1)] || SVC[0];
        const ev = { start: i, len: Math.max(len, Math.ceil(s.min / 30)), svc: s.name, who: CLIENTS[(h >>> 16) % CLIENTS.length], k: "abcd"[(h >>> 20) % 4] };
        ev.len = Math.min(ev.len, CELLS - i);
        for (let j = 0; j < ev.len; j++) cells[i + j] = ev; evs.push(ev); i += ev.len;
      }
    }
    return (busyCache[k] = { cells, evs });
  };
  const booked = []; // {staffId, dk, start, len, svc, name, day}
  const isFree = (staffId, d, start, n) => {
    const dk = dayKey(d), m = busyMap(staffId, dk);
    if (start + n > CELLS) return false;
    const now = new Date(); const isToday = dayKey(now) === dk;
    for (let j = 0; j < n; j++) {
      if (m.cells[start + j]) return false;
      if (booked.some((b) => b.staffId === staffId && b.dk === dk && start + j >= b.start && start + j < b.start + b.len)) return false;
      if (isToday) { const mins = 540 + (start + j) * 30; if (mins < now.getHours() * 60 + now.getMinutes() + 60) return false; }
    }
    return true;
  };
  const openDays = () => { const out = [], d = new Date(); d.setHours(0, 0, 0, 0); for (let i = 0; out.length < 9 && i < 20; i++) { const x = new Date(d); x.setDate(d.getDate() + i); if (x.getDay() !== 0) out.push(x); } return out; };

  const root = $("#bw");
  if (root && SVC.length) {
    const S = { step: 0, svc: null, staff: null, day: null, slot: null, assigned: null, ref: null, tab: "client", form: { name: "", email: "", phone: "" } };
    const days = openDays();
    const svcStaff = (s) => STAFF.filter((p) => p.can.includes(s.id));
    const slotsFor = (day) => {
      const n = Math.ceil(S.svc.min / 30), list = S.staff === "any" ? svcStaff(S.svc) : STAFF.filter((p) => p.id === S.staff);
      const out = [];
      for (let c = 0; c < CELLS; c++) { const free = list.find((p) => isFree(p.id, day, c, n)); out.push({ c, free: free ? free.id : null }); }
      return out;
    };
    const dayHasSlots = (day) => slotsFor(day).some((s) => s.free);
    const steps = ["Service", "Specialist", "Time", "Details"];
    let errs = {};

    const stepsBar = () => `<ol class="bw__steps" aria-label="Progress">${steps.map((t, i) => `<li class="${i === S.step ? "on" : i < S.step ? "done" : ""}"${i === S.step ? ' aria-current="step"' : ""}>${t}</li>`).join("")}</ol>`;
    const fmtDay = (d) => WD[d.getDay()] + " " + d.getDate() + " " + MN[d.getMonth()];
    const sumLine = () => { const p = []; if (S.svc) p.push(`<b>${esc(S.svc.name)}</b>`); if (S.staff) p.push(S.staff === "any" ? "Any available" : esc(STAFF.find((x) => x.id === S.staff).name)); if (S.day && S.slot != null) p.push(fmtDay(S.day) + ", " + cellLabel(S.slot)); return p.join(" · "); };

    const render = (focus) => {
      const tabs = `<div class="bw__tabs" role="tablist" aria-label="View"><button class="bw__tab" role="tab" id="t-client" aria-selected="${S.tab === "client"}" aria-controls="p-client" data-tab="client" type="button">Client view</button><button class="bw__tab" role="tab" id="t-owner" aria-selected="${S.tab === "owner"}" aria-controls="p-owner" data-tab="owner" type="button">Owner view</button></div>`;
      let body = "";
      if (S.tab === "owner") body = `<div class="bw__panel bw__own" role="tabpanel" id="p-owner" aria-labelledby="t-owner">${ownerHTML()}</div>`;
      else body = `<div class="bw__panel" role="tabpanel" id="p-client" aria-labelledby="t-client">${clientHTML()}</div>`;
      root.innerHTML = tabs + body;
      if (focus) { const h = $(".bw__h", root); if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); } }
    };

    const clientHTML = () => {
      if (S.step === 4) {
        const st = STAFF.find((x) => x.id === S.assigned);
        return `<div class="bw__ok"><div class="tick">${CHECK}</div><h3 class="bw__h">You are booked</h3><p class="bw__s">${esc(S.svc.name)} with ${esc(st.name)}<br>${fmtDay(S.day)}, ${cellLabel(S.slot)} · ${money(S.svc.price)} to pay at the studio</p>
        <div class="sms"><small>Text message, tomorrow morning</small>Hi ${esc(S.form.name.split(" ")[0])}, a reminder: ${esc(S.svc.name)} with ${esc(st.name)} at ${cellLabel(S.slot)}. Reply C to confirm or R to reschedule.</div>
        <p class="bw__s" style="margin-top:12px">Reference ${esc(S.ref)}. Confirmation would go to ${esc(S.form.email)}.</p>
        <div class="bw__foot" style="justify-content:center;flex-wrap:wrap"><button class="btn btn--deep btn--sm" data-act="owner" type="button"><span>See it in the owner view</span></button><button class="btn btn--outline btn--sm" data-act="again" type="button"><span>Book another</span></button></div></div>`;
      }
      let h = stepsBar(), foot = "";
      if (S.step === 0) {
        h += `<h3 class="bw__h">What would you like to book?</h3><p class="bw__s">Choose a service.</p><div class="bw__list">${SVC.map((s) => `<button class="opt" type="button" data-svc="${s.id}" aria-pressed="${!!(S.svc && S.svc.id === s.id)}"><span><b>${esc(s.name)}</b><span>${s.min} min · ${esc(s.note)}</span></span><span class="opt__r">${money(s.price)}</span></button>`).join("")}</div>`;
      } else if (S.step === 1) {
        const list = svcStaff(S.svc);
        h += `<h3 class="bw__h">Who should it be with?</h3><p class="bw__s">${esc(S.svc.name)}, ${S.svc.min} min.</p><div class="bw__list">${list.length > 1 ? `<button class="opt" type="button" data-staff="any" aria-pressed="${S.staff === "any"}"><span class="av av--any">Any</span><span><b>Any available</b><span>First free specialist</span></span></button>` : ""}${list.map((p) => `<button class="opt" type="button" data-staff="${p.id}" aria-pressed="${S.staff === p.id}"><span class="av">${p.name.slice(0, 2).toUpperCase()}</span><span><b>${esc(p.name)}</b><span>${esc(p.role)}</span></span></button>`).join("")}</div>`;
      } else if (S.step === 2) {
        const day = S.day || days.find(dayHasSlots) || days[0]; S.day = day;
        const sl = slotsFor(day);
        h += `<h3 class="bw__h">Pick a day and a time</h3><p class="bw__s">${S.svc.min} min · ${S.staff === "any" ? "any available specialist" : "with " + esc(STAFF.find((x) => x.id === S.staff).name)}</p>
        <div class="bw__days" role="group" aria-label="Day">${days.map((d, i) => `<button class="day" type="button" data-day="${i}" aria-pressed="${dayKey(d) === dayKey(day)}" ${dayHasSlots(d) ? "" : "disabled"} aria-label="${fmtDay(d)}${dayHasSlots(d) ? "" : ", fully booked"}">${WD[d.getDay()]}<b>${d.getDate()}</b>${MN[d.getMonth()]}</button>`).join("")}</div>
        <div class="bw__slots" role="group" aria-label="Time">${sl.map((s) => `<button class="slot" type="button" data-slot="${s.c}" ${s.free ? "" : "disabled"} aria-pressed="${S.slot === s.c}">${cellLabel(s.c)}</button>`).join("")}</div>
        <div class="bw__legend"><span><i></i>Open</span><span><i class="x"></i>Booked</span></div>`;
      } else if (S.step === 3) {
        const f = S.form;
        h += `<h3 class="bw__h">Your details</h3><p class="bw__s">We will send the confirmation here.</p><div class="sumbox">${sumLine()}</div>
        <form class="bw__form" novalidate data-form>
          <label class="fld ${errs.name ? "bad" : ""}"><span>Name</span><input name="name" type="text" autocomplete="name" value="${esc(f.name)}" aria-invalid="${!!errs.name}">${errs.name ? `<small class="err">${errs.name}</small>` : ""}</label>
          <label class="fld ${errs.email ? "bad" : ""}"><span>Email</span><input name="email" type="email" autocomplete="email" value="${esc(f.email)}" aria-invalid="${!!errs.email}">${errs.email ? `<small class="err">${errs.email}</small>` : ""}</label>
          <label class="fld ${errs.phone ? "bad" : ""}"><span>Mobile for the reminder text (optional)</span><input name="phone" type="tel" autocomplete="tel" value="${esc(f.phone)}" aria-invalid="${!!errs.phone}">${errs.phone ? `<small class="err">${errs.phone}</small>` : ""}</label>
          <button class="btn btn--deep" type="submit"><span>Confirm booking</span></button></form>`;
      }
      const canNext = (S.step === 0 && S.svc) || (S.step === 1 && S.staff) || (S.step === 2 && S.slot != null);
      foot = `<div class="bw__foot">${S.step > 0 ? '<button class="btn btn--outline btn--sm" type="button" data-act="back"><span>Back</span></button>' : ""}<span class="bw__sum">${S.step > 0 ? sumLine() : ""}</span>${S.step < 3 && S.step > 0 ? `<button class="btn btn--deep btn--sm" type="button" data-act="next" ${canNext ? "" : "disabled"}><span>Continue</span></button>` : ""}</div>`;
      return h + foot;
    };

    const ownerHTML = () => {
      const last = booked[booked.length - 1], day = days.find((d) => dayKey(d) === S.ownDay) || (last && last.day) || S.day || days[0], dk = dayKey(day), H = 56, hrs = [9, 10, 11, 12, 13, 14, 15, 16];
      const mine = booked.filter((b) => b.dk === dk), me = last || null;
      const cols = STAFF.map((p) => {
        const m = busyMap(p.id, dk);
        const ev = m.evs.map((e) => `<div class="cal__ev cal__ev--${e.k}" style="top:${e.start * H / 2}px;height:${e.len * H / 2 - 3}px"><b>${esc(e.svc)}</b><span>${esc(e.who)}</span></div>`).join("");
        const mineHtml = mine.filter((b) => b.staffId === p.id).map((b) => `<div class="cal__ev cal__ev--me" style="top:${b.start * H / 2}px;height:${b.len * H / 2 - 3}px"><b>${esc(b.svc)}</b><span>${esc(b.name)}</span></div>`).join("");
        return `<div class="cal__col"><div class="cal__h">${esc(p.name)}</div><div class="cal__t" style="height:${hrs.length * H}px">${ev}${mineHtml}</div></div>`;
      }).join("");
      const lab = hrs.map((h) => `<span style="height:${H}px">${h > 12 ? h - 12 : h}${h >= 12 ? " pm" : " am"}</span>`).join("");
      const chips = `<div class="bw__days bw__days--own" role="group" aria-label="Diary day">${days.map((d) => `<button class="day" type="button" data-oday="${dayKey(d)}" aria-pressed="${dayKey(d) === dk}">${fmtDay(d)}${booked.some((b) => b.dk === dayKey(d)) ? "<i class=\"dot\" aria-label=\"has your booking\"></i>" : ""}</button>`).join("")}</div>`;
      return `<h3 class="bw__h">Diary for ${fmtDay(day)}</h3>${chips}${me ? `<p class="bw__s"><b>New online booking${mine.length > 1 ? "s" : ""}</b> from ${esc(me.name)}${mine.length > 1 ? " and others" : ""} ${mine.length > 1 ? "are" : "is"} in the diary, highlighted in lime. A confirmation went out with no phone call.</p>` : `<div class="bw__empty">Make a booking in the Client view and it will appear here on the right day, for the right person.</div>`}
      <div class="cal"><div class="cal__hours"><div class="cal__h"></div><div style="height:${hrs.length * H}px">${lab}</div></div>${cols}</div>`;
    };

    root.addEventListener("keydown", (e) => { if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && e.target.matches("[data-tab]")) { S.tab = S.tab === "client" ? "owner" : "client"; render(false); $(`[data-tab="${S.tab}"]`, root).focus({ preventScroll: true }); } });
    root.addEventListener("click", (e) => {
      const t = e.target.closest("button"); if (!t || !root.contains(t)) return;
      if (t.dataset.tab) { S.tab = t.dataset.tab; render(false); const nt = $(`[data-tab="${S.tab}"]`, root); nt && nt.focus({ preventScroll: true }); return; }
      if (t.dataset.svc) { S.svc = SVC.find((s) => s.id === t.dataset.svc); S.staff = null; S.slot = null; S.day = null; S.step = 1; render(true); return; }
      if (t.dataset.staff) { S.staff = t.dataset.staff; S.slot = null; S.day = null; S.step = 2; render(true); return; }
      if (t.dataset.day != null) { S.day = days[+t.dataset.day]; S.slot = null; render(false); const nd = $(`[data-day="${t.dataset.day}"]`, root); nd && nd.focus({ preventScroll: true }); return; }
      if (t.dataset.slot != null) { S.slot = +t.dataset.slot; const s = slotsFor(S.day).find((x) => x.c === S.slot); S.assigned = s && s.free; render(false); const ns = $(`[data-slot="${t.dataset.slot}"]`, root); ns && ns.focus({ preventScroll: true }); return; }
      if (t.dataset.oday) { S.ownDay = t.dataset.oday; render(false); const nb = $(`[data-oday="${t.dataset.oday}"]`, root); nb && nb.focus({ preventScroll: true }); return; }
      const a = t.dataset.act; if (!a) return;
      if (a === "back") { S.step = Math.max(0, S.step - 1); errs = {}; render(true); }
      else if (a === "next") { if (!t.disabled) { S.step++; errs = {}; render(true); } }
      else if (t.dataset.oday) { S.ownDay = t.dataset.oday; render(false); }
      else if (a === "owner") { S.tab = "owner"; render(true); }
      else if (a === "again") { Object.assign(S, { step: 0, svc: null, staff: null, day: null, slot: null, assigned: null }); errs = {}; render(true); }
    });
    root.addEventListener("submit", (e) => {
      const f = e.target.closest("[data-form]"); if (!f) return; e.preventDefault();
      const v = Object.fromEntries(new FormData(f)); S.form = { name: v.name.trim(), email: v.email.trim(), phone: v.phone.trim() };
      errs = {};
      if (S.form.name.length < 2) errs.name = "Enter your name.";
      if (!EMAIL.test(S.form.email)) errs.email = "Enter a valid email, like name@example.com.";
      if (S.form.phone && !PHONE(S.form.phone)) errs.phone = "Use 7 to 15 digits. Spaces, dashes, dots, + and brackets are fine.";
      if (Object.keys(errs).length) { render(false); const bad = $(".fld.bad input", root); bad && bad.focus(); return; }
      const n = Math.ceil(S.svc.min / 30);
      if (!isFree(S.assigned, S.day, S.slot, n)) { S.slot = null; S.step = 2; errs = {}; render(true); return; }
      booked.push({ staffId: S.assigned, dk: dayKey(S.day), start: S.slot, len: n, svc: S.svc.name, name: S.form.name, day: S.day });
      S.ref = "AP-" + String(hash(S.form.email + S.slot) % 90000 + 10000); S.step = 4; render(true);
    });
    render(false);
  }

  /* ---------- тарифы: переключатель, рамка за курсором, калькулятор ---------- */
  const setPeriod = (annual) => {
    $$(".bill button").forEach((x) => { const on = (x.dataset.bill === "annual") === annual; x.classList.toggle("on", on); x.setAttribute("aria-pressed", String(on)); });
    $$(".plan__v").forEach((v) => { v.textContent = "$" + (annual ? v.dataset.annual : v.dataset.month); });
    $$(".plan__u").forEach((u) => { u.textContent = annual ? "a month, billed yearly" : "a month"; });
    const r = $('[data-in="period"][value="' + (annual ? "annual" : "month") + '"]'); if (r && !r.checked) { r.checked = true; r.dispatchEvent(new Event("input", { bubbles: true })); }
  };
  $$(".bill button").forEach((b) => b.addEventListener("click", () => setPeriod(b.dataset.bill === "annual")));
  $$('[data-in="period"]').forEach((r) => r.addEventListener("change", () => { if (r.checked) setPeriod(r.value === "annual"); }));
  $$(".sp").forEach((el) => {
    el.addEventListener("pointermove", (e) => { if (e.pointerType === "touch") return; const r = el.getBoundingClientRect(); el.style.setProperty("--sx", e.clientX - r.left + "px"); el.style.setProperty("--sy", e.clientY - r.top + "px"); });
    el.addEventListener("pointerleave", () => { el.style.setProperty("--sx", "-999px"); el.style.setProperty("--sy", "-999px"); });
  });
  const calc = $("[data-calc]");
  if (calc && D.plans) {
    const inp = (n) => $(`[data-in="${n}"]`, calc), out = (n) => $(`[data-out="${n}"]`, calc), res = (n) => $(`[data-res="${n}"]`, calc);
    const run = () => {
      const staff = +inp("staff").value, bookings = +inp("bookings").value, dep = inp("deposits").checked, sms = inp("sms").checked, loc = inp("location").checked, annual = $('[data-in="period"]:checked', calc).value === "annual";
      out("staff").textContent = staff + (staff === 1 ? " person" : " people"); out("bookings").textContent = bookings.toLocaleString("en-US");
      ["staff", "bookings"].forEach((n) => { const i = inp(n); i.style.setProperty("--p", ((i.value - i.min) / (i.max - i.min)) * 100 + "%"); });
      const cost = (p) => { const so = p.id === "solo", cl = p.id === "clinic"; let t = p.month; if (dep && so) t += D.addons.deposits; if (sms && so) t += D.addons.sms; if (loc && !cl) t += D.addons.location; let ov = 0; if (sms) { const inc = cl ? 1500 : so ? 300 : 500; ov = Math.max(0, bookings * 2 - inc) * 0.04; t += ov; } return { t, ov }; };
      const fits = D.plans.filter((p) => staff <= p.staff && bookings <= p.bookings);
      const plan = fits.sort((a, b) => cost(a).t - cost(b).t)[0];
      const hoursNow = bookings * 6 / 60, costNow = hoursNow * 24, saved = bookings * 4 / 60;
      res("manual").textContent = money(costNow) + " a month"; res("manual-s").textContent = Math.round(hoursNow).toLocaleString("en-US") + " hours of staff time on phone and messages";
      res("saved").textContent = Math.round(saved).toLocaleString("en-US") + " hours a month"; res("saved-s").textContent = "Worth about " + money(saved * 24) + " at $24 an hour";
      const em = (n, t) => { const e = $(`[data-in="${n}"]`, calc).closest("label").querySelector("em"); e.textContent = t; };
      if (!plan) { res("plan-name").textContent = "Aperto Enterprise"; res("price").textContent = "Custom"; res("mini-n").textContent = "Aperto Enterprise"; res("mini-p").textContent = "Custom"; res("plan-s").textContent = "More than 25 staff or 3,000 bookings a month. We quote it on a call."; return; }
      const solo = plan.id === "solo", clinic = plan.id === "clinic";
      em("deposits", solo ? "+$" + D.addons.deposits : "Included"); em("sms", solo ? "+$" + D.addons.sms : clinic ? "Included, 1,500 texts" : "Included, 500 texts"); em("location", clinic ? "Included" : "+$" + D.addons.location);
      const c = cost(plan); let total = c.t, over = c.ov, lines = [];
      if (dep && solo) lines.push("deposits"); if (sms && solo) lines.push("SMS"); if (loc && !clinic) lines.push("second location");
      if (annual) total *= 0.8;
      res("plan-name").textContent = "Aperto " + plan.name; res("price").textContent = money(total) + " a month"; res("mini-n").textContent = "Aperto " + plan.name; res("mini-p").textContent = money(total) + "/mo";
      res("plan-s").textContent = `Includes ${plan.staff === 1 ? "1 person" : "up to " + plan.staff + " people"} and ${plan.bookings.toLocaleString("en-US")} bookings${lines.length ? ", plus " + lines.join(", ") : ""}${over ? ", texts over the bundle " + money(over) : ""}${annual ? ". Billed yearly, 20% off." : "."}`;
    };
    $$("[data-in]", calc).forEach((i) => i.addEventListener("input", run)); run();
  }

  /* ---------- запрос демо ---------- */
  const demo = $("[data-demo]");
  if (demo) {
    const form = $(".dform", demo), steps = $$("[data-step]", demo), prog = $$(".prog li", demo), ok = $("[data-ok]", demo);
    const back = $("[data-back]", demo), next = $("[data-next]", demo);
    const st = { step: 1, day: null, time: null };
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "your local time"; $("[data-tz]", demo).textContent = tz.replace("_", " ");
    const dd = []; { const d = new Date(); d.setDate(d.getDate() + 1); while (dd.length < 10) { if (d.getDay() % 6) dd.push(new Date(d)); d.setDate(d.getDate() + 1); } }
    const daysEl = $("[data-days]", demo), timesEl = $("[data-times]", demo);
    daysEl.innerHTML = dd.map((d, i) => `<button type="button" class="day" data-d="${i}" aria-pressed="false" aria-label="${WD[d.getDay()]} ${d.getDate()} ${MN[d.getMonth()]}">${WD[d.getDay()]}<b>${d.getDate()}</b>${MN[d.getMonth()]}</button>`).join("");
    const drawTimes = () => {
      if (st.day == null) { timesEl.innerHTML = '<p class="note">Choose a day to see the times.</p>'; return; }
      const d = dd[st.day]; let html = "";
      for (let c = 0; c < 16; c += 1) { if (hash("demo" + dayKey(d) + c) % 100 < 30) continue; html += `<button type="button" class="slot" data-t="${c}" aria-pressed="${st.time === c}">${cellLabel(c)}</button>`; }
      timesEl.innerHTML = html;
    };
    drawTimes();
    daysEl.addEventListener("click", (e) => { const b = e.target.closest("[data-d]"); if (!b) return; st.day = +b.dataset.d; st.time = null; $$("[data-d]", daysEl).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); drawTimes(); hideErr("slot"); });
    timesEl.addEventListener("click", (e) => { const b = e.target.closest("[data-t]"); if (!b) return; st.time = +b.dataset.t; $$("[data-t]", timesEl).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); hideErr("slot"); });
    const fld = (n) => form.elements[n];
    const showErr = (n, on) => { const e = $(`[data-err="${n}"]`, demo); if (e) e.hidden = !on; const f = fld(n); if (f && f.closest && f.closest(".fld")) { f.closest(".fld").classList.toggle("bad", on); f.setAttribute && f.setAttribute("aria-invalid", String(on)); } };
    const hideErr = (n) => showErr(n, false);
    const validate = (s) => {
      let bad = [];
      if (s === 1) { const t = form.elements.type.value; if (!t) bad.push("type"); showErr("type", !t); }
      if (s === 2) { const o = st.day == null || st.time == null; showErr("slot", o); if (o) bad.push("slot"); }
      if (s === 3) {
        const chk = { name: fld("name").value.trim().length >= 2, email: EMAIL.test(fld("email").value.trim()), biz: !fld("biz").value.trim() || fld("biz").value.trim().length >= 2, phone: !fld("phone").value.trim() || PHONE(fld("phone").value.trim()), consent: fld("consent").checked };
        for (const k in chk) { showErr(k, !chk[k]); if (!chk[k]) bad.push(k); }
      }
      return bad;
    };
    const show = (n, focus) => {
      st.step = n; steps.forEach((s) => (s.hidden = +s.dataset.step !== n));
      prog.forEach((p, i) => { p.classList.toggle("on", i + 1 === n); p.classList.toggle("done", i + 1 < n); });
      back.hidden = n === 1; next.querySelector("span").textContent = n === 3 ? "Book the demo" : "Continue";
      if (focus) { const h = $(`[data-step="${n}"] h2`, demo); h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); h.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" }); }
    };
    next.addEventListener("click", () => {
      const bad = validate(st.step);
      if (bad.length) { const f = bad[0] === "type" ? $('[name="type"]', form) : bad[0] === "slot" ? $(".day", daysEl) : fld(bad[0]); f && f.focus(); return; }
      if (st.step < 3) return show(st.step + 1, true);
      const d = dd[st.day]; $("[data-sum]", demo).innerHTML = [["Business", form.elements.type.value + (fld("team").value ? ", " + fld("team").value.toLowerCase() : "")], ["Time", WD[d.getDay()] + " " + d.getDate() + " " + MN[d.getMonth()] + ", " + cellLabel(st.time)], ["Time zone", tz.replace("_", " ")], ["Name", esc(fld("name").value.trim())], ["Email", esc(fld("email").value.trim())]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("");
      form.hidden = true; $(".prog", demo).hidden = true; ok.hidden = false; ok.focus(); ok.scrollIntoView({ block: "center" });
    });
    back.addEventListener("click", () => show(st.step - 1, true));
    $("[data-edit]", demo).addEventListener("click", () => { ok.hidden = true; form.hidden = false; $(".prog", demo).hidden = false; show(1, true); });
    form.addEventListener("input", (e) => { const n = e.target.name; if (n) hideErr(n); });
    form.addEventListener("submit", (e) => e.preventDefault());
    show(1, false);
  }

  /* ---------- контактная форма ---------- */
  const cf = $("[data-contact]");
  if (cf) {
    const setE = (n, on) => { const e = $(`[data-err="${n}"]`, cf); e.hidden = !on; const f = cf.elements[n]; f.closest(".fld").classList.toggle("bad", on); f.setAttribute("aria-invalid", String(on)); };
    cf.addEventListener("input", (e) => { if (e.target.name) setE(e.target.name, false); });
    cf.addEventListener("submit", (e) => {
      e.preventDefault();
      const c = { name: cf.elements.name.value.trim().length >= 2, email: EMAIL.test(cf.elements.email.value.trim()), msg: cf.elements.msg.value.trim().length >= 10 };
      let first = null; for (const k in c) { setE(k, !c[k]); if (!c[k] && !first) first = k; }
      if (first) { cf.elements[first].focus(); return; }
      $$(".fld,.btn[type=submit]", cf).forEach((x) => (x.hidden = true)); const s = $("[data-sent]", cf); s.hidden = false; s.focus();
    });
    $("[data-reset]", cf).addEventListener("click", () => { cf.reset(); $$(".fld,.btn[type=submit]", cf).forEach((x) => (x.hidden = false)); $("[data-sent]", cf).hidden = true; cf.elements.name.focus(); });
  }
})();
