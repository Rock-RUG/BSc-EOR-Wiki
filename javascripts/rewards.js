// A cloud-backed collection. Only the Worker decides what has been earned.
(function () {
  "use strict";
  if (window.MkRewards || window.__mkExamMode) return;
  const apiBase = String((window.MkHotTrack && window.MkHotTrack.apiBase) || window.MKDOCS_HOT_API_BASE || "https://hot.eor-wiki.workers.dev").replace(/\/+$/, "");
  const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  // QA-088: the shared en-GB formatter from account-core.js.
  const number = value => window.MkNumberFormat ? window.MkNumberFormat.decimal(Math.max(0, Number(value) || 0)) : Math.max(0, Number(value) || 0).toLocaleString("en-GB", { maximumFractionDigits: 1 });
  const key = () => String(window.MkLocalActivity?.getProfile?.()?.accountKey || "").replace(/^user:/i, "").trim().toLowerCase();
  const visitor = () => window.MkEC?.getVisitorId?.() || "";
  const enabled = () => !window.__mkExamMode && window.MkStartupPrefs?.isEnabled?.("account") !== false;
  const earned = item => item.earned === true || Number(item.earnedAt) > 0;
  const fraction = item => Math.min(1, Math.max(0, (Number(item.progress) || 0) / Math.max(1, Number(item.target) || 1)));
  // Course achievements belong to one course; every other personal milestone is
  // an account badge, including old "achievement" entries without a course.
  // This grouping never rewrites stable IDs, rarity or ownership.
  const isCourseAchievement = item => item.kind === "achievement" && !!item.course;
  const collectionKind = item => item.kind === "honor" ? "honor" : isCourseAchievement(item) ? "achievement" : "badge";
  const bitsLabel = item => Number(item.bits) > 0 ? `${number(item.bits)} EORbits` : "";
  const shareLabel = item => item.holderPct == null || !(Number(item.population) > 0) ? "" : `${number(item.holderPct)}% of ${isCourseAchievement(item) || item.courseName ? `${item.courseName || "course"} learners` : "collectors"}`;
  // Same wording as course-achievements.js CLEAN_NOTE.
  const CLEAN_NOTE = "Clean check: one concept check with every answer right (3 questions; the daily check has 8), where each question is new to you or last answered at least 14 days ago. Outside the daily check, the quiz gives you such questions first.";
  const SOLID_NOTE = "Solid: 75 or more on the course map, counted from your concept checks only. Self-ratings and questions answered again within 14 days do not count here, so the map may show Solid a little sooner.";
  const monthLabel = value => /^\d{4}-\d{2}$/.test(String(value)) ? new Date(value + "-01T00:00:00Z").toLocaleDateString("en", { month: "long", year: "numeric", timeZone: "UTC" }) : "Monthly honour";
  const siteRoot = () => { try { return new URL(JSON.parse(document.getElementById("__config").textContent).base || ".", location.href).href.replace(/\/?$/, "/"); } catch (_) { return "/"; } };
  const siteName = () => document.querySelector('meta[property="og:site_name"]')?.content || "";
  const day = at => new Date(Number(at)).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const boardNames = { users: "XP champion", quiz_correct: "Quiz champion", eor_rating: "Rating champion", collection_value: "Collection champion" };
  let current = null, sequence = 0, timer = 0, lastCheck = 0, inFlight = null, lastData = null, queuedCheck = false;
  // The owner's last confirmed state, shared with course-achievements.js. The
  // collection opens on it at once while the Worker re-checks the evidence.
  const SAVED_STATE = "mk_rewards_state_v1:";
  // Saved as tables, with the names of the fields once instead of in each of the
  // 600 items: half the length. The same two functions are in that file.
  const pack = data => {
    const tables = new Map();
    data.items.forEach((item, at) => {
      const id = Object.keys(item).join();
      if (!tables.has(id)) tables.set(id, { keys: Object.keys(item), rows: [] });
      tables.get(id).rows.push([at, ...Object.values(item)]);
    });
    return { ...data, items: [...tables.values()] };
  };
  const unpack = data => {
    if (!data?.items?.[0]?.rows) return data;
    const items = [];
    for (const { keys, rows } of data.items) for (const row of rows) items[row[0]] = Object.fromEntries(keys.map((key, i) => [key, row[i + 1]]));
    return { ...data, items };
  };
  function savedState(account) {
    try {
      const row = JSON.parse(localStorage.getItem(SAVED_STATE + account) || "null");
      if (row && Date.now() - Number(row.at) < 14 * 864e5) {
        const data = unpack(row.data);
        if (validState(data, account)) return data;
      }
    } catch (_) {}
    return null;
  }
  function saveState(account, data) {
    try { localStorage.setItem(SAVED_STATE + account, JSON.stringify({ at: Date.now(), data: pack(data) })); } catch (_) {}
  }
  const seen = new Map();
  // The drawings (medals.js) and the course icons are separate files. Course
  // pages include the first; anywhere else the collection asks for both and draws
  // again once they are there.
  const wanted = new Set();
  function need(file, ready) {
    if (ready || wanted.has(file)) return;
    wanted.add(file);
    // Asked again later if it could not load.
    window.MkStartupPrefs?.ensureScript?.(file).then(ok => { if (!ok) wanted.delete(file); });
  }
  const ensureMedals = () => need("medals.js", window.MkMedals);
  // The cabinet (relics.js) needs the lectures' signs before it can draw them.
  let relicsAsked = false;
  function ensureRelics() {
    if (relicsAsked) return; relicsAsked = true;
    window.MkStartupPrefs?.ensureScript?.("relics.js").then(ok => ok && window.MkRelics.load()).then(ok => { relicsAsked = false; if (ok) { relicsReady = true; redrawAll(); } });
  }
  let relicsReady = false;
  function ensureIcons() { ensureMedals(); need("course-achievement-icons.js", window.MkAchievementIcons); }
  // One medal. A locked one is its empty mould; a hidden achievement arrives
  // masked from the server and shows a question mark.
  const hiddenDescription = item => `A hidden ${item.courseName || "course"} achievement. How to unlock it stays a secret until you do.`;
  // Drawn before a file has arrived: drawn again, in place, once it is there.
  const unfinished = new Map();
  let marks = 0;
  function medal(item, extra = "", options) {
    if (!window.MkMedals) ensureMedals();
    const waits = !window.MkMedals || isCourseAchievement(item) && !window.MkAchievementIcons;
    if (waits) unfinished.set(String(marks += 1), [item, options]);
    return `<span class="rw-medal ${earned(item) ? "is-earned" : "is-locked"} ${extra}"${waits ? ` data-medal-wait="${marks}"` : ""} aria-hidden="true">${window.MkMedals ? window.MkMedals.draw(item, options) : ""}</span>`;
  }
  function honorItem(honor) {
    return { ...honor, id: `honor:${honor.metric}:${honor.month}`, kind: "honor", rarity: "legendary", title: boardNames[honor.metric] || "Monthly champion", description: monthLabel(honor.month), earned: true, earnedAt: honor.awardedAt || honor.earnedAt, icon: "trophy" };
  }
  function groupedHonors(honors) {
    const groups = new Map();
    for (const row of honors || []) {
      if (!row || !Object.hasOwn(boardNames, row.metric) || !/^\d{4}-(0[1-9]|1[0-2])$/.test(row.month || "")) continue;
      if (!groups.has(row.metric)) groups.set(row.metric, new Map());
      groups.get(row.metric).set(row.month, row);
    }
    return [...groups].map(([metric, months]) => {
      const rows = [...months.values()].sort((a, b) => b.month.localeCompare(a.month));
      return { ...honorItem(rows[0]), id: `honor:${metric}`, count: rows.length, months: rows.map(row => row.month), earnedAt: Math.max(...rows.map(row => Number(row.awardedAt || row.earnedAt) || 0)), description: `${rows.length} monthly ${rows.length === 1 ? "honour" : "honours"}` };
    });
  }
  const collectionItems = data => data.items.concat(groupedHonors(data.honors));
  function featuredId(id, data) {
    if (typeof id !== "string") return null;
    const legacy = /^honor:([^:]+):(\d{4}-(?:0[1-9]|1[0-2]))$/.exec(id);
    if (legacy) {
      if (!data.honors.some(row => row?.metric === legacy[1] && row.month === legacy[2])) return null;
      id = `honor:${legacy[1]}`;
    }
    return collectionItems(data).some(item => item.id === id && earned(item)) ? id : null;
  }
  function featuredIds(ids, data) {
    return [...new Set((ids || []).map(id => featuredId(id, data)).filter(Boolean))];
  }
  // Tiered account badges: in one series (a badge metric with several tiers,
  // such as Momentum from 100 to 15,000 XP) the highest collected tier covers
  // the lower ones wherever rewards are listed. Covered tiers stay earned and
  // paid; the top card's details list them. Display only: IDs, ownership,
  // EORbits and the saved showcase are untouched.
  // A course's medal is a series too: Bronze, Silver, Gold, then Complete.
  const courseMedal = item => item && item.kind === "badge" && item.course && /^course_(medal|set)_/.test(item.id || "");
  const seriesKey = item => courseMedal(item) ? `course_medal:${item.course}` : item && item.kind === "badge" && !item.course && typeof item.metric === "string" ? item.metric : "";
  const rank = item => /^course_set_/.test(item.id || "") ? Infinity : Number(item.target) || 0;
  const byTier = (a, b) => (rank(a) === rank(b) ? 0 : rank(a) - rank(b)) || (Number(a.order) || 0) - (Number(b.order) || 0);
  function tiersOf(item, items) {
    const series = seriesKey(item);
    const tiers = series ? items.filter(value => seriesKey(value) === series).sort(byTier) : [];
    return tiers.length > 1 ? tiers : null;
  }
  // "all": the top collected tier, else the first; "earned": the top collected
  // tier only; "locked": the next tier still to discover.
  function coverTiers(items, mode = "all") {
    const done = new Set(), out = [];
    for (const item of items) {
      const tiers = tiersOf(item, items);
      if (!tiers) { out.push(item); continue; }
      if (done.has(seriesKey(item))) continue;
      done.add(seriesKey(item));
      const top = tiers.filter(earned).at(-1);
      const pick = mode === "locked" ? tiers.find(tier => !earned(tier)) : top || (mode === "earned" ? null : tiers[0]);
      if (pick) out.push({ ...pick, tiers, tierIndex: tiers.indexOf(pick) });
    }
    return out;
  }
  // A featured lower tier is shown as the tier that now covers it.
  function coveringIds(ids, items) {
    return [...new Set(ids.map(id => {
      const tiers = tiersOf(items.find(item => item.id === id), items);
      return tiers?.filter(earned).at(-1)?.id || id;
    }))];
  }
  // Several tiers of one series unlocked together arrive as one pop-up for the
  // top tier, carrying the EORbits of all of them.
  function coverFresh(items) {
    return items.filter(item => {
      const series = seriesKey(item);
      return !series || !items.some(other => other !== item && seriesKey(other) === series && byTier(other, item) > 0);
    }).map(item => {
      const series = seriesKey(item), group = series ? items.filter(other => seriesKey(other) === series) : [];
      return group.length > 1 ? { ...item, bits: group.reduce((sum, other) => sum + (Number(other.bits) || 0), 0) } : item;
    });
  }
  function tierLine(item) {
    if (!item.tiers) return "";
    const next = item.tiers.slice(item.tierIndex + 1).find(tier => !earned(tier));
    const where = `Tier ${item.tierIndex + 1} of ${item.tiers.length}`;
    if (!earned(item)) return where;
    return next ? `${where} · next ${rank(next) === Infinity ? "Complete" : `at ${number(next.target)}`}` : `${where} · series complete`;
  }
  async function request(path, body, signal) {
    const controller = new AbortController();
    const abort = () => controller.abort();
    if (signal?.aborted) controller.abort();
    signal?.addEventListener("abort", abort, { once: true });
    const timeout = setTimeout(abort, 25000);
    try {
      let response, data = null;
      // A dropped connection or our own timeout is worth another try; closing
      // the window (the caller's signal) is not.
      try { response = await fetch(apiBase + path, { method: body ? "POST" : "GET", cache: "no-store", signal: controller.signal, ...(body ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {}) }); }
      catch (error) { throw Object.assign(error instanceof Error ? error : new Error("Network error"), { retryable: !signal?.aborted }); }
      try { data = await response.json(); } catch (_) {}
      if (!response.ok || !data || data.ok === false) throw Object.assign(new Error(data?.error || `Collection service answered ${response.status}.`), { status: response.status, retryable: !data || response.status >= 500 || response.status === 429 });
      return data;
    } finally { clearTimeout(timeout); signal?.removeEventListener("abort", abort); }
  }
  function normalise(data) {
    const items = Array.isArray(data.items) ? data.items.map(item => item && item.rule === "hidden" && isCourseAchievement(item) ? { ...item, description: hiddenDescription(item) } : item) : [];
    return { ...data, items, honors: Array.isArray(data.honors) ? data.honors.filter(honor => honor && Object.hasOwn(boardNames, honor.metric)) : [], featured: Array.isArray(data.featured) ? data.featured : [], newlyEarned: Array.isArray(data.newlyEarned) ? data.newlyEarned : [] };
  }
  function validItems(items) {
    return Array.isArray(items) && items.every(item => item && typeof item.id === "string" && typeof item.title === "string" && Number.isFinite(Number(item.target)) && Number(item.target) > 0);
  }
  function validState(data, account) {
    return String(data?.accountKey || "").toLowerCase() === account && validItems(data.items) && Array.isArray(data.honors) && Array.isArray(data.featured) && Array.isArray(data.newlyEarned);
  }
  function rememberUnlocks(data, account, celebrate) {
    let known = seen.get(account);
    if (!known) seen.set(account, known = new Set());
    try { for (const id of JSON.parse(localStorage.getItem("mk_rewards_seen_v1:" + account) || "[]")) known.add(id); } catch (_) {}
    // A scheduled reconciliation or another device may have awarded these.
    // Celebrate the first discovery here, not only this request's INSERTs.
    const collected = data.items.filter(earned).concat(data.honors.map(honorItem));
    const fresh = collected.filter(item => !known.has(item.id));
    collected.forEach(item => known.add(item.id));
    try { localStorage.setItem("mk_rewards_seen_v1:" + account, JSON.stringify([...known].slice(-900))); } catch (_) {}
    if (!celebrate) return;
    if (!fresh.length) {
      // A pop-up that a reload cut off is still to come.
      if ((quizHost?.isConnected || noticeMode() === "popup") && news(account).length) deliver(account, data);
      return;
    }
    if (fresh.some(isCourseAchievement)) ensureIcons(); else ensureMedals();
    // Souvenirs are collected without a word; the rest waits for its moment.
    keepNews(account, news(account).concat(fresh.filter(item => !item.souvenir).map(item => item.id)));
    deliver(account, data, Number(data.credited) || 0);
  }
  // Where a new medal is announced: on the result of the next concept check
  // (default), also as a pop-up, or only when the collection is opened. What
  // has not been shown yet is remembered on this device.
  const NOTICE = "mk_medal_notice_v1", NEWS = "mk_medals_new_v1:";
  const NOTICES = [["quiz", "Show on quiz results", "After the last question of a concept check, never while you read."], ["popup", "Also as a pop-up", "A small card in the corner, on any page."], ["quiet", "Collect quietly", "Nothing is announced. New medals wait here."]];
  function noticeMode() {
    try { const value = localStorage.getItem(NOTICE); return NOTICES.some(row => row[0] === value) ? value : "quiz"; } catch (_) { return "quiz"; }
  }
  function news(account) {
    try { const list = JSON.parse(localStorage.getItem(NEWS + account) || "[]"); return Array.isArray(list) ? list.filter(id => typeof id === "string") : []; } catch (_) { return []; }
  }
  function keepNews(account, ids) {
    try { if (ids.length) localStorage.setItem(NEWS + account, JSON.stringify([...new Set(ids)].slice(-200))); else localStorage.removeItem(NEWS + account); } catch (_) {}
  }
  let quizHost = null;
  function deliver(account, data, credited = 0) {
    const mode = noticeMode(), inWindow = current && current.account === account, onQuiz = mode !== "quiet" && quizHost?.isConnected;
    if (!inWindow && !onQuiz) {
      if (mode !== "popup") return;
      if (document.hidden) return document.addEventListener("visibilitychange", resumePopup, { once: true });
      const dialog = document.querySelector("dialog[open]");
      if (dialog) return dialog.addEventListener("close", resumePopup, { once: true });
    }
    const ids = new Set(news(account));
    if (!ids.size) return;
    const told = data.items.filter(item => earned(item) && ids.has(item.id)).concat(data.honors.map(honorItem).filter(item => ids.has(item.id)));
    const items = coverFresh(told);
    // Another tab may know of a medal that this older answer does not have.
    told.forEach(item => ids.delete(item.id));
    keepNews(account, [...ids]);
    if (!items.length) return;
    // The most demanding one leads.
    items.sort((a, b) => weight(b) - weight(a));
    if (inWindow) windowNotice(items, credited);
    else if (onQuiz) quizNotice(quizHost, items, account, credited);
    else toastUnlocks(items, account, credited);
  }
  function resumePopup() {
    const account = key();
    if (enabled() && account && noticeMode() === "popup" && String(lastData?.accountKey || "").toLowerCase() === account) deliver(account, lastData, Number(lastData.credited) || 0);
  }
  const weight = item => (courseMedal(item) ? 10 : item.kind === "honor" ? 8 : 0) + (window.MkMedals?.level(item) || 0);
  function unlockNote(items, credited, fallback) {
    if (credited > 0 && !items.some(isCourseAchievement)) return `+${number(credited)} EORbits added to your balance.`;
    const share = items.length === 1 ? shareLabel(items[0]) : "";
    return share ? `Held by ${share}.` : fallback;
  }
  function windowNotice(items, credited) {
    current.dialog.querySelector(".rw-unlocks")?.remove();
    const banner = document.createElement("div");
    banner.className = "rw-unlocks";
    banner.setAttribute("role", "status");
    banner.innerHTML = `${medal({ ...items[0], earned: true })}<div><span class="rw-eyebrow">${items.length > 1 ? `${items.length} new medals` : "New medal"}</span><strong>${esc(items[0].title)}${items.length > 1 ? ` + ${items.length - 1} more` : ""}</strong><span>${esc(unlockNote(items, credited, "Yours to keep."))}</span></div>`;
    current.dialog.querySelector(".rw-status-row").after(banner);
  }
  // On the result card of a concept check (ai-mcq-quiz.js announces the card).
  function quizNotice(host, items, account, credited) {
    host.querySelector(".rw-quiz-notice")?.remove();
    const item = { ...items[0], earned: true }, node = document.createElement("div");
    node.className = "rw-quiz-notice";
    node.setAttribute("role", "status");
    const sub = [item.courseName && !item.title.startsWith(item.courseName) ? item.courseName : "", unlockNote(items.slice(0, 1), items.length === 1 ? credited : 0, "Yours to keep.")].filter(Boolean).join(" · ");
    node.innerHTML = `${medal(item)}<div><strong>${esc(item.title)}</strong><span>${esc(sub)}</span>${items.length > 1 ? `<span>${esc(items.length === 2 ? `Also new: ${items[1].title}` : `And ${items.length - 1} more new medals`)}</span>` : ""}</div><div class="rw-quiz-actions"><button type="button" class="rw-button" data-view>${items.length > 1 ? "See the collection" : "See the medal"}</button><button type="button" class="rw-button" data-share>${SHARE_ICON}Share</button></div>`;
    host.appendChild(node);
    node.querySelector("[data-view]").onclick = () => openFor(items.length > 1 ? null : items[0], account);
    node.querySelector("[data-share]").onclick = () => shareMoment(item);
  }
  window.addEventListener("mk-quiz-result-shown", event => {
    quizHost = event.detail?.host || null;
    const account = key();
    if (quizHost && account && lastData && String(lastData.accountKey || "").toLowerCase() === account && news(account).length) deliver(account, lastData);
  });
  // Steam-style unlock pop-ups in the bottom right corner: one small card per
  // unlock (three at most, then a "+N more" card), each fading after a while.
  const TOAST_MAX = 3, TOAST_MS = 8000;
  const shareMoment = (item, origin) => {
    const owner = key(), generation = sequence;
    return window.MkStartupPrefs?.ensureScript?.("moment-share.js").then(ok => {
      if (!ok || !enabled() || key() !== owner || sequence !== generation) return;
      if (origin && (!origin.isConnected || !origin.open)) return;
      MkMomentShare.open(MkMomentShare.fromReward(item, window.MkMedals?.glyphs));
    });
  };
  const SHARE_ICON = '<svg class="mk-glyph" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M14.54 21.69a.5.5 0 0 0 .94-.03l6.5-19a.5.5 0 0 0-.64-.64l-19 6.5a.5.5 0 0 0-.02.94l7.93 3.18a2 2 0 0 1 1.11 1.11z"/><path d="m21.85 2.15-10.94 10.94"/></svg>';
  function toastHost() {
    let host = document.querySelector(".rw-toasts");
    if (!host) {
      host = document.createElement("div");
      host.className = "rw-toasts";
      host.setAttribute("role", "status");
      host.setAttribute("aria-live", "polite");
      document.body.appendChild(host);
    }
    return host;
  }
  function toastUnlocks(items, account, credited) {
    const host = toastHost();
    const shown = items.slice(0, TOAST_MAX), extra = items.length - shown.length;
    // Lower tiers may have been paid before: name an amount only when it is what was credited.
    const exact = items.length === 1 || Math.abs(items.reduce((sum, item) => sum + (Number(item.bits) || 0), 0) - credited) < 0.005;
    const bits = item => credited > 0 && exact && (items.length === 1 || Number(item.bits) > 0) && !isCourseAchievement(item) ? `+${number(items.length === 1 ? credited : item.bits)} EORbits` : "";
    const eyebrow = item => item.kind === "honor" ? "Monthly honour" : isCourseAchievement(item) ? "Achievement unlocked" : "Badge earned";
    shown.forEach((item, index) => {
      const sub = [item.courseName || "", bits(item)].filter(Boolean).join(" · ") || unlockNote([item], items.length === 1 ? credited : 0, "Yours to keep.");
      addToast(host, `<button type="button" class="rw-toast-main" data-view>${medal({ ...item, earned: true })}<span class="rw-toast-text"><span class="rw-eyebrow">${esc(eyebrow(item))}</span><strong>${esc(item.title)}</strong><span>${esc(sub)}</span></span></button>`,
        item.gold ? "is-gold" : "", index, () => openFor(item, account), () => shareMoment(item));
    });
    if (extra > 0) addToast(host, `<button type="button" class="rw-toast-main rw-toast-more" data-view><span class="rw-toast-text"><span class="rw-eyebrow">And more</span><strong>+${extra} more unlocked</strong><span>${esc(unlockNote(items, credited, "Open your collection to see them all."))}</span></span></button>`,
      "", shown.length, () => openFor(null, account));
  }
  function openFor(item, account) {
    if (key() !== account) return;
    if (!item) { open(); return; }
    const kind = collectionKind(item);
    open(item.course ? { kind: "achievement", course: item.course, category: item.courseName || "", focus: item.id, scrollTo: "catalog" } : { kind, focus: kind === "honor" ? `honor:${item.metric}` : item.id || "" });
  }
  function addToast(host, inner, extra, index, view, share) {
    const toast = document.createElement("aside");
    toast.className = `rw-toast ${extra}`.trim();
    toast.innerHTML = `${inner}${share ? `<button type="button" class="rw-icon-button" data-share aria-label="Share this moment">${SHARE_ICON}</button>` : ""}<button type="button" class="rw-icon-button" data-dismiss aria-label="Dismiss unlock notification"><svg class="mk-glyph" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>`;
    // A short stagger, so several unlocks arrive one after another.
    if (index && toast.style) toast.style.animationDelay = `${index * 260}ms`;
    host.appendChild(toast);
    let expiry = 0;
    const dismiss = () => {
      clearTimeout(expiry);
      if (!toast.parentNode) return;
      toast.classList?.add("is-leaving");
      setTimeout(() => toast.remove(), 220);
    };
    const resume = () => { clearTimeout(expiry); expiry = setTimeout(() => {
      if (toast.contains(document.activeElement) || toast.matches(":hover")) { resume(); return; }
      dismiss();
    }, TOAST_MS + index * 260); };
    const pause = () => clearTimeout(expiry);
    toast.addEventListener("focusin", pause);
    toast.addEventListener("pointerenter", pause);
    toast.addEventListener("focusout", resume);
    toast.addEventListener("pointerleave", resume);
    resume();
    toast.querySelector("[data-dismiss]").onclick = dismiss;
    if (share) toast.querySelector("[data-share]").onclick = () => { dismiss(); share(); };
    toast.querySelector("[data-view]").onclick = () => { clearToasts(); view(); };
  }
  function clearToasts() {
    document.querySelector(".rw-toasts")?.remove();
  }
  function close() {
    if (!current) return;
    const ui = current;
    current = null;
    sequence += 1;
    ui.controller.abort();
    ui.arenaDispose?.();
    if (ui.arenaReady) window.removeEventListener("mk-arena-ready", ui.arenaReady);
    ui.detail?.close(); ui.detail?.remove();
    if (ui.embedded) { ui.dialog.remove(); return; }
    ui.dialog.close(); ui.dialog.remove();
    document.documentElement?.classList?.remove("rw-dialog-open");
    if (ui.opener?.isConnected) ui.opener.focus({ preventScroll: true });
  }
  function live(ui) { return enabled() && current === ui && ui.dialog.isConnected && key() === ui.account; }
  function status(ui, message, error = false) {
    const node = ui.dialog.querySelector(".rw-status");
    node.textContent = message;
    node.classList.toggle("is-error", error);
  }
  // ---- The window: one room per question. What do I have, what is close,
  // how far is each course, how do I study, what did I win, what did I keep. ----
  const SERIES_NAMES = { xp: "Total XP", active_days: "Active days", study_weeks: "Rhythm", quiz_sessions: "Concept checks", quiz_concepts: "Practice", quiz_correct: "Accuracy", solid_concepts: "Solid ground", long_memory: "Long memory", second_wind: "Second wind", rating_peak: "Rating", recall_days: "Recall", achievement_courses: "Bridges", course_complete: "Course complete", gold_achievements: "Rare find", perfect_daily: "Perfect daily", concepts: "Concepts opened", courses: "Courses visited", mastered: "Fully mastered", saved: "Saved pages", rated_concepts: "Self-ratings", map_concepts: "Fog lifted", map_area: "Map uncovered", map_courses: "Lands reached", map_chests: "Treasure chests", map_relics: "Relics" };
  // Everything about relics has a room of its own, with their cabinet.
  const isRelic = item => item.metric === "map_relics" || item.category === "Relics";
  const SERIES_ORDER = ["quiz_concepts", "quiz_correct", "solid_concepts", "long_memory", "second_wind", "rating_peak", "study_weeks", "recall_days", "achievement_courses"];
  const GROUPS = [["topics", "Topics"], ["habits", "Study habits"], ["community", "Community"]];
  const DAY_RULES = ["clean_set_day", "ordered_day"];
  const seriesName = item => SERIES_NAMES[item.metric] || item.title;
  const courseItems = (data, token) => data.items.filter(item => isCourseAchievement(item) && item.course === token).sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
  function courseList(data) {
    if (Array.isArray(data.courses) && data.courses.length) return data.courses.filter(course => course && course.token);
    return [...new Map(data.items.filter(isCourseAchievement).map(item => [item.course, { token: item.course, name: item.courseName || item.course }])).values()];
  }
  // The board opens on the course with the most achievements so far.
  const startCourse = (data, courses) => courses.map(course => [course, courseItems(data, course.token).filter(earned).length]).sort((a, b) => b[1] - a[1])[0]?.[0];
  // 0 none, 1 bronze, 2 silver, 3 gold, 4 complete.
  const courseStepOf = (data, token) => data.items.filter(item => courseMedal(item) && item.course === token && earned(item)).reduce((best, item) => Math.max(best, window.MkMedals?.courseStep(item) || 0), 0);
  function conceptTitle(path) {
    const slug = String(path).split("/").pop().replace(/\.html?$/, ""), text = slug.replace(/-/g, " ");
    return window.MkAchievementConceptTitles?.[slug] || text.charAt(0).toUpperCase() + text.slice(1);
  }
  const conceptLink = path => siteRoot() + String(path).split("/").map(encodeURIComponent).join("/");
  const nextConcept = item => (item.concepts || []).find((_, index) => !(item.conceptsDone || []).includes(index)) || "";
  // Only the part of a section that changed is drawn again.
  function fill(ui, selector, html) {
    if (ui.markup[selector] === html) return;
    const node = ui.dialog.querySelector(selector);
    if (node) { node.innerHTML = html; ui.markup[selector] = html; }
  }
  function show(ui, selector, visible) { const node = ui.dialog.querySelector(selector); if (node && node.hidden === visible) node.hidden = !visible; }
  const bar = share => `<span class="rw-progress-track" aria-hidden="true"><i style="width:${Math.round(share * 100)}%"></i></span>`;
  // A medal on a shelf: the drawing, its name and one line about where it stands.
  function shelfItem(item, name, note, options) {
    const isEarned = earned(item);
    return `<button type="button" class="rw-item ${isEarned ? "is-earned" : "is-locked"}" data-reward-id="${esc(item.id)}">${medal(item, "", options)}<strong>${esc(name)}</strong><span>${esc(note)}</span>${!isEarned && fraction(item) > 0 ? bar(fraction(item)) : ""}</button>`;
  }
  function seriesNote(item) {
    if (item.tiers && earned(item)) return tierLine(item);
    if (earned(item)) return "Collected";
    return Number(item.target) > 1 ? `${number(item.progress)} of ${number(item.target)}` : "Not yet";
  }
  // The three closest unearned medals that studying moves: at most one course
  // medal and one learning series, so a single habit does not fill the row.
  function withinReach(data) {
    const open = data.items.filter(item => !earned(item) && !item.souvenir && !isRelic(item) && item.rule !== "hidden" && !(item.kind === "badge" && item.course && !courseMedal(item)) && fraction(item) > 0 && fraction(item) < 1)
      .filter(item => !courseMedal(item) || rank(item) === Infinity || item.target <= courseItems(data, item.course).length)
      .sort((a, b) => fraction(b) - fraction(a) || (Number(a.target) - Number(a.progress)) - (Number(b.target) - Number(b.progress)) || String(a.id).localeCompare(String(b.id)));
    const picked = [], kinds = {}, series = new Set(), titles = new Set();
    for (const item of open) {
      const kind = courseMedal(item) ? "medal" : isCourseAchievement(item) ? "achievement" : "series";
      if (picked.length === 3) break;
      if (titles.has(item.title) || seriesKey(item) && series.has(seriesKey(item)) || (kinds[kind] || 0) >= (kind === "achievement" ? 2 : 1)) continue;
      titles.add(item.title); series.add(seriesKey(item)); kinds[kind] = (kinds[kind] || 0) + 1; picked.push(item);
    }
    return picked;
  }
  function reachCard(item) {
    const next = nextConcept(item), days = DAY_RULES.includes(item.rule);
    if (days && Array.isArray(item.conceptsDone)) item = { ...item, progress: item.conceptsDone.length };
    const where = `${days && !item.conceptsDone ? "Best day so far: " : ""}${Number(item.target) === 1 ? `${Math.round(fraction(item) * 100)}%` : `${number(item.progress)} of ${number(item.target)}`}${days && item.conceptsDone ? " today" : ""}`;
    return `<li class="rw-reach">${medal(item, "", { locked: false, preview: true })}<div><strong>${esc(item.title)}</strong><span>${esc(item.description)}</span><span class="rw-reach-bar">${bar(fraction(item))}<b>${esc(where)}</b></span></div>${next ? `<a class="rw-button" href="${esc(conceptLink(next))}">Go to ${esc(conceptTitle(next))}</a>` : `<button type="button" class="rw-button" data-reward-id="${esc(item.id)}">What’s left</button>`}</li>`;
  }
  function courseBoard(ui, course) {
    const data = ui.data, items = courseItems(data, course.token), held = items.filter(earned).length, step = courseStepOf(data, course.token), pins = featuredIds(data.featured, data);
    const steps = data.items.filter(item => courseMedal(item) && item.course === course.token).sort(byTier);
    const study = items.filter(item => item.group !== "community"), left = study.filter(item => !earned(item)).length;
    const names = ["Bronze", "Silver", "Gold", "Complete"];
    return `<div class="rw-board-head"><h3>${esc(course.name)}</h3><span>${ui.account ? `${held} of ${items.length} achievements` : `${items.length} achievements`}</span></div>
${steps.length ? `<ol class="rw-steps">${steps.map((item, index) => `<li class="${earned(item) || index < step ? "is-on" : ""}"><button type="button" data-reward-id="${esc(item.id)}"><strong>${names[index] || ""}</strong><span>${rank(item) === Infinity ? (ui.account && step < 4 && left <= 12 ? `${left} left` : "Topics and Study habits") : `${number(item.target)} achievements`}</span></button></li>`).join("")}</ol>` : ""}
${GROUPS.map(([group, heading]) => [heading, items.filter(item => (item.group || "topics") === group)]).filter(([, rows]) => rows.length).map(([heading, rows]) => `<h4>${heading}${ui.account ? ` <span>${rows.filter(earned).length} of ${rows.length}</span>` : ""}</h4><div class="rw-pins">${rows.map(item => pinTile(item, pins)).join("")}</div>`).join("")}`;
  }
  function pinTile(item, pins = []) {
    const isEarned = earned(item), state = isEarned ? "earned" : item.rule === "hidden" ? "hidden" : `${number(item.progress)} of ${number(item.target)}`;
    return `<button type="button" class="rw-item rw-pin ${isEarned ? "is-earned" : "is-locked"}" data-reward-id="${esc(item.id)}" aria-label="${esc(item.title)}, ${state}${pins.includes(item.id) ? ", on show" : ""}">${medal(item)}<strong>${esc(item.rule === "hidden" ? "Hidden" : item.title)}</strong>${!isEarned && fraction(item) > 0 ? bar(fraction(item)) : ""}</button>`;
  }
  function honourShelf(data) {
    const groups = groupedHonors(data.honors);
    return groups.length ? `<div class="rw-shelf">${groups.map(item => shelfItem(item, item.title, item.count > 1 ? `${item.count} months` : monthLabel(item.months[0]))).join("")}</div>`
      : `<p class="rw-quiet">No monthly honour yet. The leaders of each completed month are named after at least 6 hours, once synced results have been checked; tied leaders share the honour.</p>`;
  }
  function metals(items) {
    const counts = [0, 0, 0, 0, 0];
    for (const item of items) counts[(window.MkMedals?.level(item) || 1) - 1] += item.count || 1;
    return ["Bronze", "Silver", "Gold", "Emerald", "Star"].map((name, index) => counts[index] ? `<div data-metal="${index + 1}"><i aria-hidden="true"></i><strong>${number(counts[index])}</strong><span>${name}</span></div>` : "").join("");
  }
  function render(ui) {
    if (!live(ui)) return;
    const data = ui.data, own = !!ui.account, ready = ui.loaded;
    const collected = coverTiers(data.items.filter(earned), "earned").concat(groupedHonors(data.honors));
    // The showcase: the owner's three, first to last.
    const pins = coveringIds(featuredIds(data.featured, data), data.items);
    const featured = pins.map(id => collectionItems(data).find(item => item.id === id && earned(item))).filter(Boolean).slice(0, 3);
    const named = data.items.some(item => courseMedal(item) && earned(item));
    const owner = String(window.MkLocalActivity?.getProfile?.()?.name || "").trim();
    fill(ui, ".rw-show-text", `<h2>${own && owner ? `${esc(owner)}’s collection` : "Your collection"}</h2><p>${!own ? "Medals for what you learn, at your own pace. Create an account to start yours." : `${featured.length === 3 ? "Three medals on show on your profile." : `${featured.length ? `${featured.length} of 3 medals on show on your profile.` : "Up to three medals can stand here and on your profile."} Open a medal you hold and choose Put on show.`} ${named ? "The first one" : "With your first course medal, the first one"} also stands beside your name.`}</p>${ready && own ? `<div class="rw-metals" aria-label="Collected medals by metal">${metals(collected)}</div>` : ""}`);
    fill(ui, ".rw-showcase-items", Array.from({ length: 3 }, (_, index) => featured[index] ? `<button type="button" class="rw-showcase-slot is-filled" data-reward-id="${esc(featured[index].id)}">${medal(featured[index], "", { ribbon: true })}<strong>${esc(featured[index].title)}</strong></button>` : `<div class="rw-showcase-slot"><span class="rw-empty-medal" aria-hidden="true"></span><span>Empty place</span></div>`).join(""));
    const fold = window.MkFold || (s => s.trim().toLowerCase()), query = fold(ui.query);
    // A failed load has its own line beside Refresh.
    show(ui, ".rw-empty", !ready && !ui.loadError);
    show(ui, ".rw-find", ready);
    show(ui, ".rw-results", ready && !!query);
    for (const selector of [".rw-near", ".rw-courses", ".rw-series", ".rw-honours", ".rw-relics", ".rw-souvenirs"]) show(ui, selector, ready && !query);
    fill(ui, ".rw-empty", "<h3>Loading your collection…</h3><p>Your medals appear once the service responds.</p>");
    if (!ready) return;
    if (query) {
      const all = coverTiers(data.items).concat(groupedHonors(data.honors));
      const found = all.filter(item => item.rule !== "hidden" && (item.tiers || [item]).some(tier => fold(`${tier.title} ${tier.description} ${tier.courseName || ""} ${SERIES_NAMES[tier.metric] || ""}`).includes(query)))
        .sort((a, b) => Number(earned(b)) - Number(earned(a)) || fraction(b) - fraction(a) || String(a.title).localeCompare(String(b.title)));
      const shown = found.slice(0, 60);
      fill(ui, ".rw-results", `<p class="rw-results-count" role="status">${found.length} ${found.length === 1 ? "medal" : "medals"}${found.length > shown.length ? `, the first ${shown.length} shown` : ""}</p>${shown.length ? `<div class="rw-pins">${shown.map(item => pinTile(item, pins)).join("")}</div>` : '<p class="rw-quiet">No medal has these words. Try a concept, a course or a shorter word.</p>'}`);
      return;
    }
    const near = own ? withinReach(data) : [];
    show(ui, ".rw-near", near.length > 0);
    fill(ui, ".rw-near-list", near.map(reachCard).join(""));
    const courses = courseList(data);
    show(ui, ".rw-courses", courses.length > 0);
    fill(ui, ".rw-course-shelf", courses.map(course => {
      const items = courseItems(data, course.token), held = items.filter(earned).length;
      return `<button type="button" class="rw-item" data-course-board="${esc(course.token)}" aria-pressed="${course.token === ui.course}"><span class="rw-medal" aria-hidden="true">${window.MkMedals ? window.MkMedals.course(course.token, courseStepOf(data, course.token)) : ""}</span><strong>${esc(course.name)}</strong><span>${own ? `${held} of ${items.length}` : `${items.length} achievements`}</span></button>`;
    }).join(""));
    const course = courses.find(row => row.token === ui.course);
    fill(ui, ".rw-board", course ? courseBoard(ui, course) : "");
    const badges = coverTiers(data.items.filter(item => item.kind === "badge" && !item.course || item.kind === "achievement" && !item.course));
    const place = item => { const at = SERIES_ORDER.indexOf(item.metric); return at < 0 ? 99 : at; };
    const relicMedals = badges.filter(isRelic), relics = data.relics;
    show(ui, ".rw-relics", own && !!relics && relicMedals.length > 0);
    if (own && relics) {
      if (window.MkRelics && relicsReady) { fill(ui, ".rw-cabinet", window.MkRelics.cabinet(relics)); show(ui, "[data-relic-share]", window.MkRelics.held(relics) > 0); } else ensureRelics();
      fill(ui, ".rw-relic-shelf", relicMedals.filter(item => !item.relicCourse || fraction(item) > 0 || earned(item)).map(item => shelfItem(item, item.rule === "hidden" ? "Hidden medal" : item.relicCourseName || (item.relicSecret ? item.title : seriesName(item)), item.rule === "hidden" ? "A secret" : seriesNote(item))).join(""));
    }
    const learning = badges.filter(item => !item.souvenir && !isRelic(item)).sort((a, b) => place(a) - place(b));
    show(ui, ".rw-series", learning.length > 0);
    fill(ui, ".rw-series-shelf", learning.map(item => shelfItem(item, seriesName(item), seriesNote(item))).join(""));
    fill(ui, ".rw-monthly", own ? honourShelf(data) : '<p class="rw-quiet">Monthly honours go to the most XP earned and the biggest gains in EOR Rating and Store collection value in a completed month.</p>');
    const souvenirs = badges.filter(item => item.souvenir && !isRelic(item)), kept = data.items.filter(item => item.souvenir && earned(item)).length;
    show(ui, ".rw-souvenirs", souvenirs.length > 0);
    fill(ui, ".rw-souvenir-count", own ? `${kept} kept` : "");
    if (ui.dialog.querySelector(".rw-souvenirs").open) fill(ui, ".rw-souvenir-shelf", souvenirs.map(item => shelfItem(item, seriesName(item), seriesNote(item))).join(""));
    if (ui.scrollTo && !ui.userScrolled) scrollToRoom(ui);
  }
  // Opened for one course or for the honours: bring that room into view, and
  // keep it there while the collection finishes loading unless the learner has
  // started scrolling.
  function scrollToRoom(ui) {
    const first = !ui.scrolled;
    ui.scrolled = true;
    requestAnimationFrame(() => {
      if (!live(ui) || ui.userScrolled) return;
      const scroller = ui.scroller, target = ui.dialog.querySelector(ui.scrollTo);
      if (!scroller || !target) return;
      const top = scroller.scrollTop + target.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 6;
      const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      scroller.scrollTo({ top: Math.max(0, top), behavior: first && !calm ? "smooth" : "auto" });
    });
  }
  function updateData(ui, input) {
    const id = ui.detail?.dataset.medalId;
    const previous = ui.data;
    const before = id && collectionItems(ui.data).find(item => item.id === id);
    ui.data = normalise(input);
    ui.loaded = true; ui.loadError = false;
    const courses = courseList(ui.data);
    if (!courses.some(course => course.token === ui.course)) ui.course = (courses.find(course => course.token === ui.start.course || ui.start.category && course.name === ui.start.category) || startCourse(ui.data, courses) || {}).token || "";
    render(ui);
    const after = id && collectionItems(ui.data).find(item => item.id === id);
    if (before && after && !ui.saving && (earned(before) !== earned(after) ||
        JSON.stringify(previous.featured) !== JSON.stringify(ui.data.featured))) openDetail(ui, id);
  }
  // The check re-reads the learner's synced history, so it can lose a race with
  // that account's own cloud sync (the history changes mid-check) or find the
  // sync unfinished. Both clear within seconds: retry twice, then show the
  // saved collection and check again after the next sync.
  const RETRY_DELAYS = [2500, 8000];
  async function refresh(ui, attempt = 0) {
    clearTimeout(ui.retryTimer); ui.retryTimer = 0;
    ui.retryOnSync = false;
    ui.loadError = false;
    const generation = ++ui.generation;
    // Reconciling re-reads the learner's whole quiz ledger, which can take a
    // while. Show the last confirmed collection straight away; without one,
    // fall back to the stored state (a quick read) if the reconcile is slow.
    // The reconcile result always wins.
    let quick = 0, checking = true;
    if (ui.account && !ui.loaded) {
      const known = lastData && String(lastData.accountKey || "").toLowerCase() === ui.account ? lastData : savedState(ui.account);
      const seed = data => { updateData(ui, data); status(ui, "Showing your saved collection. Checking for new rewards…"); if (ui.focusId) { const id = ui.focusId; ui.focusId = ""; openDetail(ui, id); } };
      if (known) seed(known);
      else quick = setTimeout(() => {
        if (!live(ui) || generation !== ui.generation || ui.loaded) return;
        request(`/rewards/state?visitorId=${encodeURIComponent(visitor())}&accountKey=${encodeURIComponent(ui.account)}`, null, ui.controller.signal)
          .then(raw => { if (checking && live(ui) && generation === ui.generation && !ui.loaded && validState(raw, ui.account)) seed(raw); })
          .catch(() => {});
      }, 1200);
    }
    render(ui);
    if (!ui.loaded || !ui.account) status(ui, ui.account ? "Checking your collection…" : "Exploring the collection…");
    ui.dialog.querySelector("[data-refresh]").setAttribute("aria-busy", "true");
    try {
      const raw = await (ui.account ? request("/rewards/reconcile", { visitorId: visitor(), accountKey: ui.account }, ui.controller.signal) : request("/rewards/catalog", null, ui.controller.signal)).finally(() => { checking = false; clearTimeout(quick); });
      if (!live(ui) || generation !== ui.generation) return;
      if (ui.account ? !validState(raw, ui.account) : !validItems(raw.items)) throw new Error("Incomplete collection response.");
      const data = normalise(raw);
      if (ui.account) { lastData = data; saveState(ui.account, data); announce(data); }
      updateData(ui, data);
      if (ui.account) { rememberUnlocks(data, ui.account, true); deliver(ui.account, data); }
      if (ui.focusId) { const id = ui.focusId; ui.focusId = ""; openDetail(ui, id); }
      status(ui, ui.account ? "Up to date." : "Choose Create account under My → Account (Me → Account on a phone) to start your own collection.");
    } catch (error) {
      if (!live(ui) || generation !== ui.generation) return;
      const retryable = !!(ui.account && error && error.retryable);
      if (retryable && attempt < RETRY_DELAYS.length) {
        status(ui, ui.loaded ? "Showing your saved collection. Checking for new rewards again…" : "Your latest learning is still syncing. Checking your collection again…");
        ui.retryTimer = setTimeout(() => { if (live(ui) && generation === ui.generation) refresh(ui, attempt + 1); }, RETRY_DELAYS[attempt]);
        return;
      }
      if (retryable && !ui.loaded) {
        try {
          const raw = await request(`/rewards/state?visitorId=${encodeURIComponent(visitor())}&accountKey=${encodeURIComponent(ui.account)}`, null, ui.controller.signal);
          if (live(ui) && generation === ui.generation && validState(raw, ui.account)) {
            updateData(ui, raw);
            if (ui.focusId) { const id = ui.focusId; ui.focusId = ""; openDetail(ui, id); }
          }
        } catch (_) {}
        if (!live(ui) || generation !== ui.generation) return;
      }
      if (retryable && ui.loaded) {
        ui.retryOnSync = true;
        render(ui);
        status(ui, "Showing your saved collection. New rewards are checked again after your next sync, or press Refresh.");
        return;
      }
      ui.loadError = true; render(ui);
      const why = error?.status && window.MkErrorText ? window.MkErrorText(error, '') : '';
      status(ui, [401, 403].includes(error?.status) ? 'Open Account and reconnect to the account that owns this collection. Then press Refresh.' :
        'The collection could not refresh. Your saved rewards are safe. Try Refresh again.' + (why ? ` ${why.slice(0, 160)}` : ''), true);
    } finally {
      if (live(ui) && generation === ui.generation && !ui.retryTimer) ui.dialog.querySelector("[data-refresh]").removeAttribute("aria-busy");
    }
  }
  // What stays to be done, concept by concept. A learner sees ticks; everyone
  // can open the pages.
  function conceptChecklist(ui, item) {
    const concepts = item.concepts || [];
    if (!isCourseAchievement(item) || !concepts.length || item.rule === "hidden") return "";
    const isEarned = earned(item), done = item.conceptsDone || [], ordered = ["ordered_day", "build_up"].includes(item.rule);
    const tag = ordered ? "ol" : "ul", known = isEarned || ui.account;
    return `<${tag} class="rw-checklist">${concepts.map((path, index) => { const ok = isEarned || done.includes(index); return `<li class="${ok ? "is-done" : ""}">${known ? `<span class="rw-tick" aria-hidden="true">${ok ? "✓" : ""}</span>` : ""}<a href="${esc(conceptLink(path))}">${esc(conceptTitle(path))}</a>${known ? `<span class="rw-check-state">${ok ? "Done" : "To do"}</span>` : ""}</li>`; }).join("")}</${tag}>`;
  }
  function openDetail(ui, id) {
    const item = collectionItems(ui.data).find(value => value.id === id);
    if (!item || !live(ui)) return;
    const opener = document.activeElement?.closest?.("[data-reward-id]");
    ui.detail?.close(); ui.detail?.remove();
    const dialog = document.createElement("dialog");
    ui.detail = dialog;
    dialog.dataset.medalId = id;
    dialog.className = "rw-detail";
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "rw-detail-title");
    // A badge series is featured as one: any of its tiers on the showcase counts.
    const tiers = tiersOf(item, ui.data.items), seriesIds = tiers ? tiers.map(tier => tier.id) : [item.id];
    const shown = featuredIds(ui.data.featured, ui.data), isEarned = earned(item), isFeatured = shown.some(id => seriesIds.includes(id)), isFirst = isFeatured && seriesIds.includes(shown[0]);
    const tierList = tiers ? `<div class="rw-detail-tiers"><h3>${courseMedal(item) ? "How this medal grows" : "Tiers"}</h3><ol>${tiers.map(tier => `<li class="${earned(tier) ? "is-earned" : "is-locked"}${tier.id === item.id ? " is-current" : ""}"><span class="rw-tick" aria-hidden="true">${earned(tier) ? "✓" : ""}</span><span><strong>${esc(tier.title)}</strong><span>${esc([tier.description, bitsLabel(tier)].filter(Boolean).join(" · "))}</span></span><span class="rw-tier-state">${earned(tier) ? (Number(tier.earnedAt) > 0 ? esc(day(tier.earnedAt)) : "Collected") : rank(tier) === Infinity ? "To do" : `${number(tier.progress)} / ${number(tier.target)}`}</span></li>`).join("")}</ol></div>` : "";
    const kind = item.kind === "honor" ? "Monthly honour" : isCourseAchievement(item) ? [item.courseName, item.rule === "hidden" ? "" : (GROUPS.find(row => row[0] === (item.group || "topics")) || [])[1]].filter(Boolean).join(" · ") : courseMedal(item) ? "Course medal" : isRelic(item) ? "Relics" : item.souvenir ? "Souvenir" : "Learning medal";
    const next = !isEarned && nextConcept(item), date = Number(item.earnedAt) > 0 ? day(item.earnedAt) : "";
    const holders = Number(item.population) > 0 ? (Number(item.holders) > 0 ? `Held by ${shareLabel(item)}` : "Nobody holds this yet") : "";
    const paid = Number(item.bits) > 0 && isEarned && !isCourseAchievement(item) ? (item.bitsGranted ? `${bitsLabel(item)} paid to your balance.` : ui.data.rewardBitsEnabled ? `${bitsLabel(item)} on the way with your next collection check.` : `${bitsLabel(item)} kept for you; paid when EORbits rewards open.`) : "";
    const name = String(window.MkLocalActivity?.getProfile?.()?.name || "").trim();
    const turnable = isEarned && ui.account && item.kind !== "honor" && window.MkMedals;
    dialog.innerHTML = `<button type="button" class="rw-icon-button rw-detail-close" aria-label="Close medal details"><svg class="mk-glyph" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>
<div class="rw-detail-medal"><div class="rw-turn"><div class="rw-face">${medal(item, "", { ribbon: true })}</div>${turnable ? `<div class="rw-face rw-face-back" aria-hidden="true">${window.MkMedals.back(item, { site: siteName(), name, date, lines: [holders] })}</div>` : ""}</div>${turnable ? '<button type="button" class="rw-button" data-turn aria-pressed="false">Turn it over</button>' : ""}</div>
<div class="rw-detail-body"><span class="rw-eyebrow">${esc(kind)}</span><h2 id="rw-detail-title">${esc(item.title)}</h2><p>${esc(item.description)}</p>${conceptChecklist(ui, item)}${/clean check/i.test(item.description || "") ? `<p class="rw-detail-note">${CLEAN_NOTE}</p>` : ""}${/\bSolid\b/.test(item.description || "") ? `<p class="rw-detail-note">${SOLID_NOTE}</p>` : ""}
<p class="rw-detail-date">${isEarned ? `Collected${date ? ` on ${esc(date)}` : ""}` : item.rule === "hidden" ? "Not collected yet" : `${DAY_RULES.includes(item.rule) && !item.conceptsDone && Number(item.progress) > 0 ? "Best day so far: " : ""}${number(item.progress)} of ${number(item.target)}`}</p>${!isEarned && item.rule !== "hidden" && !conceptChecklist(ui, item) ? bar(fraction(item)) : ""}${holders ? `<p class="rw-detail-meta">${esc(holders)}</p>` : ""}${paid ? `<p class="rw-detail-bits">${esc(paid)}</p>` : ""}
${item.kind === "honor" ? `<div class="rw-detail-months"><h3>Awarded months</h3><ul>${item.months.map(month => `<li>${esc(monthLabel(month))}</li>`).join("")}</ul></div>` : ""}${tierList}
<p class="rw-detail-status" role="status" aria-live="polite">${ui.account && isEarned && !isFeatured ? "Up to three medals can be on show on your public profile; if you choose none, the profile picks them. Your privacy settings apply." : ""}</p>
<div class="rw-detail-actions">${next ? `<a class="rw-button rw-button-primary" href="${esc(conceptLink(next))}">${(item.conceptsDone || []).length ? "Continue with" : "Start with"} ${esc(conceptTitle(next))}</a>` : ""}${ui.account && isEarned ? `<button type="button" class="rw-button rw-button-primary" data-feature>${isFeatured ? "Take off show" : "Put on show"}</button>${isFeatured && !isFirst ? '<button type="button" class="rw-button" data-first>Make it the first</button>' : ""}<button type="button" class="rw-button" data-share>${SHARE_ICON}Share</button>` : ""}</div></div>`;
    document.body.appendChild(dialog);
    const dismiss = () => {
      dialog.close(); dialog.remove();
      if (ui.detail === dialog) ui.detail = null;
      if (live(ui) && opener?.isConnected && opener.dataset.rewardId === item.id) opener.focus({ preventScroll: true });
      else if (live(ui)) Array.from(ui.dialog.querySelectorAll("[data-reward-id]")).find(node => node.dataset.rewardId === item.id)?.focus({ preventScroll: true });
    };
    dialog.querySelector(".rw-detail-close").onclick = dismiss;
    const turn = dialog.querySelector("[data-turn]");
    if (turn) turn.onclick = () => {
      const over = turn.getAttribute("aria-pressed") !== "true";
      turn.setAttribute("aria-pressed", String(over));
      dialog.querySelector(".rw-turn").classList.toggle("is-over", over);
    };
    const shareButton = dialog.querySelector("[data-share]");
    if (shareButton) shareButton.onclick = () => shareMoment(item, dialog);
    dialog.addEventListener("cancel", event => { event.preventDefault(); dismiss(); });
    dialog.addEventListener("click", event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dismiss(); } });
    (window.MkDocSheet || dialog).showModal(dialog);
    const button = dialog.querySelector("[data-feature]");
    const save = async (button, mode) => {
      if (!live(ui) || ui.saving) return;
      const ids = featuredIds(ui.data.featured, ui.data).filter(value => !seriesIds.includes(value));
      if (mode === "first") ids.unshift(item.id); else if (!isFeatured) ids.push(item.id);
      const feedback = dialog.querySelector(".rw-detail-status");
      if (ids.length > 3) { feedback.textContent = "Three medals are already on show. Take one off first to make room for this one."; return; }
      ui.saving = true;
      // A previously started refresh must not undo this newer showcase write.
      ui.generation += 1;
      ui.dialog.querySelector("[data-refresh]").removeAttribute("aria-busy");
      button.setAttribute("aria-busy", "true");
      feedback.textContent = "Saving your showcase…";
      try {
        const data = await request("/rewards/featured", { visitorId: visitor(), accountKey: ui.account, ids }, ui.controller.signal);
        if (!live(ui)) return;
        if (String(data.accountKey || "").toLowerCase() !== ui.account || !Array.isArray(data.featured) || data.featured.length > 3 || new Set(data.featured).size !== data.featured.length || data.featured.some(id => featuredId(id, ui.data) !== id)) throw new Error("Incomplete showcase response.");
        ui.data.featured = data.featured;
        // The copy a reopened window starts from holds the saved choice too.
        lastData = { ...(lastData || ui.data), featured: data.featured }; saveState(ui.account, lastData);
        render(ui);
        // Refresh an already-open self profile using only its server-filtered
        // public items. The owner's private progress never enters that surface.
        document.querySelectorAll("[data-rw-profile-account]").forEach(host => {
          const mounted = host.__rwProfile;
          if (!mounted || !mounted.options.self || host.dataset.rwProfileAccount !== ui.account) return;
          const allowed = new Set(collectionItems(normalise(mounted.data)).filter(earned).map(item => item.id));
          const replacesOpener = ui.opener && host.contains(ui.opener);
          mountProfile(host, { ...mounted.data, featured: data.featured.filter(id => allowed.has(id)) }, mounted.options);
          if (replacesOpener) ui.opener = host.querySelector("[data-collection]") || ui.opener;
        });
        if (dialog.isConnected) { dismiss(); status(ui, "Showcase saved."); }
      } catch (_) { if (live(ui) && dialog.isConnected) feedback.textContent = "Your showcase could not be saved. Please try again."; }
      finally { ui.saving = false; if (dialog.isConnected) button.removeAttribute("aria-busy"); }
    };
    if (button) button.onclick = () => save(button, "toggle");
    const first = dialog.querySelector("[data-first]");
    if (first) first.onclick = () => save(first, "first");
  }
  // The collection is the first tab of My → Rewards; with a host it draws there
  // (account-social.js) and returns its dispose function.
  function open(options = {}) {
    if (!enabled()) return;
    const start = options && typeof options === "object" && !("target" in options) ? options : {};
    const host = start.host || null;
    if (!host && typeof window.MkLocalActivity?.open === "function") { window.MkLocalActivity.open("collection", start); return; }
    close();
    ensureIcons();
    const dialog = document.createElement(host ? "div" : "dialog");
    dialog.className = host ? "rw-dialog rw-embedded" : "rw-dialog";
    if (!host) {
      dialog.setAttribute("role", "dialog");
      dialog.setAttribute("aria-modal", "true");
    }
    dialog.setAttribute("aria-labelledby", "rw-title");
    const room = (name, title, note, body) => `<section class="rw-room ${name}" aria-label="${title}" hidden><div class="rw-section-heading"><h2>${title}</h2><span>${note}</span></div>${body}</section>`;
    dialog.innerHTML = `<div class="rw-shell"><header class="rw-header"><h1 id="rw-title">Collection</h1><button type="button" class="rw-icon-button" data-close aria-label="Close collection"><svg class="mk-glyph" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button></header><div class="rw-scroll">
<section class="rw-showcase" aria-label="Your profile showcase"><div class="rw-show-text"></div><div class="rw-showcase-items"></div></section>
<div class="rw-status-row"><p class="rw-status" role="status" aria-live="polite"></p><label class="rw-find" hidden><span>Find a medal</span><input type="search" placeholder="Concept, course or name" data-search></label><button type="button" class="rw-button mk-refresh" data-refresh aria-label="Refresh"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg><span>Refresh</span></button></div>
<div class="rw-empty"></div><div class="rw-results" hidden></div>
${room("rw-near", "Within reach", "The closest ones, and where to go next", '<ul class="rw-near-list" role="list"></ul>')}
${room("rw-courses", "Course medals", "Each one grows with the achievements you earn in that course", '<div class="rw-shelf rw-course-shelf"></div><div class="rw-board"></div>')}
${room("rw-series", "Learning medals", "Across all your courses", '<div class="rw-shelf rw-series-shelf"></div>')}
${room("rw-honours", "Honours", "Monthly champions and Arena", '<div class="rw-monthly"></div>')}
${room("rw-relics", "Relic cabinet", "From the lecture and week chests of the concept map", '<div class="rw-shelf rw-relic-shelf"></div><div><div class="rw-cabinet"></div><button type="button" class="rw-button" data-relic-share hidden>Share a picture</button></div>')}
<details class="rw-souvenirs" hidden><summary><strong>Souvenirs</strong><span>Pages opened, map explored, concepts saved and rated</span><span class="rw-souvenir-count"></span></summary><p class="rw-quiet">Kept for the memory. They pay no EORbits.</p><div class="rw-shelf rw-souvenir-shelf"></div></details>
<fieldset class="rw-notice"><legend>When you earn a medal</legend>${NOTICES.map(([value, label, text]) => `<label><input type="radio" name="rw-notice" value="${value}"${noticeMode() === value ? " checked" : ""}><span><strong>${label}</strong><span>${text}</span></span></label>`).join("")}</fieldset>
<details class="rw-rules" data-mk-note><summary>How the collection works</summary><p><strong>Shape, metal, colour.</strong> A hexagon is a topic of the course, a round medal a study habit, a shield belongs to the community. The rim shows how demanding it is: bronze, silver, gold, then star. The colour is the course's colour on the concept map. Gold rays mark one that 10% or fewer of the course's learners hold. In a course with fewer than 20 learners, the hardest achievements have them instead.</p><p><strong>Course medals.</strong> Five achievements in a course make its bronze medal, 12 silver, 20 gold. Complete asks for every Topics and Study habits achievement; Community ones count towards the other steps but are never required. A silver course medal stamps your EOR Passport, and a gold one put first on show gives your name that course’s plate, in comments only without a name label from the Store.</p><p><strong>What counts.</strong> Each medal counts the activity in its description, as recorded in your account. A fresh answer is your first one to a question, or one at least 14 days after your last. Clean checks need fresh answers; other medals can count repeats. Recall days come from your own review of recall cards, so they pay no EORbits. In a series your highest tier covers the lower ones; they all stay yours.</p><p><strong>Monthly honours</strong> go to the leaders of completed UTC calendar months, at least 6 hours after the month ends, once all synced results are checked. Tied leaders share the honour, and an awarded honour is permanent.</p><p>What you earn is never taken away, there is no deadline and no penalty for a break. Medals are learning records, not grades or certificates. What others see follows your privacy settings. Medals never add XP.</p></details></div></div>`;
    const token = typeof start.course === "string" ? start.course : "";
    const ui = { dialog, embedded: !!host, account: key(), opener: document.activeElement, controller: new AbortController(), generation: 0, data: normalise({}), start: { course: token, category: typeof start.category === "string" ? start.category : "" }, course: "", markup: {},
      scrollTo: start.kind === "honor" && !start.focus || start.kind === "arena" ? ".rw-honours" : start.kind === "achievement" && (start.scrollTo || token || start.category) ? ".rw-courses" : "", scrolled: false, userScrolled: false, query: "", focusId: typeof start.focus === "string" ? start.focus : "", saving: false, loaded: false, loadError: false };
    current = ui; sequence += 1;
    (host || document.body).appendChild(dialog);
    const arenaHost = document.createElement("div");
    arenaHost.className = "rw-arena-collection";
    dialog.querySelector(".rw-honours").appendChild(arenaHost); ui.arenaHost = arenaHost;
    const arenaPlaceholder = failed => {
      arenaHost.innerHTML = '<div class="rw-arena-state"><h3>' + (failed ? 'Arena honours could not be opened' : 'Loading Arena honours…') + '</h3><p role="status">' + (failed ? 'Try again to connect to your competition collection.' : 'Your honours will appear once the Arena has loaded.') + '</p><button type="button" class="rw-button" data-arena-retry>Try again</button></div>';
      arenaHost.querySelector("[data-arena-retry]").onclick = async event => {
        event.currentTarget.disabled = true;
        if (!window.MkArena?.mountCollection) await window.MkStartupPrefs?.ensureScript?.("arena.js");
        if (!live(ui) || ui.arenaMounted) return;
        if (!window.MkArena?.mountCollection) return arenaPlaceholder(true);
        ui.arenaReady();
      };
    };
    arenaPlaceholder(false);
    ui.arenaReady = () => {
      if (!live(ui) || ui.arenaMounted) return;
      if (!window.MkArena?.mountCollection) { arenaPlaceholder(false); return; }
      arenaHost.innerHTML = "";
      try {
        const dispose = window.MkArena.mountCollection(arenaHost);
        if (typeof dispose === "function") ui.arenaDispose = dispose;
        ui.arenaMounted = true;
      } catch (_) { arenaPlaceholder(true); }
      render(ui);
    };
    window.addEventListener("mk-arena-ready", ui.arenaReady);
    ui.arenaReady();
    dialog.querySelector("[data-close]").onclick = close;
    const scroller = ui.scroller = host || dialog.querySelector(".rw-scroll");
    const userScroll = () => { ui.userScrolled = true; };
    for (const type of ["wheel", "touchstart", "pointerdown"]) scroller.addEventListener(type, userScroll, { passive: true });
    scroller.addEventListener("keydown", userScroll);
    dialog.addEventListener("cancel", event => { event.preventDefault(); close(); });
    dialog.querySelector("[data-refresh]").onclick = () => { if (!ui.saving) refresh(ui); };
    dialog.addEventListener("click", event => {
      const reward = event.target.closest("[data-reward-id]");
      if (reward) { openDetail(ui, reward.dataset.rewardId); return; }
      const course = event.target.closest("[data-course-board]");
      if (!course || !dialog.contains(course)) return;
      ui.course = course.dataset.courseBoard;
      render(ui);
      Array.from(dialog.querySelectorAll("[data-course-board]")).find(node => node.dataset.courseBoard === ui.course)?.focus({ preventScroll: true });
      const calm = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      dialog.querySelector(".rw-board")?.scrollIntoView?.({ block: "nearest", behavior: calm ? "auto" : "smooth" });
    });
    dialog.querySelector(".rw-souvenirs").addEventListener("toggle", () => render(ui));
    dialog.querySelector("[data-relic-share]").onclick = () => window.MkRelics?.share(ui.data.relics);
    dialog.querySelector(".rw-notice").addEventListener("change", event => { try { localStorage.setItem(NOTICE, event.target.value); } catch (_) {} });
    dialog.querySelector("[data-search]").addEventListener("input", event => { ui.query = event.target.value; render(ui); });
    if (!host) {
      (window.MkDocSheet || dialog).showModal(dialog);
      // Lock the page behind the modal, as the Account and Store dialogs do (QA-083).
      document.documentElement?.classList?.add("rw-dialog-open");
    }
    render(ui);
    refresh(ui);
    if (host) return () => {
      for (const type of ["wheel", "touchstart", "pointerdown", "keydown"]) scroller.removeEventListener(type, userScroll);
      if (current === ui) close();
    };
    return dialog;
  }
  function mountProfile(host, data, options = {}) {
    if (!host) return;
    host.querySelector(".rw-profile")?.remove();
    delete host.__rwProfile;
    if (!data || data.visible === false) return;
    host.__rwProfile = { data, options };
    host.dataset.rwProfileAccount = String(options.accountKey || (options.self ? key() : "")).toLowerCase();
    if (data.unavailable) {
      const note = document.createElement("p");
      note.className = "rw-profile";
      note.textContent = "This collection is temporarily unavailable. Try reopening the profile in a moment.";
      host.prepend(note);
      return note;
    }
    const state = normalise(data);
    const items = coverTiers(state.items.filter(earned), "earned");
    const honors = groupedHonors(state.honors);
    // Course medals and honours first, then the most demanding ones; souvenirs last.
    const all = items.concat(honors).sort((a, b) => Number(!!a.souvenir) - Number(!!b.souvenir) || weight(b) - weight(a) || (Number(b.earnedAt) || 0) - (Number(a.earnedAt) || 0));
    const honorCount = honors.reduce((sum, item) => sum + item.count, 0);
    const selected = coveringIds(featuredIds(state.featured, state), state.items).map(id => all.find(item => item.id === id)).filter(Boolean).slice(0, 3);
    const shown = selected.length ? selected : all.slice(0, 3);
    const remaining = all.filter(item => !shown.some(visible => visible.id === item.id));
    if (!shown.length && !honors.length && !options.self && !Object.keys(data.relics?.found || {}).length) return;
    const section = document.createElement("section");
    section.className = "rw-profile";
    section.setAttribute("aria-label", "Medals and honours");
    // A silver course medal on show gives the cabinet that course's colour.
    const cabinet = shown.find(item => (window.MkMedals?.courseStep(item) || 0) >= 2);
    if (cabinet) { section.dataset.cabinet = cabinet.course; section.style?.setProperty?.("--rw-cabinet-hue", window.MkMedals.courseOf(cabinet.course).hue); }
    const profileCard = item => `<div class="rw-profile-medal">${medal(item)}<strong>${esc(item.title)}</strong><span>${esc(item.description)}</span>${item.kind === "honor" ? `<details class="rw-profile-months" data-mk-note><summary>Awarded months</summary><ul>${item.months.map(month => `<li>${esc(monthLabel(month))}</li>`).join("")}</ul></details>` : ""}</div>`;
    const courseMedals = items.filter(courseMedal).length;
    section.innerHTML = `<div class="rw-profile-heading"><h3>Medals & honours</h3><span>${[[items.filter(item => collectionKind(item) === "achievement").length, "course achievement"], [courseMedals, "course medal"], [items.filter(item => collectionKind(item) === "badge" && !courseMedal(item) && !item.souvenir && !isRelic(item)).length, "learning medal"], [honorCount, "monthly honour"]].filter(([n], index) => n || index === 0).map(([n, word]) => `${n} ${word}${n === 1 ? "" : "s"}`).join(" · ")}</span></div>${shown.length ? `<div class="rw-profile-medals rw-profile-cabinet">${shown.map(profileCard).join("")}</div>` : ""}${options.self ? '<button type="button" class="rw-button" data-collection>Collection</button>' : ""}`;
    if (remaining.length) {
      const more = document.createElement("details");
      more.className = "rw-profile-more";
      more.innerHTML = `<summary>All ${all.length} medals</summary><div class="rw-profile-medals"></div>`;
      // Drawn on first opening: a long collection is hundreds of medals.
      more.addEventListener("toggle", () => { const list = more.querySelector(".rw-profile-medals"); if (more.open && !list.firstChild) list.innerHTML = remaining.map(profileCard).join(""); });
      section.appendChild(more);
    }
    // The relics found on the concept map.
    if (data.relics && Object.keys(data.relics.found || {}).length) {
      if (window.MkRelics && relicsReady) section.appendChild(window.MkRelics.profile(data.relics)); else ensureRelics();
    }
    host.prepend(section);
    section.querySelector("[data-collection]")?.addEventListener("click", open);
    return section;
  }
  // A recorded quiz answer is judged by the service at once, so it is checked
  // within seconds; other activity waits for the usual minute between checks.
  const CHECK_GAP = 60000, ANSWER_GAP = 2500;
  let answerCheck = false;
  async function checkUnlocks() {
    const account = key();
    if (!enabled() || !account || document.hidden || current) return;
    if (inFlight) { queuedCheck = true; return; }
    const elapsed = Date.now() - lastCheck;
    const remaining = elapsed < 0 ? 0 : (answerCheck ? ANSWER_GAP : CHECK_GAP) - elapsed;
    if (remaining > 0) { clearTimeout(timer); timer = setTimeout(checkUnlocks, remaining + 50); return; }
    answerCheck = false;
    lastCheck = Date.now();
    const generation = sequence;
    const controller = new AbortController();
    inFlight = controller;
    try {
      const raw = await request("/rewards/reconcile", { visitorId: visitor(), accountKey: account }, controller.signal);
      if (!enabled() || key() !== account || generation !== sequence || !validState(raw, account)) return;
      const data = normalise(raw);
      lastData = data;
      saveState(account, data);
      rememberUnlocks(data, account, true);
      announce(data);
    } catch (_) { /* An unavailable reward service must never interrupt learning. */ }
    finally {
      if (inFlight === controller) {
        inFlight = null;
        if (queuedCheck) { queuedCheck = false; if (answerCheck) checkAfterAnswer(); else scheduleCheck(); }
      }
    }
  }
  // Page surfaces (course achievement box, course homes) follow the owner state.
  function announce(data) {
    try { window.dispatchEvent(new CustomEvent("mk-rewards-state", { detail: data })); } catch (_) {}
  }
  function scheduleCheck(event) {
    if (event?.type === "mk-account-sync-complete" && event.detail?.ok === false) return;
    if (event && event.type === "mk-local-activity-change" && !["cloud-sync", "cloud-sync-mastery", "cloud-sync-json", "account-xp"].includes(event.detail?.type)) return;
    clearTimeout(timer);
    timer = setTimeout(checkUnlocks, 1800);
  }
  function checkAfterAnswer() {
    answerCheck = true;
    clearTimeout(timer);
    timer = setTimeout(checkUnlocks, 300);
  }
  function resetAccount(event) {
    const host = current?.embedded ? current.dialog.parentElement : null;
    close();
    // A page the browser keeps draws its Collection again when the reader is back.
    if (host?.dataset.type === "collection" && !(event?.type === "pagehide" && event.persisted)) {
      host.__mkDisposeEmbed?.();
      host.textContent = "Collection closed. Select Collection to reload it.";
    }
    sequence += 1;
    clearTimeout(timer);
    inFlight?.abort(); inFlight = null;
    lastCheck = 0; lastData = null; queuedCheck = false; answerCheck = false;
    clearToasts(); quizHost = null;
  }
  window.addEventListener("mk-local-activity-change", scheduleCheck);
  window.addEventListener("mk-account-sync-complete", scheduleCheck);
  window.addEventListener("mk-account-sync-complete", event => { if (current?.retryOnSync && event.detail?.ok !== false && live(current)) refresh(current); });
  window.addEventListener("mk-quiz-answer-recorded", checkAfterAnswer);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) scheduleCheck(); });
  window.addEventListener("mk-account-login-change", resetAccount);
  window.addEventListener("mk-account-workspace-changed", resetAccount);
  window.addEventListener("storage", () => {
    if (!enabled() || (current && key() !== current.account) || (lastData && key() !== String(lastData.accountKey || "").toLowerCase())) resetAccount();
  });
  window.addEventListener("mk:startup-features-loaded", () => { if (!enabled()) resetAccount(); });
  window.addEventListener("pagehide", resetAccount);
  // The drawings arrived: draw the open window and any profile again.
  function redraw() {
    for (const [mark, [item, options]] of [...unfinished]) {
      const node = document.querySelector(`[data-medal-wait="${mark}"]`);
      if (node && window.MkMedals) node.innerHTML = window.MkMedals.draw(item, options);
      if (!node || window.MkMedals && window.MkAchievementIcons) unfinished.delete(mark);
    }
    if (!current || !live(current)) return;
    current.markup = {};
    render(current);
  }
  const redrawAll = () => {
    redraw();
    document.querySelectorAll("[data-rw-profile-account]").forEach(host => { const mounted = host.__rwProfile; if (mounted && host.querySelector(".rw-profile")) mountProfile(host, mounted.data, mounted.options); });
  };
  window.addEventListener("mk-medals-ready", redrawAll);
  window.addEventListener("mk-achievement-icons-ready", redraw);
  window.MkRewards = { open, mount: (host, options) => (host ? open({ ...(options || {}), host }) : null), close, mountProfile, medal, honorItem, state: () => lastData && String(lastData.accountKey || "").toLowerCase() === key() ? lastData : null, saved: () => (key() ? savedState(key()) : null) };
  try { window.dispatchEvent(new CustomEvent("mk-rewards-ready")); } catch (_) {}
})();
