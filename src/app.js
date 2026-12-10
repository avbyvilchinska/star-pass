/* ================= gate: landing / auth / onboarding ================= */
const LOGO = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR_PATH}"/></svg>`;
function showGate(kind) {
  ui.gate = kind;
  document.getElementById('app').hidden = true;
  document.getElementById('gate').hidden = false;
  renderGate();
  window.scrollTo({ top: 0 });
}
function showApp() {
  document.getElementById('gate').hidden = true;
  document.getElementById('app').hidden = false;
  render();
}
const G_ICON = `<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>`;
function landing() {
  return `<div class="land">
    <nav class="land-nav"><div class="gate-brand">${LOGO}<span>Зоряний шлях</span></div><button class="btn" data-g="auth" data-m="login">Увійти</button></nav>
    <section class="hero"><div>
      <h1>Ким ти хочеш <em>стати?</em></h1>
      <p>Обери свої ролі, постав цілі й плануй тиждень. За кожну справу — зірки, за зірки — винагорода, яку ти сам собі обрав.</p>
      <div class="land-cta"><button class="btn primary big" data-g="auth" data-m="register">Почати безкоштовно</button><button class="btn big" data-g="guest">Спробувати без акаунта</button></div>
      <p class="sub" style="margin-top:12px">+5${STAR} на старт</p></div>
      <div class="hero-demo" aria-hidden="true">
        <div class="mock"><span class="label">Роль</span><div class="mock-t"><span class="sdot" style="background:var(--s1)"></span>Спортсмен</div><p class="sub" style="margin:2px 0 8px">🎯 Пробігти 10 км · до березня</p><div class="bar"><i style="width:60%"></i></div></div>
        <div class="mock"><ul class="tasks"><li class="task done" style="--c:var(--s1)"><span class="chk">${CHECK}</span><div class="tb"><span class="t">Пробіжка 5 км</span></div><span class="chip">2${STAR}</span></li><li class="task" style="--c:var(--s0)"><span class="chk">${CHECK}</span><div class="tb"><span class="t">Розділ з економіки</span></div><span class="chip">2${STAR}</span></li></ul></div>
        <div class="mock"><span class="label">Винагорода</span><div class="mock-t">Кіно з друзями</div><div class="bar"><i style="width:78%"></i></div><div class="row" style="justify-content:space-between;margin-top:8px"><span class="num">31 / 40${STAR}</span><span class="hint">≈ 2 дні</span></div></div>
      </div></section>
    <section class="flow">${[['Роль', 'ким хочеш бути'], ['Ціль', 'що і до коли'], ['Тиждень', 'план справ'], ['Сьогодні', '3 справи'], ['Зірки', 'за кожну'], ['Винагорода', 'твоя']].map(([a, b], i) => `<div><span class="step-n">0${i + 1}</span><b>${a}</b><span class="sub">${b}</span></div>`).join('')}</section>
    <div class="land-cta" style="justify-content:center;margin-top:28px"><button class="btn primary big" data-g="auth" data-m="register">Почати</button><button class="btn big" data-g="guest">Без акаунта</button></div>
    <p class="land-foot">Зоряний шлях</p></div>`;
}
function authView() {
  const m = ui.authMode;
  return `<div class="gate-c"><div class="gate-card stack" style="gap:16px">
    <div class="row" style="justify-content:space-between"><div class="gate-brand">${LOGO}<span>Зоряний шлях</span></div><button class="link" data-g="landing">← Назад</button></div>
    ${m !== 'reset' ? `<button class="btn big g-btn" id="g-btn" data-g="google">${G_ICON}<span>Увійти через Google</span></button>
    <div class="or"><span>або поштою</span></div>
    <div class="auth-tabs" role="tablist"><button class="${m === 'register' ? 'on' : ''}" data-g="mode-auth" data-m="register" role="tab">Реєстрація</button><button class="${m === 'login' ? 'on' : ''}" data-g="mode-auth" data-m="login" role="tab">Вхід</button></div>` : '<h2>Новий пароль</h2>'}
    <form class="stack" style="gap:12px" data-f="auth" novalidate>
      <label class="field auth"><span class="label">Пошта</span><input type="email" id="auth-email" autocomplete="email" inputmode="email" required></label>
      ${m !== 'reset' ? `<label class="field auth"><span class="label">Пароль${m === 'register' ? ' <span class="sub">(від 6 символів)</span>' : ''}</span><span class="pw"><input type="password" id="auth-pass" autocomplete="${m === 'login' ? 'current-password' : 'new-password'}" minlength="6" required><button type="button" class="link" data-g="showpw">показати</button></span></label>` : '<p class="sub" style="margin:0">Надішлемо лист із посиланням.</p>'}
      <p class="err" id="auth-err" role="alert">${esc(ui.authErr)}</p><p class="ok">${esc(ui.authMsg)}</p>
      <button class="btn primary big" type="submit" id="auth-submit">${m === 'login' ? 'Увійти' : m === 'register' ? 'Створити акаунт' : 'Надіслати лист'}</button>
    </form>
    ${m !== 'reset' ? '<button class="link" data-g="guest">Продовжити без акаунта →</button>' : ''}
    ${m === 'login' ? '<button class="link" data-g="mode-auth" data-m="reset">Забув пароль?</button>' : m === 'reset' ? '<button class="link" data-g="mode-auth" data-m="login">← До входу</button>' : ''}
  </div></div>`;
}
const ROLE_PRESETS = ['Студент', 'Спортсмен', 'Друг', 'Професіонал', 'Сімʼянин', 'Творець', 'Здорова людина', 'Читач'];
function startOnboarding() {
  ui.onb = { step: 1, roles: [], roleCustom: '', picks: ['coffee'], custom: '', customCost: 30, tasks: [''], troles: [0], stars: ['easy'] };
  showGate('onboard');
}
function onboardView() {
  const o = ui.onb, dots = `<div class="steps-dots">${[1, 2, 3].map(i => `<i class="${i <= o.step ? 'on' : ''}"></i>`).join('')}</div>`;
  const head = `<div class="row" style="justify-content:space-between"><div class="gate-brand">${LOGO}<span>Зоряний шлях</span></div>${dots}</div>`;
  let body = '';
  if (o.step === 1) {
    const loc = CLOUD && !guest ? readLocal() : null, extra = o.roles.filter(r => !ROLE_PRESETS.includes(r));
    body = `<div><h2>Ким ти хочеш бути?</h2><p class="sub">Обери 1–3 ролі. Решту додаси потім.</p></div>
      <div class="pick roles-pick">${[...ROLE_PRESETS, ...extra].map(r => `<button type="button" class="${o.roles.includes(r) ? 'on' : ''}" data-g="onb-role" data-k="${esc(r)}"><span>${esc(r)}</span></button>`).join('')}</div>
      <form class="row" data-g-form="onb-role-add" style="flex-wrap:nowrap"><input type="text" id="onb-role-c" placeholder="Своя роль" maxlength="40" style="flex:1;min-width:0" aria-label="Своя роль"><button class="btn" type="submit">+</button></form>
      <div class="row" style="justify-content:flex-end"><button class="btn primary big" data-g="onb-next" ${o.roles.length ? '' : 'disabled'}>Далі</button></div>
      <div class="row" style="gap:16px">${loc && (loc.tasks.length || loc.rewards.length) ? '<button class="link" data-g="onb-local">Перенести прогрес з цього браузера</button>' : ''}<label class="link" for="onb-file">Відновити з копії</label><input type="file" id="onb-file" accept="application/json,.json" hidden></div>
      <p class="err" id="onb-err"></p>`;
  } else if (o.step === 2) {
    body = `<div><h2>Що тебе порадує?</h2><p class="sub">Твоя винагорода за зірки. Ціни зміниш пізніше.</p></div>
      <div class="pick">${REWARD_PRESETS.map(r => `<button type="button" class="${o.picks.includes(r.key) ? 'on' : ''}" data-g="onb-pick" data-k="${r.key}"><span>${r.name}</span><span class="price">${r.cost}${STAR}</span></button>`).join('')}</div>
      <div class="row" style="flex-wrap:nowrap"><input type="text" id="onb-custom" placeholder="Своя" value="${esc(o.custom)}" style="flex:1;min-width:0" aria-label="Своя винагорода"><input type="number" id="onb-custom-cost" value="${o.customCost}" min="1" max="9999" aria-label="Ціна"><span>${STAR}</span></div>
      <div class="row" style="justify-content:space-between"><button class="btn ghost" data-g="onb-back">Назад</button><button class="btn primary big" data-g="onb-next">Далі</button></div>`;
  } else {
    const ph = ['Пробіжка 20 хв', '10 сторінок книги', 'Розібрати конспект'];
    body = `<div><h2>Справи на сьогодні</h2><p class="sub">Почни хоча б з однієї. Решту додаси тут або потім.</p></div>
      <div class="stack" style="gap:10px">${o.tasks.map((_, i) => `<div class="onb-task"><input type="text" id="onb-t${i}" value="${esc(o.tasks[i])}" placeholder="${ph[i % 3]}" aria-label="Справа ${i + 1}">
        <div class="row" style="gap:6px;flex-wrap:nowrap"><select id="onb-r${i}" aria-label="Роль">${o.roles.map((r, k) => `<option value="${k}" ${k === (o.troles[i] || 0) ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select>
        <select id="onb-s${i}" aria-label="Складність">${Object.entries(DIFF).map(([k, d]) => `<option value="${k}" ${k === ((o.stars || [])[i] || 'easy') ? 'selected' : ''}>${d.name} · ${d.stars}${STAR}</option>`).join('')}</select></div></div>`).join('')}${o.tasks.length < 7 ? `<button type="button" class="btn ghost" data-g="onb-task-add" style="align-self:flex-start">+ Додати ще справу</button>` : ''}</div>
      <p class="err" id="onb-err"></p>
      <div class="row" style="justify-content:space-between"><button class="btn ghost" data-g="onb-back">Назад</button><button class="btn star big" data-g="onb-finish">Почати · +5${STAR}</button></div>`;
  }
  return `<div class="gate-c"><div class="gate-card wide stack" style="gap:18px">${head}${body}</div></div>`;
}
function renderGate() {
  const g = document.getElementById('gate');
  if (ui.gate === 'loading') { g.innerHTML = `<div class="gate-c"><div class="gate-card"><div class="gate-brand">${LOGO}<span>Зоряний шлях</span></div><p class="sub">Завантаження…</p></div></div>`; return; }
  if (ui.gate === 'error') { g.innerHTML = `<div class="gate-c"><div class="gate-card stack" style="gap:14px"><div class="gate-brand">${LOGO}<span>Зоряний шлях</span></div><h2>Не вдалося відкрити акаунт</h2><p class="err">${esc(ui.authErr)}</p><div class="row"><button class="btn primary" data-g="retry">Спробувати ще</button><button class="btn ghost" data-g="logout">Вийти</button></div></div></div>`; return; }
  if (ui.gate === 'landing') { g.innerHTML = landing(); return; }
  if (ui.gate === 'auth') {
    g.innerHTML = authView();
    const em = document.getElementById('auth-email');
    if (em) { em.value = ui.lastEmail || ''; (em.value ? document.getElementById('auth-pass') || em : em).focus(); }
    return;
  }
  if (ui.gate === 'onboard') g.innerHTML = onboardView();
}
function saveOnbInputs() {
  const o = ui.onb, v = id => document.getElementById(id);
  if (v('onb-custom')) { o.custom = v('onb-custom').value.trim(); o.customCost = Math.max(1, parseInt(v('onb-custom-cost').value, 10) || 30); }
  if (v('onb-t0')) { const n = o.tasks.map((_, i) => i); o.tasks = n.map(i => v('onb-t' + i).value.trim()); o.stars = n.map(i => v('onb-s' + i).value); o.troles = n.map(i => +v('onb-r' + i).value || 0); }
}
function finishOnboarding() {
  saveOnbInputs();
  const o = ui.onb, T = today();
  if (!o.tasks.some(Boolean)) { document.getElementById('onb-err').textContent = 'Додай хоча б одну справу.'; return; }
  const s = emptyState();
  s.mode = 'basic'; s.onboarded = true; s.welcome = 5; s.joinedAt = T;
  s.roles = o.roles.map((name, i) => ({ id: uid(), name, desc: '', goal: '', c: i % 8, createdAt: T }));
  o.picks.forEach(k => { const r = REWARD_PRESETS.find(x => x.key === k); if (r) s.rewards.push({ id: uid(), name: r.name, cost: r.cost, createdAt: T, lockedUntil: addDays(T, 7) }); });
  if (o.custom) s.rewards.unshift({ id: uid(), name: o.custom, cost: o.customCost, createdAt: T, lockedUntil: addDays(T, 7) });
  s.mainReward = s.rewards[0] ? s.rewards[0].id : null;
  state = s;
  o.tasks.forEach((text, i) => {
    if (!text) return;
    const d = DIFF[o.stars[i]] ? o.stars[i] : 'easy', r = s.roles[o.troles[i] || 0];
    state.tasks.push(newTask({ text, day: T, diff: d, stars: DIFF[d].stars, role: r ? r.id : null }));
  });
  ui.onb = null; ui.tab = 'today';
  lastSaved = null; loaded = true; flush();
  startApp(false);
  openWelcome();
}
function adoptState(s) {
  state = migrate(s).s; state.onboarded = true; if (!state.welcome) state.welcome = 5;
  lastSaved = null; loaded = true;
  if (!state.mode) state.mode = 'basic';
  flush(); startApp(false);
}
function startApp(changed) {
  loaded = true;
  if (!state.mode) { state.mode = 'basic'; changed = true; }
  watchRemote();
  showApp();
  setSave(isLocal() ? 'Лише в цьому браузері' : pending ? 'Зберігаю…' : 'Збережено');
  if (changed) persist();
  const p = checkInactivity();
  if (p) { render(); openPenalty(p); }
  else if (ui.justRegistered) { ui.justRegistered = false; toast('Лист для підтвердження пошти надіслано. Перевір і «Спам».'); }
}

/* ================= drag & drop (pointer-based: works with mouse and touch) ================= */
let drag = null, autoRaf = null, suppressClick = false;
function colTarget(col, clientY, offY) {
  const r = col.getBoundingClientRect(), row = r.height / (CAL_END - CAL_START);
  let mins = CAL_START * 60 + Math.round(((clientY - offY - r.top) / row) * 2) * 30;
  return Math.max(CAL_START * 60, Math.min(CAL_END * 60 - 30, mins));
}
function clearDropUI() {
  document.querySelectorAll('.drop-prev').forEach(x => x.remove());
  document.querySelectorAll('.hover').forEach(x => x.classList.remove('hover'));
}
function startDrag(e) {
  drag.started = true;
  const r = drag.el.getBoundingClientRect();
  drag.offY = drag.el.classList.contains('ev') ? Math.min(e.clientY - r.top, 20) : 0;
  const g = document.createElement('div');
  g.className = 'ctask drag-ghost'; g.style.setProperty('--c', drag.el.style.getPropertyValue('--c'));
  const t = state.tasks.find(x => x.id === drag.id);
  g.innerHTML = `<span class="t">${esc(t ? t.text : '')}</span>`;
  document.body.appendChild(g); drag.ghost = g;
  drag.el.classList.add('dragging'); document.body.classList.add('is-dragging');
  const loop = () => {
    if (!drag || !drag.started) return;
    const sc = document.getElementById('cal-scroll');
    if (sc) { const r2 = sc.getBoundingClientRect(); if (drag.x < r2.left + 40) sc.scrollLeft -= 12; else if (drag.x > r2.right - 40) sc.scrollLeft += 12; }
    if (drag.y < 70) window.scrollBy(0, -12); else if (drag.y > innerHeight - 70) window.scrollBy(0, 12);
    autoRaf = requestAnimationFrame(loop);
  };
  autoRaf = requestAnimationFrame(loop);
}
function moveDrag(e) {
  drag.x = e.clientX; drag.y = e.clientY;
  drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
  clearDropUI();
  const hit = document.elementFromPoint(e.clientX, e.clientY);
  const zone = hit && hit.closest('[data-drop]');
  drag.target = null;
  if (!zone) return;
  if (zone.dataset.drop === 'col') {
    const mins = colTarget(zone, e.clientY, drag.offY);
    const t = state.tasks.find(x => x.id === drag.id), dur = (t && t.dur) || 60;
    const p = document.createElement('div');
    p.className = 'drop-prev';
    p.style.top = `calc(${(mins - CAL_START * 60) / 60} * var(--row))`; p.style.height = `calc(${dur / 60} * var(--row) - 2px)`;
    p.textContent = fmtHM(mins);
    zone.appendChild(p);
    drag.target = { type: 'col', day: zone.dataset.day, mins };
  } else { zone.classList.add('hover'); drag.target = { type: zone.dataset.drop, day: zone.dataset.day || null }; }
}
function endDrag() {
  cancelAnimationFrame(autoRaf);
  const t = state.tasks.find(x => x.id === drag.id), tg = drag.target;
  drag.ghost.remove(); drag.el.classList.remove('dragging'); document.body.classList.remove('is-dragging'); clearDropUI();
  suppressClick = true; setTimeout(() => { suppressClick = false; }, 50);
  if (!t || !tg) return;
  if (tg.type === 'col') { t.day = tg.day; t.time = fmtHM(tg.mins); t.week = weekOf(tg.day); t.dur = t.dur || 60; }
  else if (tg.type === 'allday') { t.day = tg.day; t.time = null; t.week = weekOf(tg.day); }
  else if (tg.type === 'pool') { t.day = null; t.time = null; t.week = ui.week; }
  commit();
}
document.addEventListener('pointerdown', e => {
  if (e.button > 0 || document.getElementById('app').hidden) return;
  if (e.target.closest('.hev')) return; // регулярна справа в календарі — звичайний клік
  const el = e.target.closest('.drag'), col = !el && e.target.closest('.cal-col');
  if (el) drag = { id: el.dataset.id, el, x0: e.clientX, y0: e.clientY, started: false };
  else if (col) drag = { col, x0: e.clientX, y0: e.clientY, started: false };
});
document.addEventListener('pointermove', e => {
  if (!drag) return;
  if (!drag.started) {
    if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return;
    if (!drag.el) { drag = null; return; } // moving on empty grid = scroll, not a tap
    startDrag(e);
  }
  moveDrag(e); e.preventDefault();
}, { passive: false });
document.addEventListener('pointerup', e => {
  if (!drag) return;
  const d = drag; drag = null;
  if (d.started) { drag = d; endDrag(); drag = null; return; }
  suppressClick = true; setTimeout(() => { suppressClick = false; }, 50);
  if (d.el) openTaskSheet(d.id);
  else if (d.col) openQuickAdd(d.col.dataset.day, colTarget(d.col, e.clientY, 0));
});
document.addEventListener('pointercancel', () => {
  if (drag && drag.started) { cancelAnimationFrame(autoRaf); drag.ghost.remove(); drag.el.classList.remove('dragging'); document.body.classList.remove('is-dragging'); clearDropUI(); }
  drag = null;
});

/* ================= feedback ================= */
function burst(el, n) {
  if (!el || n <= 0) return;
  const r = el.getBoundingClientRect(), b = document.createElement('span');
  b.className = 'burst'; b.innerHTML = `${STAR_SVG}<b>+${n}</b>`;
  b.style.left = (r.left + r.width / 2) + 'px'; b.style.top = (r.top + r.height / 2) + 'px';
  document.body.appendChild(b); setTimeout(() => b.remove(), 900);
  const w = document.querySelector('.wallet'); if (w) { w.classList.remove('bump'); void w.offsetWidth; w.classList.add('bump'); }
}
function arm(key) {
  if (ui.armed[key]) { delete ui.armed[key]; return true; }
  ui.armed = { [key]: true };
  setTimeout(() => { if (ui.armed[key]) { delete ui.armed[key]; render(); } }, 4000);
  render(); return false;
}
function afterDone(wasCredited) {
  const now = calc();
  if (!wasCredited && now.todayCredited) toast(`День зараховано! +${isMinimal(today()) ? 1 : 2}${STAR} і вогник горить. Відкрий зірку дня`);
}

/* ================= import helpers ================= */
function parsePlan(text) {
  const out = []; let cur = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim(); if (!line) continue;
    const head = line.match(/^\d+[.)]\s*(.+?)\s*\+?\s*$/) || line.match(/^(.+?):\s*$/);
    if (head) { cur = { name: head[1].trim(), tasks: [] }; out.push(cur); continue; }
    if (!cur) continue;
    line.split(/\s\+\s|\s\+$/).map(s => s.trim()).filter(Boolean).forEach(t => cur.tasks.push(t));
  }
  return out;
}
const norm = s => s.toLowerCase().replace(/[^a-zа-яіїєґ0-9]/gi, '');
function findRole(name) { const n = norm(name), rs = state.roles || []; return rs.find(s => norm(s.name) === n) || rs.find(s => { const m = norm(s.name); return m.startsWith(n.slice(0, 4)) || n.startsWith(m.slice(0, 4)); }); }
function readFile(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => { try { const s = JSON.parse(r.result); if (!s || !Array.isArray(s.tasks) || !Array.isArray(s.rewards)) throw 0; res(migrate(s).s); } catch (e) { rej(new Error('Це не схоже на резервну копію Зоряного шляху.')); } };
    r.onerror = () => rej(new Error('Не вдалося прочитати файл.'));
    r.readAsText(file);
  });
}
function exportBackup() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'zoryanyi-shlyakh-' + today() + '.json';
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/* ================= events ================= */
document.getElementById('tabs').addEventListener('click', e => {
  const b = e.target.closest('[data-tab]'); if (!b) return;
  ui.role = null; ui.editRole = null;
  goTab(b.dataset.tab);
});
function goTab(t) { ui.tab = t; ui.armed = {}; ui.editPrice = null; try { localStorage.setItem(LKEY + ':tab', t); } catch (er) {} render(); window.scrollTo({ top: 0 }); }

document.addEventListener('click', async e => {
  if (e.target.closest('[data-sheet-close]')) { closeSheet(); return; }
  const g = e.target.closest('[data-g]');
  if (g) {
    const k = g.dataset.g;
    if (k === 'auth' || k === 'mode-auth') { ui.authMode = g.dataset.m; ui.authErr = ''; ui.authMsg = ''; const em = document.getElementById('auth-email'); if (em) ui.lastEmail = em.value.trim(); showGate('auth'); }
    else if (k === 'landing') showGate('landing');
    else if (k === 'guest') { setGuest(true); enterLocal(); }
    else if (k === 'google') { ui.authErr = ''; await googleSignIn(); }
    else if (k === 'showpw') { const p = document.getElementById('auth-pass'); p.type = p.type === 'password' ? 'text' : 'password'; g.textContent = p.type === 'password' ? 'показати' : 'сховати'; }
    else if (k === 'logout') { if (fb) fb.auth.signOut(fb.au); }
    else if (k === 'retry') { ui.authErr = ''; try { await openAccount(); } catch (er) { ui.authErr = authError(er); showGate('error'); } }
    else if (k === 'onb-next') {
      const o = ui.onb; saveOnbInputs();
      if (o.step === 1 && !o.roles.length) { toast('Обери хоча б одну роль'); return; }
      if (o.step === 2 && !o.picks.length && !o.custom) { toast('Обери хоча б одну винагороду'); return; }
      o.step++; renderGate();
    }
    else if (k === 'onb-task-add') { saveOnbInputs(); const o = ui.onb; o.tasks.push(''); o.stars.push('easy'); o.troles.push(o.troles[0] || 0); renderGate(); const el = document.getElementById('onb-t' + (o.tasks.length - 1)); if (el) el.focus(); }
    else if (k === 'onb-back') { saveOnbInputs(); ui.onb.step--; renderGate(); }
    else if (k === 'onb-pick') { saveOnbInputs(); const o = ui.onb, i = o.picks.indexOf(g.dataset.k); if (i >= 0) o.picks.splice(i, 1); else if (o.picks.length < 3) o.picks.push(g.dataset.k); else toast('Максимум 3 — решту додаси потім'); renderGate(); }
    else if (k === 'onb-role') { const o = ui.onb, r = g.dataset.k, i = o.roles.indexOf(r); if (i >= 0) o.roles.splice(i, 1); else if (o.roles.length < 3) o.roles.push(r); else toast('Максимум 3 — решту додаси потім'); renderGate(); }
    else if (k === 'onb-finish') finishOnboarding();
    else if (k === 'onb-local') adoptState(readLocal());
    return;
  }
  const b = e.target.closest('[data-a]');
  if (!b) return;
  const a = b.dataset.a, id = b.dataset.id;
  if (!loaded) return;
  const task = id && state.tasks.find(t => t.id === id);
  const T = today();
  switch (a) {
    case 'task': {
      const was = C.todayCredited;
      task.done = !task.done; task.doneAt = task.done ? T : null;
      if (task.done) { burst(b, task.stars); if (!task.day) { task.day = T; task.week = weekOf(T); } }
      commit(); if (task.done) afterDone(was); return;
    }
    case 'stars': { const seq = [1, 2, 3, 5, 10]; task.stars = seq[(seq.indexOf(task.stars) + 1) % seq.length]; return commit(); }
    case 'edit': return openTaskSheet(id);
    case 'day-hist': return openDayHistory(b.dataset.d);
    case 'settoday': task.day = T; task.week = weekOf(T); return commit();
    case 'go': return goTab(b.dataset.tab);
    case 'role-new': return openRoleSheet();
    case 'roles-span': ui.rolesSpan = b.dataset.s; return render();
    case 'fab': { const T0 = today(); return openQuickAdd(ui.tab === 'week' && ui.week !== weekOf(T0) ? ui.week : T0, null); }
    case 'goals-table': return openGoalsTable();
    case 'gt-open': closeSheet(); { const g = goalById(id); if (!g) return; ui.tab = 'roles'; ui.role = g.role; ui.editRole = null; render(); window.scrollTo({ top: 0 }); return; }
    case 'goal-open': { const g = goalById(id); if (!g) return; ui.tab = 'roles'; ui.role = g.role; ui.editRole = null; render(); window.scrollTo({ top: 0 }); return; }
    case 'goal-new-any': { const rs = state.roles || []; if (!rs.length) { toast('Спершу створи роль — ціль належить ролі'); return goTab('roles'); } return openGoalSheet(null, rs.length === 1 ? rs[0].id : null); }
    case 'rw-add': ui.rwAdd = !ui.rwAdd; return render(ui.rwAdd ? 'rw-name' : null);
    case 'rw-open': ui.rwOpen = ui.rwOpen === id ? null : id; ui.editPrice = null; return render();
    case 'pick-emoji': { const inp = document.getElementById(b.dataset.for); if (inp) inp.value = b.dataset.e; b.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); return; }
    case 'hide-prof-tip': state.profileTipHidden = true; return commit();
    case 'acct': return goTab('profile');
    case 'lucky': {
      if (!C.todayCredited || state.lucky[T]) return;
      const n = [1, 1, 1, 1, 1, 1, 2, 2, 2, 3][Math.floor(Math.random() * 10)];
      state.lucky[T] = n; burst(b, n); commit(); return;
    }
    case 'repair': { if (repairState() !== 'ready') return; state.repairs[addDays(T, -1)] = true; commit(); toast('Вогник повернувся — серія триває'); return; }
    case 'buy': {
      const r = state.rewards.find(x => x.id === id);
      if (!r || C.balance < r.cost) return;
      if (ui.tab !== 'rewards' || arm(id)) {
        const p = { id: uid(), rewardId: r.id, name: r.name, cost: r.cost, date: T };
        state.purchases.push(p); ui.armed = {}; commit(); openPurchase(p);
      }
      return;
    }
    case 'share': { const p = state.purchases.find(x => x.id === id); if (p) { if (!p.stat) openPurchase(p); shareCard(p); } return; }
    case 'main': state.mainReward = id; commit(); toast('Головну винагороду змінено'); return;
    case 'price-edit': ui.editPrice = ui.editPrice === id ? null : id; render('price-' + id); return;
    case 'price-cancel': ui.editPrice = null; render(); return;
    case 'delrw': if (arm('d' + id)) { state.rewards = state.rewards.filter(r => r.id !== id); if (state.mainReward === id) state.mainReward = null; commit(); } return;
    case 'delbuy': state.purchases = state.purchases.filter(p => p.id !== id); return commit();
    case 'wk': ui.week = addDays(ui.week, +b.dataset.d); return render();
    case 'wk0': ui.week = weekOf(T); return render();
    case 'chday': { const c = state.challenges.find(x => x.id === id), d = b.dataset.d; if (c.checks[d]) delete c.checks[d]; else { c.checks[d] = true; burst(b, c.stars); } return commit(); }
    case 'delch': if (arm(id)) { state.challenges = state.challenges.filter(c => c.id !== id); commit(); } return;
    case 'minimal': return openMinimal();
    case 'minimal-on': {
      const n = +b.dataset.n || 3;
      state.minimal = state.minimal.filter(p => p.to < T);
      state.minimal.push({ from: T, to: addDays(T, n - 1) });
      closeSheet(); commit(); toast(`Мінімальний план до ${fmtShort(addDays(T, n - 1))}: денна мета — 1 справа`); return;
    }
    case 'minimal-off': state.minimal = state.minimal.map(p => (T >= p.from && T <= p.to) ? { ...p, to: addDays(T, -1) } : p).filter(p => p.to >= p.from); commit(); toast('Мінімальний план вимкнено'); return;
    case 'set-mode': if (state.mode !== b.dataset.m) { state.mode = b.dataset.m; commit(); toast(state.mode === 'hard' ? 'Режим: важкий — тільки ти і твоя дисципліна' : 'Режим: базовий'); } return;
    case 'verify': try { await fb.auth.sendEmailVerification(account); toast('Лист надіслано на ' + account.email); } catch (er) { toast(authError(er)); } return;
    case 'pwreset': try { await fb.auth.sendPasswordResetEmail(fb.au, account.email); toast('Посилання для зміни пароля надіслано на ' + account.email); } catch (er) { toast(authError(er)); } return;
    case 'guest-signup': if (saveTimer) flush(); loaded = false; ui.fromGuest = true; setGuest(false); ui.authMode = 'register'; ui.authErr = ''; ui.authMsg = ''; ui.tab = 'today'; showGate('auth'); return;
    case 'guest-exit': if (saveTimer) flush(); loaded = false; setGuest(false); ui.tab = 'today'; state = emptyState(); showGate('landing'); return;
    case 'logout': if (saveTimer) flush(); ui.tab = 'today'; await fb.auth.signOut(fb.au); return;
    case 'export': return exportBackup();
    case 'imp-yes': state = ui.pendingImport; state.onboarded = true; if (!state.mode) state.mode = 'basic'; ui.pendingImport = null; commit(); toast('Дані відновлено з файлу'); return;
    case 'imp-no': ui.pendingImport = null; return render();
    case 'import-local': { const l = readLocal(); if (l) { ui.pendingImport = l; render(); } return; }
    case 'doimport': {
      const blocks = parsePlan(document.getElementById('import-text').value); let n = 0;
      for (const bl of blocks) {
        let s = findRole(bl.name);
        if (!s) { s = { id: uid(), name: bl.name.replace(/^./, c => c.toUpperCase()), desc: '', goal: '', c: state.roles.length % 8, createdAt: T }; state.roles.push(s); }
        for (const text of bl.tasks) { state.tasks.push(newTask({ text, week: weekOf(T), role: s.id })); n++; }
      }
      if (!n) { document.getElementById('import-msg').textContent = 'Не знайшов жодної справи. Назви блоків мають бути пронумеровані: «1. Книги».'; return; }
      commit(); toast(`Додано ${n} ${plural(n, 'справу', 'справи', 'справ')} у план тижня — розклади їх у календарі`); return;
    }
    case 'reset': if (arm('reset')) { const m = state.mode; state = emptyState(); state.mode = m; state.onboarded = true; commit(); } return;
    case 'g-connect': return gConnect();
    case 'g-sync': gBusy = {}; return gSync(true);
    case 'g-off': return gDisconnect(false);
    case 'g-off-del': if (arm('gdel')) gDisconnect(true); return;
    case 'group': ui.group = b.dataset.g2; return render();
    case 'carry': { const W = weekOf(T), list = leftovers(); list.forEach(x => moveToWeek(x, W)); ui.week = W; commit(); toast(`Перенесено ${list.length} ${plural(list.length, 'справу', 'справи', 'справ')} у цей тиждень — обери їм дні`); return; }
    case 'carry-week': { const W = weekOf(T), list = state.tasks.filter(x => x.week === b.dataset.w && !x.done && !x.bonus); list.forEach(x => moveToWeek(x, W)); ui.week = W; commit(); toast(`Перенесено ${list.length} ${plural(list.length, 'справу', 'справи', 'справ')} у поточний тиждень`); return; }
    case 'carry-later': state.carrySeen = weekOf(T); return commit();
    case 'carry-one': {
      if (!task) return;
      const W = weekOf(T); let nw = addDays(task.week, 7); if (nw < W) nw = W;
      moveToWeek(task, nw); closeSheet(); commit(); toast(`«${task.text}» — перенесено на тиждень ${fmtRange(nw)}`); return;
    }
    case 'setday': if (task) { task.day = b.dataset.d; task.week = weekOf(b.dataset.d); commit(); } return;
    case 'topool': if (task) { task.day = null; task.time = null; commit(); } return;
    case 'ch-new': return openChallengeSheet();
    case 'habit-new': return openHabitSheet(null);
    case 'habit-edit': return openHabitSheet(id);
    case 'hab-cal': return openHabitDay(id, b.dataset.d);
    case 'habit-del': {
      const h = state.habits.find(x => x.id === id); if (!h) return;
      if (!arm('hd' + id)) { openHabitSheet(id); return; }
      if (Object.keys(state.habitLog[id] || {}).length) { h.archived = true; toast('Справу прибрано з плану. Історія і зароблені зірки збереглись'); }
      else { state.habits = state.habits.filter(x => x.id !== id); delete state.habitLog[id]; }
      closeSheet(); return commit();
    }
    case 'habit': {
      const h = state.habits.find(x => x.id === id), d = b.dataset.d;
      if (!h || h.archived || !d || d > T || d < h.createdAt || !hcfg(h, weekOf(d)).days.includes(parse(d).getDay())) return;
      const log = state.habitLog[h.id] = state.habitLog[h.id] || {}, w = weekOf(d), before = habitWeek(h, w).ok;
      if (log[d]) delete log[d]; else log[d] = 1;
      if (b.closest('#sheet')) closeSheet();
      const after = habitWeek(h, w);
      if (!before && after.ok) { burst(b, after.c.stars); toast(`Норму тижня виконано: +${after.c.stars}${STAR} за «${h.text}»`); }
      else if (before && !after.ok) toast(`Норма тижня вже не виконана — ${after.c.stars}${STAR} знято`);
      return commit();
    }
    case 'role-open': ui.role = id; ui.editRole = null; render(); window.scrollTo({ top: 0 }); return;
    case 'role-back': ui.role = null; ui.editRole = null; return render();
    case 'role-edit': ui.editRole = ui.editRole ? null : id; return render();
    case 'goal-new': return openGoalSheet(null, b.dataset.role);
    case 'goal-edit': return openGoalSheet(id);
    case 'gl-kind': { const k = b.dataset.k, f = b.closest('form'); f.querySelector('#gl-kind').value = k; f.querySelectorAll('[data-a=gl-kind]').forEach(x => x.classList.toggle('on', x === b)); f.querySelectorAll('.gl-kd').forEach(x => { x.hidden = x.dataset.k !== k; }); if (k === 'parts') { const n = f.querySelector('.gp-name'); if (n && !n.value) n.focus(); } return; }
    case 'gp-add': { const ed = document.getElementById('gp-ed'); ed.insertAdjacentHTML('beforeend', gpRow({})); ed.lastElementChild.querySelector('.gp-name').focus(); return; }
    case 'gp-del': { const row = b.closest('.gp-row'), ed = row.parentElement; if (ed.children.length > 1) row.remove(); else { row.querySelectorAll('input').forEach(x => { x.value = ''; }); } return; }
    case 'part-inc': case 'part-dec': { const g = goalById(id), x = g && (g.parts || []).find(y => y.id === b.dataset.p); if (!x) return;
      x.done = Math.max(0, Math.min(x.target, (x.done || 0) + (a === 'part-inc' ? 1 : -1))); commit();
      if (a === 'part-inc' && goalProg(g).reached) toast('Усі підцілі виконано — познач ціль досягнутою'); return; }
    case 'plan-toggle': { const g = goalById(id); if (!g) return; const k = (g.plan || []).length ? 'planShut' : 'planOpen'; ui[k] = ui[k] || {}; ui[k][id] = !ui[k][id]; render((g.plan || []).length ? null : 'pl-' + id); return; }
    case 'plan-step': { const g = goalById(id), x = g && (g.plan || []).find(y => y.id === b.dataset.s); if (!x) return; x.done = !x.done; commit();
      if (x.done && g.plan.every(y => y.done)) toast('Усі кроки плану зроблено. Якщо ціль досягнута, познач її'); return; }
    case 'plan-del': { const g = goalById(id); if (!g) return; g.plan = (g.plan || []).filter(y => y.id !== b.dataset.s); commit(); return; }
    case 'goal-task': { const g = goalById(id); if (!g) return; return openQuickAdd(today(), null, { role: g.role, goal: g.id }); }
    case 'goal-preset': { const el = document.getElementById('gl-deadline'); if (el) el.value = b.dataset.d; return; }
    case 'goal-done': { const g = goalById(id); if (!g) return; g.doneAt = T; g.closed = false; commit(); openGoalWon(g); return; }
    case 'goal-undo': { const g = goalById(id); if (g) { g.doneAt = null; commit(); } return; }
    case 'goal-close': { const g = goalById(id); if (g) { g.closed = true; commit(); toast('Ціль закрито. Вона лишилась в історії ролі'); } return; }
    case 'goal-reopen': { const g = goalById(id); if (g) { g.closed = false; commit(); } return; }
    case 'goal-del': {
      if (!arm('gd' + id)) { openGoalSheet(id); return; }
      state.goals = state.goals.filter(g => g.id !== id); state.tasks.forEach(t => { if (t.goal === id) t.goal = null; });
      closeSheet(); return commit();
    }
    case 'role-del': if (arm('rd' + id)) {
      state.goals = state.goals.filter(g => g.role !== id); state.tasks.forEach(t => { if (t.goal && !goalById(t.goal)) t.goal = null; });
      state.roles = state.roles.filter(r => r.id !== id);
      state.tasks.forEach(t => { if (t.role === id) t.role = null; }); state.habits.forEach(h => { if (h.role === id) h.role = null; });
      ui.role = null; commit(); toast('Роль видалено. Справи залишились');
    } return;
    case 'sheet-del': state.tasks = state.tasks.filter(t => t.id !== id); closeSheet(); return commit();
  }
});

document.addEventListener('input', e => { const f = e.target.closest && e.target.closest('.addf'); if (f && (e.target.matches('input[type=text],textarea'))) f.classList.toggle('has-text', !!e.target.value.trim()); });
document.addEventListener('submit', e => {
  if (e.target.dataset.gForm === 'onb-role-add') {
    e.preventDefault(); const o = ui.onb, el = document.getElementById('onb-role-c'), r = el.value.trim().slice(0, 40);
    if (r && !o.roles.includes(r)) { if (o.roles.length >= 3) toast('Максимум 3 — решту додаси потім'); else o.roles.push(r); }
    renderGate(); return;
  }
  const f = e.target.closest('[data-f]'); if (!f) return;
  e.preventDefault();
  if (f.dataset.f === 'auth') { submitAuth(); return; }
  if (!loaded) return;
  const T = today();
  const val = id => { const el = document.getElementById(id); return el ? el.value.trim() : ''; };
  const num = (id, d) => { const n = parseInt(document.getElementById(id).value, 10); return isNaN(n) ? d : Math.max(0, n); };
  switch (f.dataset.f) {
    case 'plan-add': { const g = goalById(f.dataset.id), el = f.querySelector('input'), text = el ? el.value.trim().slice(0, 100) : ''; if (!g || !text) return;
      (g.plan = g.plan || []).push({ id: uid(), text, done: false }); persist(); render('pl-' + g.id); return; }
    case 'addtoday': { const text = val('today-text'); if (!text) return; state.tasks.push(newTask({ text, day: T, ...readStars('today-stars'), ...readTags('today') })); persist(); render('today-text'); return; }
    case 'addplan': {
      const k = f.dataset.key, id = 'ap-' + k, text = val(id); if (!text) return;
      const tg = readTags(id), day = f.dataset.day || null, role = f.dataset.role || tg.role;
      state.tasks.push(newTask({ text, day, week: day ? weekOf(day) : (k === 'role' ? weekOf(T) : ui.week), ...readStars(id + '-stars'), role, goal: readGoal(id, role) }));
      persist(); render(id); return;
    }
    case 'nb': {
      const lines = document.getElementById('nb-text').value.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
      if (!lines.length) { document.getElementById('nb-text').focus(); return; }
      const st = readStars('nb-stars'), tg = readTags('nb'), role = tg.role, goal = tg.goal; ui.nbRole = role; ui.nbGoal = goal;
      let n = 0, placed = 0;
      for (let line of lines) {
        let day = null;
        const m = line.match(/^(пн|вт|ср|чт|пт|сб|нд)\.?(?:\s*[:\-–—]\s*|\s+)(.+)$/i);
        if (m) { day = addDays(ui.week, DAY_PREFIX[m[1].toLowerCase()]); line = m[2].trim(); placed++; }
        line = line.replace(/^(\d+[.)]|[-–—•*])\s*/, ''); if (!line) continue;
        state.tasks.push(newTask({ text: line, day, week: ui.week, ...st, role, goal })); n++;
      }
      persist(); render('nb-text');
      if (n > 1) toast(`Записано ${n} ${plural(n, 'справу', 'справи', 'справ')}${placed ? `, з них ${placed} одразу в розклад` : ''}`);
      return;
    }
    case 'habit': {
      const text = val('hb-text'); if (!text) { document.getElementById('hb-text').focus(); return; }
      const days = readDays('hb'); if (!days.length) { toast('Обери хоча б один день'); return; }
      const target = Math.min(days.length, Math.max(1, +document.getElementById('hb-target').value || days.length));
      const cfg = { from: weekOf(T), days, target, stars: readHabitStars('hb-stars') }, tg = readTags('hb');
      const h = f.dataset.id && state.habits.find(x => x.id === f.dataset.id);
      const time = document.getElementById('hb-time').value || null, dur = +document.getElementById('hb-dur').value || 30;
      if (h) { h.text = text; h.role = tg.role; h.time = time; h.dur = dur; h.hist = h.hist.filter(x => x.from < cfg.from); h.hist.push(cfg); }
      else state.habits.push({ id: uid(), text, role: tg.role, time, dur, createdAt: T, archived: false, hist: [cfg] });
      closeSheet(); commit(); toast(h ? 'Збережено' : `Додано: «${text}» — ${target} ${plural(target, 'раз', 'рази', 'разів')} на тиждень, ${cfg.stars}${STAR} за норму`); return;
    }
    case 'goal': {
      const title = val('gl-title'); if (!title) { document.getElementById('gl-title').focus(); return; }
      const deadline = document.getElementById('gl-deadline').value || endOfMonth(T), kind = document.getElementById('gl-kind').value, old = f.dataset.id ? goalById(f.dataset.id) : null;
      const data = { title, deadline, reward: val('gl-reward'), kind, parts: [] };
      if (kind === 'parts') {
        const prev = old && Array.isArray(old.parts) ? old.parts : [];
        for (const row of f.querySelectorAll('.gp-row')) {
          const name = row.querySelector('.gp-name').value.trim(), n = parseInt(row.querySelector('.gp-target').value, 10);
          if (!name && !n) continue;
          if (!name) { toast('Назви кожну підціль'); row.querySelector('.gp-name').focus(); return; }
          if (!(n > 0)) { toast('Вкажи число для «' + name + '»'); row.querySelector('.gp-target').focus(); return; }
          const was = prev.find(x => x.id === row.dataset.pid);
          data.parts.push({ id: was ? was.id : uid(), name, target: Math.min(99999, n), done: was ? Math.min(was.done || 0, n) : 0 });
        }
        if (!data.parts.length) { toast('Додай хоча б одну підціль'); const x = f.querySelector('.gp-name'); if (x) x.focus(); return; }
        data.target = null;
      } else if (!old || old.kind === 'parts') data.target = null;
      const g = f.dataset.id && goalById(f.dataset.id);
      if (g) { Object.assign(g, data); if (g.closed && deadline >= T) g.closed = false; }
      else { const rid = f.dataset.role || val('gl-role'); if (!roleById(rid)) { toast('Обери роль'); return; } state.goals.push({ id: uid(), role: rid, createdAt: T, doneAt: null, closed: false, ...data }); }
      closeSheet(); commit(); if (!g) toast('Ціль додано. Обирай її для справ цієї ролі'); return;
    }
    case 'addrole': {
      const name = val('rl-name'); if (!name) { document.getElementById('rl-name').focus(); return; }
      const r = { id: uid(), name, desc: val('rl-desc'), goal: val('rl-goal'), c: readColor('rl-c', state.roles.length % 8), e: readEmoji('rl-e'), createdAt: T };
      state.roles.push(r); ui.role = r.id; ui.tab = 'roles'; closeSheet(); commit(); window.scrollTo({ top: 0 }); toast(`Роль «${name}» створено`); return;
    }
    case 'editrole': {
      const r = roleById(f.dataset.id); if (!r) return;
      r.name = val('re-name') || r.name; r.desc = val('re-desc'); r.goal = val('re-goal'); r.c = readColor('re-c', r.c); r.e = readEmoji('re-e'); ui.editRole = null; return commit();
    }
    case 'addweek': { const text = val('week-text'); if (!text) return; state.tasks.push(newTask({ text, week: ui.week, ...readStars('week-stars') })); persist(); render('week-text'); return; }
    case 'addrw': {
      const name = val('rw-name'); if (!name) return;
      const r = { id: uid(), name, cost: Math.max(1, num('rw-cost', 25)), e: readEmoji('rw-e'), createdAt: T, lockedUntil: addDays(T, 7) };
      state.rewards.push(r); if (!state.mainReward) state.mainReward = r.id; ui.rwAdd = false; commit(); toast(`«${name}» додано`); return;
    }
    case 'price': {
      const r = state.rewards.find(x => x.id === f.dataset.id), n = Math.max(1, num('price-' + r.id, r.cost));
      if (!isHard() && n < r.cost && r.lockedUntil && T < r.lockedUntil) { toast(`У базовому режимі знизити ціну можна з ${fmtShort(r.lockedUntil)}`); return; }
      r.cost = n; if (!isHard()) r.lockedUntil = addDays(T, 7); ui.editPrice = null; commit(); return;
    }
    case 'addch': {
      const name = val('ch-name'); if (!name) return;
      state.challenges.push({ id: uid(), name, start: T, days: Math.max(1, num('ch-days', 30)), stars: Math.min(isHard() ? 10 : 3, Math.max(1, num('ch-stars', 1))), checks: {} });
      closeSheet(); commit(); toast(`Челендж «${name}» почався`); return;
    }
    case 'task-edit': {
      const t = state.tasks.find(x => x.id === f.dataset.id); if (!t) return;
      const was = C.todayCredited;
      t.text = val('te-text') || t.text;
      const done = document.getElementById('te-done').checked;
      if (done !== t.done) { t.done = done; t.doneAt = done ? T : null; }
      const day = document.getElementById('te-day').value || null;
      t.day = day; if (day) t.week = weekOf(day);
      t.time = day ? (document.getElementById('te-time').value || null) : null;
      t.dur = +document.getElementById('te-dur').value || 60;
      t.role = document.getElementById('te-role').value || null;
      t.goal = readGoal('te', t.role);
      if (isHard()) { const st = readStars('te-stars'); t.stars = st.stars; t.diff = st.diff; }
      else if (!t.done) { const st = readStars('te-stars'); t.stars = st.stars; t.diff = st.diff; }
      closeSheet(); commit(); if (t.done) afterDone(was); return;
    }
    case 'quick': {
      const text = val('qa-text'); if (!text) { document.getElementById('qa-text').focus(); return; }
      const day = (document.getElementById('qa-day') || {}).value || f.dataset.day;
      state.tasks.push(newTask({ text, day, time: document.getElementById('qa-time').value || null, dur: +document.getElementById('qa-dur').value || 60, ...readStars('qa-stars'), ...readTags('qa') }));
      closeSheet(); commit(); return;
    }
  }
});

document.addEventListener('change', async e => {
  const el = e.target;
  if (el.id === 'onb-file' || el.id === 'import-file') {
    const f = el.files && el.files[0]; if (!f) return;
    try {
      const s = await readFile(f);
      if (el.id === 'onb-file') adoptState(s); else { ui.pendingImport = s; render(); }
    } catch (er) { if (el.id === 'onb-file') { const x = document.getElementById('onb-err'); if (x) x.textContent = er.message; } else toast(er.message); }
    el.value = ''; return;
  }
  if (!loaded) return;
  if (el.dataset.c === 'g-busy') { state.gcal.busy = el.checked; gBusy = {}; persist(); if (el.checked && !gReady()) toast('Натисни «Синхронізувати зараз», щоб підтягнути зайнятість з Google'); return; }
  if (el.dataset.c === 'newsletter') { state.newsletter = el.checked; persist(); toast(el.checked ? 'Підписка на новини увімкнена' : 'Підписку вимкнено'); }
});
document.addEventListener('change', e => {
  const el = e.target;
  if (el.id && el.id.endsWith('-role') && el.tagName === 'SELECT') {
    refreshGoalSelect(el);
    const wrap = document.querySelector(`[data-goal-wrap="${el.id.slice(0, -5)}"]`), gs = document.getElementById(el.id.slice(0, -5) + '-goal');
    if (wrap && gs) { wrap.hidden = gs.hidden; gs.hidden = false; }
  }
});
document.addEventListener('toggle', e => { if (e.target.matches && e.target.matches('[data-bulk]')) ui.bulkOpen = e.target.open; }, true);
document.addEventListener('change', e => {
  if (e.target.name === 'hb-d') { const n = readDays('hb').length, s = document.getElementById('hb-target'); if (s) { const v = Math.min(+s.value || n, n || 1); s.innerHTML = targetOptions(n || 1, v); } }
});
document.addEventListener('input', e => {
  if (e.target.id === 'nb-text') { e.target.style.height = 'auto'; e.target.style.height = Math.min(220, e.target.scrollHeight + 2) + 'px'; }
  if (e.target.id === 'rw-cost' && loaded) { const n = parseInt(e.target.value, 10); const el = document.getElementById('rw-eta'); if (el && n > 0) el.textContent = etaText(n); }
});
document.addEventListener('keydown', e => {
  if (e.target.id === 'nb-text' && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); e.target.form.requestSubmit(); return; }
  if (e.key === 'Escape' && !document.getElementById('sheet').hidden) closeSheet();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('drag')) { e.preventDefault(); openTaskSheet(e.target.dataset.id); }
});
/* ---------- tooltips: hover on desktop, tap on touch ---------- */
const tipBox = document.createElement('div');
tipBox.className = 'tipbox'; tipBox.hidden = true; tipBox.setAttribute('role', 'tooltip');
document.body.appendChild(tipBox);
let tipEl = null, tipTimer = 0;
function showTip(el) {
  tipEl = el; tipBox.textContent = el.dataset.tip; tipBox.hidden = false;
  const r = el.getBoundingClientRect(), bw = tipBox.offsetWidth, bh = tipBox.offsetHeight, vw = innerWidth, vh = innerHeight;
  const left = Math.min(vw - bw - 8, Math.max(8, r.left + r.width / 2 - bw / 2));
  const top = r.bottom + 8 + bh < vh ? r.bottom + 8 : Math.max(8, r.top - 8 - bh);
  tipBox.style.left = left + 'px'; tipBox.style.top = top + 'px';
}
function hideTip() { clearTimeout(tipTimer); tipEl = null; tipBox.hidden = true; }
document.addEventListener('pointerover', e => {
  if (e.pointerType !== 'mouse') return;
  const el = e.target.closest && e.target.closest('[data-tip]');
  if (el === tipEl) return;
  clearTimeout(tipTimer);
  if (!el) { hideTip(); return; }
  tipTimer = setTimeout(() => showTip(el), el.classList.contains('tip-i') ? 0 : 300);
});
document.addEventListener('click', e => {
  const el = e.target.closest && e.target.closest('[data-tip]');
  const passive = el && (el.classList.contains('tip-i') || !el.closest('[data-a],[data-g],a,button,label,input,select,textarea'));
  if (passive) {
    e.stopPropagation(); e.preventDefault();
    if (tipEl === el && !tipBox.hidden && el.classList.contains('tip-i') && e.pointerType !== 'mouse') hideTip(); else showTip(el);
    return;
  }
  hideTip();
}, true);
addEventListener('scroll', () => { if (!tipBox.hidden) hideTip(); }, { passive: true, capture: true });
addEventListener('resize', hideTip);
document.addEventListener('keydown', e => { if (e.key === 'Escape') hideTip(); });

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || !loaded || document.getElementById('app').hidden) return;
  render();
  const p = checkInactivity(); if (p) { render(); openPenalty(p); }
});
setInterval(() => { if (loaded && !document.getElementById('app').hidden && !drag && document.getElementById('sheet').hidden && ui.tab === 'calendar') render(); }, 5 * 60 * 1000);

/* ================= boot ================= */
function enterLocal() {
  const l = readLocal();
  if (!l || !l.onboarded) { state = emptyState(); startOnboarding(); return; }
  let raw = null; try { raw = JSON.parse(localStorage.getItem(LKEY)); } catch (e) {}
  state = l; startApp(!raw || raw.v !== l.v);
}
async function boot() {
  if (!CLOUD) { enterLocal(); return; }
  showGate('loading');
  try { await loadFirebase(); }
  catch (e) { ui.authErr = 'Не вдалося завантажити Firebase. Перевір інтернет і онови сторінку.'; showGate('error'); return; }
  fb.auth.getRedirectResult(fb.au).catch(e => { ui.authErr = authError(e); if (ui.gate === 'auth') renderGate(); });
  fb.auth.onAuthStateChanged(fb.au, async user => {
    if (unwatch) { unwatch(); unwatch = null; }
    account = user; loaded = false; lastSaved = null; ui.authErr = ''; closeSheet();
    if (!user) { if (guest) { enterLocal(); return; } state = emptyState(); showGate('landing'); return; }
    if (guest) { if (saveTimer) flush(); setGuest(false); }
    try { await openAccount(); } catch (e) { ui.authErr = authError(e); showGate('error'); }
  });
}
boot();
