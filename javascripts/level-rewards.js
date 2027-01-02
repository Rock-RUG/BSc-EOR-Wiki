/* What a new level brings: the Level up window, the "Level rewards" list on the
   Level page, the gift choice and the ways to wear a frame. account-social.js
   loads this file on the first of them and passes its own helpers in; nothing
   here reads or writes the account directly. */
(() => {
  "use strict";
  if (window.MkLevelRewards) return;

  const MOVE = 3, COLOUR = 5, RING = 7;
  // What a level brings besides its frame. Gifts come from the Worker
  // (worker/src/level-gifts.js); 3, 5 and 7 are ways to wear a frame.
  const REWARDS = {
    2: ["Choose from up to 3 Store items", "Choose a gift", "Pick one available item. It is yours to keep."],
    3: ["Your frames can move", "Your frames can move", "Every frame you own can now move on your profile, or stay still."],
    4: ["Choose from up to 3 bigger Store items", "Choose a gift", "Pick one available item. It is yours to keep."],
    5: ["A second colouring for every frame", "A second colouring", "Every frame you own now comes in two colourings."],
    6: ["Choose from up to 3 large Store items", "Choose a gift", "Pick one available item. It is yours to keep."],
    7: ["An inner ring in a course colour", "Wear a course colour", "Choose a course whose medal you hold."],
    8: ["Choose from up to 3 interface themes", "Choose a theme", "Pick one available interface theme. It is yours to keep."],
    9: ["Choose from up to 3 Complete themes", "Choose a Complete theme", "Pick one available Complete theme. It is yours to keep."],
    10: ["Any one item to keep", "Any one item to keep", "Take your time. The choice waits here until you make it."],
  };
  const ERRORS = {
    economy_state_not_ready: "Open Devices and sync and choose Sync now. The gift waits for you.",
    level_gift_locked: "Your saved XP is still below this level. Sync, then look again.",
    level_gift_claimed: "You already chose this gift on another device.",
    level_gift_offer_changed: "That item is no longer available for this gift. Choose another item from the updated list.",
  };

  const node = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  const button = (cls, text, run) => { const b = node("button", cls, text); b.type = "button"; b.addEventListener("click", run); return b; };

  // ---- The account's gifts --------------------------------------------------
  let cache = null; // { key, promise, state }
  function load(api, fresh) {
    const key = api.accountKey();
    if (!key) return Promise.reject(new Error("no-account"));
    if (!fresh && cache && cache.key === key) return cache.promise;
    const entry = cache = { key, state: null, promise: null };
    entry.promise = Promise.resolve(api.get("/identity/level-gifts")).then((data) => {
      if (!data || data.ok !== true || !Array.isArray(data.gifts)) throw new Error(data && data.error || "unavailable");
      api.remember(data.gifts.filter((gift) => gift.state === "claimed").map((gift) => gift.level));
      return entry.state = data;
    }).catch((error) => { if (cache === entry) cache = null; throw error; });
    return entry.promise;
  }
  const giftOf = (state, level) => state.gifts.find((gift) => gift.level === level) || null;

  // ---- Choosing a gift ------------------------------------------------------
  function giftCard(ctx, view, option, chosen, choose) {
    const item = ctx.byId.get(option.id) || { id: option.id, title: option.title, category: option.category };
    const card = button("mk-lr-pick mk-lr-btn", null, event => {
      if (!event.target.closest('.mk-shop-bgm-sample, .mk-shop-sound-sample')) choose(option);
    });
    card.dataset.item = option.id;
    card.setAttribute("aria-pressed", String(!!chosen && chosen.id === option.id));
    const art = node("span", "mks-art mk-lr-art");
    try { view.paintArt(art, item, ctx); } catch (_) {}
    card.append(art, node("b", "", option.title), node("small", "", option.category), node("small", "", `Base price ${ctx.format(option.price)} EORbits`));
    return card;
  }

  // One gift: its three pictures (or the whole Store at level 10), the Keep
  // button, and afterwards what was kept.
  function mountGift(host, api, gift, done) {
    let chosen = null, busy = false, shown = 24, query = "";
    const any = gift.kind === "any";
    // The open choice lists the largest items first; the others keep the order they were dealt in.
    const options = any ? [...(gift.options || [])].sort((a, b) => Number(b.price || 0) - Number(a.price || 0) || a.title.localeCompare(b.title)) : gift.options || [];
    const grid = node("div", "mk-lr-picks"), status = node("p", "mk-lr-note"), keep = button("mk-comment-primary-btn mk-lr-keep", "", () => claim());
    const actions = node("div", "mk-lr-actions"), more = button("mk-comment-small-btn", "Show more", () => { shown += 24; paint(); });
    let ctx = null, view = null;
    status.setAttribute("role", "status");
    const show = (part, on, before) => { if (!on) part.remove(); else if (!part.parentNode) host.insertBefore(part, before); };
    host.textContent = "";
    if (any) {
      const search = node("input", "mk-lr-search");
      search.disabled = true;
      search.type = "search"; search.placeholder = "Search"; search.setAttribute("aria-label", "Search the gifts");
      search.addEventListener("input", () => { query = search.value.trim().toLowerCase(); shown = 24; paint(); });
      host.append(search);
    }
    host.append(grid, status, actions);
    status.textContent = "Loading the items…";
    const choose = (option) => {
      if (busy) return;
      chosen = option;
      grid.querySelectorAll(".mk-lr-pick").forEach((card) => card.setAttribute("aria-pressed", String(card.dataset.item === option.id)));
      keep.textContent = `Keep ${option.title}`;
      if (!keep.parentNode) actions.append(keep);
      status.textContent = "";
      if (any) keep.scrollIntoView({ block: "nearest" });
    };
    const paint = () => {
      const found = query ? options.filter((option) => `${option.title} ${option.category}`.toLowerCase().includes(query)) : options;
      grid.replaceChildren(...found.slice(0, any ? shown : 3).map((option) => giftCard(ctx, view, option, chosen, choose)));
      show(more, any && found.length > shown, status);
      status.textContent = found.length ? "" : query ? "No item matches this search." : "You already own every item this gift can offer. New Store items will appear here.";
    };
    const claim = async () => {
      if (busy || !chosen) return;
      if (!api.isCurrent()) { keep.disabled = true; status.textContent = "Account changed. Reopen Level to choose a gift."; return; }
      busy = true; keep.disabled = true; status.textContent = "Adding it to your account…";
      const pass = api.capture();
      let data;
      try { data = await api.post("/identity/level-gifts", { level: gift.level, itemId: chosen.id }); }
      catch (error) { data = error && error.data || null; }
      if (!api.isCurrent()) return;
      busy = false; keep.disabled = false;
      if (data && data.ok === true && data.item) {
        cache = { key: api.accountKey(), state: data, promise: Promise.resolve(data) };
        api.remember(data.gifts.filter((next) => next.state === "claimed").map((next) => next.level));
        api.receive(data, pass);
        mountKept(host, api, data.item);
        if (done) done(data, data.item);
        return;
      }
      const code = data && data.error;
      status.textContent = ERRORS[code] || "The gift could not be added. Check your connection and try again.";
      if (code === "level_gift_claimed" || code === "level_gift_offer_changed") {
        const say = status.textContent;
        busy = true; keep.disabled = true;
        status.textContent = 'Your gift choices have changed. Loading the current list…';
        load(api, true).then((state) => {
          const next = giftOf(state, gift.level);
          if (!host.isConnected || !next) return;
          if (next.state === "claimed") mountKept(host, api, next.item); else { mountGift(host, api, next, done); host.querySelector(".mk-lr-note").textContent = say; }
          if (done) done(state, null);
        }).catch(() => {
          if (!host.isConnected || !api.isCurrent()) return;
          status.textContent = 'The current gift choices could not load. Reload the page and open Level again.';
          host.replaceChildren(status);
        });
      }
    };
    api.store(host).then((loaded) => {
      if (!host.isConnected && !host.parentNode) return;
      ({ ctx, view } = loaded);
      if (any) host.querySelector(".mk-lr-search").disabled = false;
      paint();
    },
      () => { status.textContent = "The items could not load. Close this window and try again."; });
  }

  function mountKept(host, api, item) {
    host.textContent = "";
    const line = node("p", "mk-lr-note", `${item.title} is yours. You find it in the Store, under My items.`);
    line.setAttribute("role", "status");
    const actions = node("div", "mk-lr-actions");
    if (api.canUse(item.id)) {
      const use = button("mk-comment-small-btn", "Use it now", async () => {
        use.disabled = true;
        const ok = await api.use(item.id);
        use.textContent = ok ? "In use" : "Use it now";
        use.disabled = !!ok;
        if (!ok) line.textContent = `${item.title} is yours. You can switch it on in the Store, under My items.`;
      });
      actions.append(use);
    }
    host.append(line, actions);
  }

  function openGift(api, gift, done) {
    const [, title, text] = REWARDS[gift.level];
    const mini = api.openMini(title);
    mini.modal.classList.add("mk-lr-modal");
    injectCss();
    const box = node("div", "mk-lr-gift");
    const note = node("p", "mk-lr-note", gift.kind === "any" ? "Every Store item you do not own yet and can keep for good. Items you use up are not included; festival items only while they are on sale." : text);
    mini.body.replaceChildren(note, box);
    mountGift(box, api, gift, (state, item) => { if (item) note.remove(); if (done) done(state, item); });
  }

  // ---- How a frame is worn --------------------------------------------------
  function optionRow(title, choices, current, pick) {
    const row = node("div", "mk-lr-option"), list = node("div", "mk-lr-choices");
    list.setAttribute("role", "group"); list.setAttribute("aria-label", title);
    for (const [value, label, hue] of choices) {
      const b = button("mk-lr-choice mk-lr-btn", null, () => pick(value));
      b.dataset.value = `${title}:${value}`;
      b.setAttribute("aria-pressed", String(value === current));
      if (hue != null) { const dot = node("i"); dot.style.setProperty("--mk-ring", hue); b.append(dot); }
      b.append(node("span", "", label));
      list.append(b);
    }
    row.append(node("strong", "", title), list);
    return row;
  }
  // look: { level, alt, hue, moving } of account-core.js. `only` limits the
  // controls to the level that has just been reached; `redrawn` returns the new
  // host when `change` draws the window again.
  function frameOptions(host, api, look, level, change, only, redrawn) {
    injectCss();
    const rows = [], set = (patch, key) => {
      change(Object.assign({}, look, patch));
      const again = (redrawn ? redrawn() : host).querySelector(`[data-value="${key}"]`);
      if (again) again.focus({ preventScroll: true });
    };
    if (level >= MOVE && (!only || only === MOVE)) rows.push(optionRow("Movement", [[true, "Moving"], [false, "Still"]], look.moving, (v) => set({ moving: v }, `Movement:${v}`)));
    if (level >= COLOUR && (!only || only === COLOUR)) {
      const name = (alt) => api.frameLabel(Object.assign({}, look, { alt }));
      rows.push(optionRow("Colouring", [[false, name(false)], [true, name(true)]], look.alt, (v) => set({ alt: v }, `Colouring:${v}`)));
    }
    if (level >= RING && (!only || only === RING)) {
      const slot = node("div", "mk-lr-ring");
      const paint = (courses) => {
        slot.textContent = "";
        if (courses.length) slot.append(optionRow("Inner ring", [[null, "None"]].concat(courses.map((course) => [course.hue, course.name, course.hue])), look.hue, (v) => set({ hue: v }, `Inner ring:${v}`)));
        else slot.append(node("p", "mk-lr-note", "Earn a course medal and you can wear that course's colour inside your frame."));
      };
      if (cache && cache.state && cache.key === api.accountKey()) paint(cache.state.courses || []);
      else load(api).then((state) => paint(state.courses || []), () => {});
      rows.push(slot);
    }
    if (!only) {
      const next = [[MOVE, "lets your frames move"], [COLOUR, "adds a second colouring to every frame"], [RING, "adds an inner ring in a course colour"]].find(([at]) => at > level);
      if (next) rows.push(node("p", "mk-lr-note", `Level ${next[0]} ${next[1]}.`));
    }
    host.replaceChildren(...rows);
  }

  // ---- The Level up window --------------------------------------------------
  function openLevelUp(api, info) {
    injectCss();
    const { level, dailyCap } = info;
    const mini = api.openMini("Level up!");
    mini.modal.classList.add("mk-levelup-modal", "mk-lr-modal");
    let look = Object.assign({}, api.look(), { level }), worn = false;
    const card = node("div", "mk-levelup-card"), face = node("div", "mk-levelup-avatar"), frame = node("p", "mk-lr-note");
    const reward = node("section", "mk-lr-reward"), waiting = node("p", "mk-lr-note"), actions = node("div", "mk-local-mini-actions");
    const wear = button("mk-comment-primary-btn mk-levelup-wear", "Wear this frame", async () => {
      if (!api.isCurrent()) { mini.close(); return; }
      wear.disabled = true;
      const sent = look, saved = await api.wear(sent), ok = saved && look === sent; // another look chosen meanwhile is still to be saved
      worn = !!ok;
      wear.textContent = ok ? "Wearing it" : "Wear this frame";
      wear.disabled = !!ok;
      wear.classList.toggle("is-worn", !!ok);
    });
    const paintFace = () => {
      face.innerHTML = api.avatar(look);
      frame.textContent = `New frame: ${api.frameLabel(look)}`;
      if (worn) { worn = false; wear.disabled = false; wear.classList.remove("is-worn"); wear.textContent = "Wear this frame"; }
    };
    const paintOptions = (host) => frameOptions(host, api, look, level, (next) => { look = next; paintFace(); paintOptions(host); }, level);
    paintFace();
    card.append(face, node("h3", "mk-levelup-title", `You reached Level ${level}`), frame);
    if (REWARDS[level]) {
      const [, title, text] = REWARDS[level], box = node("div", "mk-lr-gift"), note = node("p", "mk-lr-note", text);
      let heading = null;
      heading = node("h4", "", title);
      reward.append(heading, note, box);
      card.append(reward);
      if ([MOVE, COLOUR, RING].includes(level)) paintOptions(box);
      else {
        box.append(node("p", "mk-lr-note", "Loading the items…"));
        const later = "Your gift waits in My → Rewards → Level (Me → Collection → Level on a phone). Choose it there after your next sync.";
        // The window opens as soon as this page counts the level. The server hears
        // of it with the next sync, usually a few seconds later, so ask again.
        const notYet = (tries) => {
          note.hidden = true;
          heading.textContent = "A gift for this level";
          box.replaceChildren(node("p", "mk-lr-note", later));
          if (tries < 4) setTimeout(() => { if (mini.current()) ask(tries + 1); }, 4000);
        };
        const ask = (tries) => load(api, true).then((state) => {
          if (!mini.current()) return;
          const gift = giftOf(state, level), rest = state.waiting - (gift && gift.state === "ready" ? 1 : 0);
          if (gift && gift.state === "ready") { note.hidden = false; heading.textContent = title; }
          if (gift && gift.state === "claimed") { note.remove(); mountKept(box, api, gift.item); }
          else if (!gift || gift.state !== "ready") notYet(tries);
          else if (gift.kind === "any") box.replaceChildren(button("mk-comment-small-btn", "Choose an item", () => openGift(api, gift, (next, item) => { if (item) box.replaceChildren(node("p", "mk-lr-note", `${item.title} is yours. You find it in the Store, under My items.`)); })));
          else mountGift(box, api, gift, (next, item) => { if (item) note.remove(); });
          if (rest > 0) waiting.textContent = `${rest === 1 ? "One more gift waits" : `${rest} more gifts wait`} in My → Rewards → Level (Me → Collection → Level on a phone).`;
        }, () => { if (mini.current()) notYet(tries); });
        ask(0);
      }
    }
    actions.append(button("mk-comment-small-btn mk-levelup-share", "Share", () => api.share(level, look)), wear);
    card.append(waiting, node("p", "mk-lr-note", `From 00:00 UTC your daily XP limit is ${dailyCap}. You can change your name and avatar right away.`));
    mini.body.replaceChildren(card);
    mini.setActions(actions);
    return mini;
  }

  // ---- The list on the Level page -------------------------------------------
  // host stays the same element while the page around it is drawn again.
  function mountLadder(host, api, info) {
    injectCss();
    const { level, thresholds, onWaiting } = info;
    const sign = JSON.stringify([api.accountKey(), level, thresholds.map((row) => row.total), api.frameText()]);
    host.__mkOnWaiting = onWaiting;
    if (host.__mkLadder === sign) return;
    host.__mkLadder = sign;
    const list = node("ol", "mk-lr-ladder"), rows = new Map();
    thresholds.slice(0, 10).forEach((row, index) => {
      const at = Number(row.level || index + 1), li = node("li", `mk-lr-step${at === level ? " is-current" : at > level ? " is-ahead" : ""}`);
      const pic = node("span", "mk-lr-pic"), text = node("div", "mk-lr-text"), side = node("div", "mk-lr-side");
      pic.innerHTML = api.avatar({ level: at, alt: false, hue: null, moving: false }, true);
      const head = node("strong", "", `Level ${at} · ${api.frameLabel({ level: at })}`);
      text.append(head, node("small", "", `${Number(row.total || 0).toLocaleString("en")} XP${at === level ? " · You are here" : ""}`));
      if (REWARDS[at]) text.append(node("span", "mk-lr-what", REWARDS[at][0]));
      li.append(pic, text, side);
      list.append(li);
      rows.set(at, side);
    });
    // On a phone it stands beside the heading, so its name is short there.
    const wear = button("mk-comment-small-btn", document.documentElement.classList.contains("mk-phone") ? "Avatar frame" : "Choose avatar frame", () => api.openFrames());
    wear.setAttribute("aria-label", "Choose avatar frame");
    const foot = node("div", "mk-lr-actions"), note = node("p", "mk-lr-note");
    note.setAttribute("role", "status");
    foot.append(wear);
    host.replaceChildren(note, list, foot);
    const paint = (state) => {
      if (host.__mkLadder !== sign) return;
      note.textContent = "";
      for (const gift of state.gifts) {
        const side = rows.get(gift.level);
        if (!side) continue;
        side.textContent = "";
        if (gift.state === "ready") side.append(button("mk-comment-primary-btn mk-lr-open", "Choose", () => openGift(api, gift, (next) => paint(next))));
        else if (gift.state === "claimed") side.append(node("span", "mk-lr-kept", gift.item.title));
      }
      host.__mkOnWaiting?.(state.waiting);
    };
    const fetchState = (fresh) => load(api, fresh).then(paint, () => {
      if (host.__mkLadder !== sign) return;
      note.textContent = "Your gifts could not load. ";
      note.append(button("mk-comment-small-btn", "Try again", () => { note.textContent = "Loading your gifts…"; fetchState(true); }));
    });
    // Revalidate settled answers on a new mount and share requests still in flight.
    fetchState(!!cache?.state);
  }

  // The card above the list: a gift to choose, or what the next level brings.
  function mountNext(host, api, info) {
    injectCss();
    const { level, toGo, waiting, list } = info, at = waiting ? level : Math.min(10, level + 1);
    const pic = node("span", "mk-lr-pic"), text = node("div", "");
    pic.innerHTML = api.avatar({ level: at, alt: false, hue: null, moving: false }, true);
    if (waiting) {
      text.append(node("strong", "", waiting === 1 ? "A gift is waiting for you" : `${waiting} gifts are waiting for you`), node("p", "", "Pick a Store item. It is yours to keep."));
      host.replaceChildren(pic, text, button("mk-comment-primary-btn mk-lr-open", "Choose", () => list.querySelector(".mk-lr-step .mk-lr-open")?.click()));
    } else if (level < 10) {
      const what = REWARDS[at] ? ` · ${REWARDS[at][0]}` : "";
      text.append(node("strong", "", `${(Math.ceil(toGo * 10) / 10).toLocaleString("en")} XP to Level ${at}`), node("p", "", `New frame: ${api.frameLabel({ level: at })}${what}`));
      host.replaceChildren(pic, text);
    }
    host.hidden = !waiting && level >= 10;
  }

  function injectCss() {
    if (document.getElementById("mk-lr-css")) return;
    const style = node("style");
    style.id = "mk-lr-css";
    style.textContent = `
.mk-lr-note{margin:0;font-size:14px;line-height:1.5;color:var(--wa-muted,var(--md-default-fg-color--light));overflow-wrap:break-word}
.mk-lr-note:empty{display:none}
.mk-lr-modal.mk-lr-modal.mk-account-workspace>.mk-account-editor-panel,.mk-avatar-frame-modal.mk-avatar-frame-modal.mk-account-workspace>.mk-account-editor-panel{width:min(660px,100%)!important}
.mk-lr-modal .mk-levelup-card{display:grid;justify-items:center;text-align:center;gap:8px;padding:4px 4px 2px}
.mk-levelup-card>.mk-levelup-avatar{padding:46px 0 42px}
.mk-levelup-avatar .mk-comment-avatar{width:104px;height:104px;min-width:104px;margin:0;font-size:36px}
.mk-lr-modal .mk-levelup-title{margin:0;font-size:22px;line-height:1.25;font-weight:800}
.mk-lr-reward{width:100%;display:grid;gap:4px;margin-top:8px;padding-top:14px;border-top:1px solid color-mix(in srgb,currentColor 14%,transparent)}
.mk-lr-reward h4{margin:0;font-size:16px;line-height:1.3}
.mk-lr-gift{display:grid;gap:12px;margin-top:10px;min-width:0}
.mk-lr-picks{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}
.mk-lr-pick{display:grid;gap:3px;align-content:start;min-width:0;padding:8px 8px 10px;border:1px solid color-mix(in srgb,currentColor 40%,transparent);border-radius:12px;background:transparent;color:inherit;font:inherit;text-align:start;cursor:pointer}
.mk-lr-pick[aria-pressed="true"]{border-color:var(--wa-link,var(--md-accent-fg-color));box-shadow:0 0 0 2px var(--wa-link,var(--md-accent-fg-color))}
.mk-lr-pick .mk-lr-art{zoom:.8;width:100%;margin-bottom:6px;border-radius:8px;--mks-line:color-mix(in srgb,currentColor 14%,transparent);--mks-tint:color-mix(in srgb,currentColor 5%,transparent)}
.mk-lr-pick b{font-size:14px;line-height:1.3;overflow-wrap:break-word}
.md-typeset .mk-lr-pick small,.mk-lr-pick small{font-size:13px;line-height:1.35;opacity:1;color:var(--wa-muted,var(--md-default-fg-color--light))}
.mk-lr-search{width:100%;min-height:44px;padding:0 14px;border:1px solid color-mix(in srgb,currentColor 40%,transparent);border-radius:10px;background:transparent;color:inherit;font:inherit;font-size:16px}
.mk-lr-actions{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
.mk-lr-actions:empty,.mk-lr-actions[hidden]{display:none}
.mk-lr-actions>button,.mk-lr-gift>.mk-comment-small-btn{min-height:44px;font-size:14px;justify-self:center}
.mk-lr-option{display:grid;gap:6px;justify-items:start}
.mk-levelup-card .mk-lr-option{justify-items:center}
.mk-levelup-card .mk-lr-option>strong{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.mk-lr-option>strong{font-size:14px;line-height:1.3}
.mk-lr-choices{display:flex;flex-wrap:wrap;gap:8px}
.mk-levelup-card .mk-lr-choices{justify-content:center}
.mk-lr-choice{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border:1px solid transparent;border-radius:10px;background:transparent;color:inherit;font:inherit;font-size:14px;line-height:1.25;text-align:start;cursor:pointer}
.mk-lr-choice[aria-pressed="true"]{border-color:var(--wa-link,var(--md-accent-fg-color));box-shadow:inset 0 0 0 1px var(--wa-link,var(--md-accent-fg-color));font-weight:700}
.mk-lr-choice>i{flex:none;width:14px;height:14px;border-radius:50%;background:hsl(var(--mk-ring) 65% 50%)}
.mk-lr-ladder{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:10px}
.mk-lr-ladder>li{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 12px;align-items:center;align-content:start;margin:0;padding:8px 12px;border:1px solid var(--wa-line);border-radius:14px;background:var(--wa-paper)}
.mk-lr-ladder.mk-lr-ladder>li.is-current{border-color:var(--wa-link,var(--md-accent-fg-color));box-shadow:0 0 0 1px var(--wa-link,var(--md-accent-fg-color))}
.mk-lr-pic{padding:16px 18px}
.mk-lr-pic .mk-comment-avatar{width:38px;height:38px;min-width:38px;margin:0;font-size:14px}
.mk-lr-ladder>li.is-ahead .mk-lr-pic{opacity:.5}
.mk-lr-text{display:grid;gap:2px;font-size:14px;line-height:1.4}
.mk-lr-text>strong{font-size:15px;line-height:1.3}
.md-typeset .mk-lr-text>small,.mk-lr-text>small{font-size:13px;opacity:1;color:var(--wa-muted,var(--md-default-fg-color--light))}
.mk-lr-side{grid-column:2/-1;font-size:13px;line-height:1.35}
.mk-lr-side:empty{display:none}
:is(.mk-lr-side,.mk-level-next)>button.mk-lr-open.mk-lr-open{min-height:44px;padding:0 16px;border:1px solid transparent;border-radius:10px;font-size:14px;font-weight:650;background:var(--md-primary-fg-color)!important;color:var(--md-primary-bg-color)!important}
.mk-lr-kept{overflow-wrap:break-word}
.mk-lr-ladder+.mk-lr-note:not(:empty){margin:8px 0}
@media (max-width:460px){
.mk-lr-picks{grid-template-columns:minmax(0,1fr)}
.mk-lr-pick{grid-template-columns:112px minmax(0,1fr);column-gap:12px;align-content:center}
.mk-lr-pick .mk-lr-art{zoom:.56;grid-row:1/4;margin:0}
.mk-lr-pic{padding:14px}
}`;
    document.head.appendChild(style);
  }

  window.MkLevelRewards = { openLevelUp, mountLadder, mountNext, frameOptions };
  window.dispatchEvent(new Event("mk-level-rewards-ready"));
})();
