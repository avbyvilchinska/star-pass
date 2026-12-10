/* ================= тиждень, регулярні справи, ролі =================
   Регулярна справа — один шаблон на тиждень (напр. «Склянка води»): відмічаєш по днях,
   а зірки (2–4★ у базовому режимі) нараховуються один раз, коли виконано норму тижня.
   Зірки не зберігаються окремо — їх щоразу рахує calc() з журналу відміток, тож подвійних нарахувань не буває.
   Налаштування регулярної справи мають історію (hist): зміна діє з поточного тижня, минулі тижні не перераховуються. */
const WEEK_IDX = [1, 2, 3, 4, 5, 6, 0]; // Пн..Нд у термінах getDay()
const DAY_PREFIX = { пн: 0, вт: 1, ср: 2, чт: 3, пт: 4, сб: 5, нд: 6 };
const roleById = id => (state.roles || []).find(r => r.id === id);
const HABIT_STARS_BASIC = [2, 3, 4];

function hcfg(h, w) {
  let c = h.hist[0];
  for (const x of h.hist) if (x.from <= w) c = x;
  return c;
}
function habitSched(h, w) {
  const c = hcfg(h, w), from = h.createdAt;
  return [...Array(7)].map((_, i) => addDays(w, i)).filter(d => c.days.includes(parse(d).getDay()) && d >= from);
}
function habitWeek(h, w) {
  const c = hcfg(h, w), sched = habitSched(h, w), log = state.habitLog[h.id] || {};
  const done = Object.keys(log).filter(d => weekOf(d) === w).sort();
  const need = Math.min(c.target, sched.length);
  return { c, sched, done, need, ok: need > 0 && done.length >= need };
}
// зірки за регулярні справи — для calc()
function habitEvents() {
  const ev = [];
  for (const h of state.habits || []) {
    const weeks = new Set(Object.keys(state.habitLog[h.id] || {}).map(weekOf));
    for (const w of weeks) {
      const i = habitWeek(h, w);
      if (i.ok) ev.push({ date: i.done[i.need - 1], stars: i.c.stars, cat: 'habit', label: h.text, sub: `регулярна · ${i.done.length}/${i.need} за тиждень`, role: h.role || null });
    }
  }
  return ev;
}
const activeHabits = () => (state.habits || []).filter(h => !h.archived);
const habitsOn = d => activeHabits().filter(h => d >= h.createdAt && hcfg(h, weekOf(d)).days.includes(parse(d).getDay()));

/* ---------- регулярні в календарі ---------- */
const habitColor = h => roleColor(h.role) || 'var(--s6)';
function habitCalAllDay(day) {
  return habitsOn(day).filter(h => !h.time).map(h => {
    const on = !!(state.habitLog[h.id] || {})[day];
    return `<button class="ctask hev ${on ? 'done' : ''}" data-a="hab-cal" data-id="${h.id}" data-d="${day}" style="--c:${habitColor(h)}" type="button"><span class="t">🔁 ${esc(h.text)}</span>${on ? '<span class="chip">✓</span>' : ''}</button>`;
  }).join('');
}
function habitCalTimed(day) {
  return habitsOn(day).filter(h => h.time).map(h => {
    const on = !!(state.habitLog[h.id] || {})[day], dur = h.dur || 30;
    const top = (toMin(h.time) - CAL_START * 60) / 60, hgt = Math.max(0.5, dur / 60);
    return `<button class="ev hev ${on ? 'done' : ''}" data-a="hab-cal" data-id="${h.id}" data-d="${day}" type="button" style="--c:${habitColor(h)};top:calc(${top} * var(--row) + 1px);height:calc(${hgt} * var(--row) - 3px)" title="${esc(h.text)} · ${h.time}–${fmtHM(Math.min(24 * 60, toMin(h.time) + dur))}"><span class="t">🔁 ${esc(h.text)}</span><b>${h.time}</b></button>`;
  }).join('');
}
function openHabitDay(id, d) {
  const h = state.habits.find(x => x.id === id); if (!h) return;
  const i = habitWeek(h, weekOf(d)), on = !!(state.habitLog[h.id] || {})[d], future = d > today();
  openSheet(`<div class="stack" style="gap:12px"><div><span class="tag">рутина</span><h3 style="margin-top:6px">${esc(h.text)}</h3>
      <p class="sub" style="margin:0">${DOW[parse(d).getDay()]}, ${fmtShort(d)}${h.time ? ' · ' + h.time : ''} · норма тижня ${i.done.length}/${i.need} · ${i.c.stars}${STAR} за норму</p></div>
    ${future ? '<p class="hint" style="margin:0">Відмітити можна в сам день або пізніше, наперед — ні.</p>' : ''}
    <div class="row">${future ? '' : `<button class="btn ${on ? '' : 'primary'}" data-a="habit" data-id="${h.id}" data-d="${d}">${on ? 'Зняти відмітку' : 'Виконано'}</button>`}<button class="btn ghost" data-a="habit-edit" data-id="${h.id}">Налаштування</button></div></div>`);
}

/* ---------- маленькі поля для форм ---------- */
const roleOptions = sel => `<option value="">Без ролі</option>` + (state.roles || []).map(r => `<option value="${r.id}" ${r.id === sel ? 'selected' : ''}>${esc(r.name)}</option>`).join('');
function tagFields(prefix, role, goal) {
  return (state.roles || []).length ? `<select id="${prefix}-role" aria-label="Роль">${roleOptions(role)}</select>${goalField(prefix, role, goal)}` : '';
}
function readTags(prefix) {
  const r = document.getElementById(prefix + '-role'), role = r ? r.value || null : null;
  return { role, goal: readGoal(prefix, role) };
}
const ROLE_EMOJI = ['🎓', '📚', '🏃', '💪', '🧘', '🚗', '💼', '🚀', '💡', '🧠', '🌍', '🇬🇧', '✍️', '🎨', '🎸', '📷', '💻', '📈', '💰', '🏠', '❤️', '👨‍👩‍👧', '🤝', '🍳', '🌱', '⚽', '🎯', '⭐'];
const RW_EMOJI = ['🍿', '☕', '🍕', '🍰', '🍣', '🎮', '🎧', '👟', '📚', '🎬', '🛍️', '💆', '🏖️', '⛰️', '🎁', '🍦', '🎟️', '🎨', '🧋', '😴'];
function emojiField(id, cur, set = ROLE_EMOJI) {
  return `<div class="emf"><input type="text" id="${id}" value="${esc(cur || '')}" placeholder="🙂" maxlength="8" aria-label="Емодзі" class="em-in">
    <div class="em-grid">${set.map(e => `<button type="button" class="${e === cur ? 'on' : ''}" data-a="pick-emoji" data-for="${id}" data-e="${e}">${e}</button>`).join('')}</div></div>`;
}
const readEmoji = id => { const v = (document.getElementById(id) || {}).value || ''; const m = v.trim().match(/\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier}|[\u{1F1E6}-\u{1F1FF}])*|[\u{1F1E6}-\u{1F1FF}]{2}/u); return m ? m[0] : ''; };
function colorField(name, sel) {
  return `<div class="sw">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<label class="swr"><input type="radio" name="${name}" value="${i}" ${i === sel ? 'checked' : ''}><span style="background:var(--s${i})"></span></label>`).join('')}</div>`;
}
const readColor = (name, d) => { const el = document.querySelector(`input[name="${name}"]:checked`); return el ? +el.value : d; };
function habitStarsField(id, val) {
  if (isHard()) return `<input type="number" id="${id}" value="${val || 3}" min="1" max="10" aria-label="Зірок за тиждень">`;
  return `<select id="${id}" aria-label="Зірок за тиждень">${HABIT_STARS_BASIC.map(n => `<option value="${n}" ${n === (val || 3) ? 'selected' : ''}>${n}${STAR} за тиждень</option>`).join('')}</select>`;
}
function readHabitStars(id) {
  const n = parseInt(document.getElementById(id).value, 10) || 3;
  return isHard() ? Math.min(10, Math.max(1, n)) : (HABIT_STARS_BASIC.includes(n) ? n : 3);
}
function dayChips(prefix, sel) {
  return `<div class="dchips">${WEEK_IDX.map(g => `<label><input type="checkbox" name="${prefix}-d" value="${g}" ${sel.includes(g) ? 'checked' : ''}><span>${DOW_S[g]}</span></label>`).join('')}</div>`;
}
const readDays = prefix => [...document.querySelectorAll(`input[name="${prefix}-d"]:checked`)].map(i => +i.value);
function targetOptions(n, sel) { return [...Array(7)].map((_, i) => i + 1).map(k => `<option value="${k}" ${k === sel ? 'selected' : ''} ${k > n ? 'disabled' : ''}>${k} ${plural(k, 'раз', 'рази', 'разів')}</option>`).join(''); }

/* ---------- рядок регулярної справи ---------- */
function habitRow(h, d, wk) {
  const w = d ? weekOf(d) : wk, i = habitWeek(h, w), on = !!(d && (state.habitLog[h.id] || {})[d]), r = roleById(h.role);
  const can = d && i.sched.includes(d) && d <= today();
  return `<li class="task habit ${on ? 'done' : ''}" style="--c:${habitColor(h)}">
    <button class="chk ${on ? 'on' : ''}" data-a="habit" data-id="${h.id}" data-d="${d || ''}" ${can ? '' : 'disabled'} aria-label="${on ? 'Зняти позначку' : 'Відмітити сьогодні'}">${CHECK}</button>
    <div class="tb"><span class="t">${esc(h.text)}</span><div class="meta"><span class="tm ${i.ok ? 'goal-ok' : ''}">${i.done.length}/${i.need} за тиждень</span>${r ? `<span class="rtag" style="--rc:${roleColor(r.id) || 'var(--ink)'}">${esc(r.name)}</span>` : ''}</div></div>
    <span class="chip static">${i.ok ? '✓' : ''}${i.c.stars}${STAR}</span>
    <button class="icon-btn" data-a="habit-edit" data-id="${h.id}" aria-label="Редагувати">⋯</button>
  </li>`;
}
// челендж у списку «Сьогодні»
function challengeRow(c, T) {
  const on = !!c.checks[T], n = Object.keys(c.checks).length, k = daysBetween(c.start, T) + 1;
  return `<li class="task habit ${on ? 'done' : ''}" style="--c:var(--s4)">
    <button class="chk ${on ? 'on' : ''}" data-a="chday" data-id="${c.id}" data-d="${T}" aria-label="Відмітити день">${CHECK}</button>
    <div class="tb"><span class="t">${esc(c.name)}</span><div class="meta"><span class="tm">челендж · день ${k} з ${c.days}</span><span class="tm">${n} відмічено</span></div></div>
    <span class="chip static">${c.stars}${STAR}</span><span class="icon-btn" aria-hidden="true"></span>
  </li>`;
}
// тижнева сітка відміток
function habitWeekCard(h, w) {
  const i = habitWeek(h, w), log = state.habitLog[h.id] || {}, T = today();
  const cells = [...Array(7)].map((_, k) => {
    const d = addDays(w, k), sch = i.sched.includes(d);
    return `<button class="day ${log[d] ? 'on' : ''} ${d === T ? 'today' : ''}" data-a="habit" data-id="${h.id}" data-d="${d}" ${!sch || d > T ? 'disabled' : ''} title="${fmtShort(d)}">${DOW_S[parse(d).getDay()]}</button>`;
  }).join('');
  return `<div class="hcard" style="--c:${habitColor(h)}"><div class="row hc-top"><b class="ell">${esc(h.text)}</b>
      <span class="sub ${i.ok ? 'goal-ok' : ''}">${i.done.length}/${i.need} · ${i.c.stars}${STAR}</span>
      <button class="icon-btn" data-a="habit-edit" data-id="${h.id}" aria-label="Редагувати">⋯</button></div>
    <div class="days hdays">${cells}</div></div>`;
}

/* ================= розділ «Тиждень» ================= */
function weekHead(w, isCur) {
  return `<header class="s-h"><div><small class="br">[ ${fmtRange(w)} ]</small><h1>Тиждень</h1>${isCur ? '' : '<button class="txt" data-a="wk0">до поточного тижня</button>'}</div>
    <div class="wnav"><button class="rnd" data-a="wk" data-d="-7" aria-label="Попередній тиждень">‹</button><button class="rnd" data-a="wk" data-d="7" aria-label="Наступний тиждень">›</button></div></header>`;
}
function weekSwitch(cur) {
  return `<div class="seg2 wide" role="tablist"><button class="${cur === 'week' ? 'on' : ''}" data-a="go" data-tab="week">Список</button><button class="${cur === 'calendar' ? 'on' : ''}" data-a="go" data-tab="calendar">Календар</button></div>`;
}
function challengeCard(c, T) {
  const end = addDays(c.start, c.days - 1), n = Object.keys(c.checks).length, armed = ui.armed[c.id];
  let cells = '';
  for (let k = 0; k < c.days; k++) { const d = addDays(c.start, k); cells += `<button class="day ${c.checks[d] ? 'on' : ''} ${d === T ? 'today' : ''}" data-a="chday" data-id="${c.id}" data-d="${d}" ${d > T ? 'disabled' : ''} title="${fmtShort(d)}">${parse(d).getDate()}</button>`; }
  return `<div class="hcard" style="--c:var(--s4)"><div class="row hc-top"><b class="ell">${esc(c.name)}</b>
      <span class="sub">${n}/${c.days} · ${c.stars}${STAR}/день</span>
      <button class="icon-btn ${armed ? 'danger' : ''}" data-a="delch" data-id="${c.id}" aria-label="Видалити">${armed ? '✓?' : '×'}</button></div>
    <div class="bar" style="margin-top:8px"><i style="width:${n / c.days * 100}%"></i></div>
    <details class="ch-days"><summary class="sub">${fmtShort(c.start)} – ${fmtShort(end)} · відмітити дні</summary><div class="days">${cells}</div></details></div>`;
}
function openChallengeSheet() {
  openSheet(`<form class="stack" style="gap:14px" data-f="addch">
    <div><h3>Новий челендж</h3><p class="sub" style="margin:0">Має старт і фініш. Кожен відмічений день дає зірки.</p></div>
    <label class="field"><span class="label">Назва</span><input type="text" id="ch-name" placeholder="Місяць без солодкого"></label>
    <div class="fields"><label class="field"><span class="label">Днів</span><input type="number" id="ch-days" value="30" min="1" max="366"></label>
      <label class="field"><span class="label">${STAR} за день</span><input type="number" id="ch-stars" value="1" min="1" max="${isHard() ? 10 : 3}"></label></div>
    <button class="btn primary" type="submit">Почати з сьогодні</button></form>`, '#ch-name');
}
function notebookRow(t, w) {
  const T = today(), r = t.role && roleById(t.role), g = t.goal && goalById(t.goal);
  const sub = [r && roleMark(r) + ' ' + esc(r.name), g && esc(g.title), `${t.stars}${STAR}`].filter(Boolean).join(' · ');
  return `<li class="nbi ${t.done ? 'done' : ''}">
    <div class="sr"><button class="sck" data-a="task" data-id="${t.id}" aria-label="Виконано">${CHECK}</button>
      <button class="sb" data-a="edit" data-id="${t.id}"><b>${esc(t.text)}</b><small>${sub}</small></button><button class="sed" data-a="edit" data-id="${t.id}" aria-label="Редагувати справу">${PENCIL}</button></div>
    <div class="dch" role="group" aria-label="Перенести в день">${[...Array(7)].map((_, k) => { const d = addDays(w, k); return `<button class="${d === T ? 'now' : ''}" data-a="setday" data-id="${t.id}" data-d="${d}" title="${DOW[parse(d).getDay()]}, ${fmtShort(d)}">${DOW_S[parse(d).getDay()]}</button>`; }).join('')}</div></li>`;
}
/* ---------- перенесення невиконаних справ ---------- */
const leftovers = () => { const W = weekOf(today()); return state.tasks.filter(t => !t.done && !t.bonus && t.week < W); };
function carryNote() {
  const W = weekOf(today()), list = leftovers();
  if (!list.length || state.carrySeen === W) return '';
  const fromPrev = list.every(t => t.week === addDays(W, -7));
  return `<div class="note carry"><span class="grow"><b>${list.length} ${plural(list.length, 'справа', 'справи', 'справ')}</b> ${fromPrev ? 'з минулого тижня' : 'з минулих тижнів'}</span>
    <button class="btn primary" data-a="carry">Перенести</button><button class="btn ghost" data-a="carry-later">Ні</button></div>`;
}
function moveToWeek(t, w) { t.week = w; t.day = null; t.time = null; t.carried = (t.carried || 0) + 1; }
function viewWeek() {
  const w = ui.week, T = today(), isCur = w === weekOf(T);
  const tasks = state.tasks.filter(t => t.week === w), pool = tasks.filter(t => !t.day);
  const habits = activeHabits().filter(h => habitWeek(h, w).sched.length);
  const g = ui.group === 'roles' ? 'roles' : 'days';
  const byTime = (a, b) => (a.time || '99') < (b.time || '99') ? -1 : (a.time || '99') > (b.time || '99') ? 1 : 0;
  const hDone = habits.reduce((a, x) => a + Math.min(habitWeek(x, w).done.length, habitWeek(x, w).need), 0), hNeed = habits.reduce((a, x) => a + habitWeek(x, w).need, 0);
  const tDone = tasks.filter(t => t.done).length;
  let h = `<div class="s-week">${weekHead(w, isCur)}${weekSwitch('week')}
    <div class="stats2"><div><span class="br">[ справи ]</span><b class="mn">${tDone}<i>/${tasks.length}</i></b><span class="pb"><i style="width:${tasks.length ? tDone / tasks.length * 100 : 0}%"></i></span></div>
      <div><span class="br">[ рутина ]</span><b class="mn">${hDone}<i>/${hNeed}</i></b><span class="pb gold"><i style="width:${hNeed ? hDone / hNeed * 100 : 0}%"></i></span></div></div>`;
  if (isCur) h += carryNote();
  else if (w < weekOf(T)) { const left = tasks.filter(t => !t.done && !t.bonus); if (left.length) h += `<div class="note carry"><span class="grow"><b>${left.length}</b> не виконано</span><button class="btn primary" data-a="carry-week" data-w="${w}">Перенести в поточний</button></div>`; }
  // розклад
  h += `<section class="sec"><header><h2>Розклад</h2><span class="seg2 sm"><button class="${g === 'days' ? 'on' : ''}" data-a="group" data-g2="days">Дні</button><button class="${g === 'roles' ? 'on' : ''}" data-a="group" data-g2="roles">Ролі</button></span></header>`;
  if (g === 'days') {
    const days = [...Array(7)].map((_, k) => addDays(w, k)).filter(d => tasks.some(t => t.day === d));
    if (pool.length) h += `<div class="dh"><b>Без дня</b><span class="br">обери день</span></div><div class="card nbc"><ul class="nbl">${pool.map(t => notebookRow(t, w)).join('')}</ul></div>`;
    if (!days.length && !pool.length) h += `<p class="empty" style="margin:0 4px">Поки порожньо. Натисни + і обери день.</p>`;
    else h += days.map(d => {
      const dd = parse(d), list = tasks.filter(t => t.day === d).sort(byTime);
      return `<div class="dh"><b>${DOW_S[dd.getDay()]}, ${dd.getDate()} ${MON_G[dd.getMonth()]}${d === T ? '<em>сьогодні</em>' : ''}${C.credited[d] ? ' <span class="goal-ok">✓</span>' : ''}</b><span class="br">${list.filter(t => t.done).length}/${list.length}</span></div>
        <ul class="slist">${list.map(t => sRow(t)).join('')}</ul>`;
    }).join('');
  } else {
    const roles = state.roles || [];
    if (!roles.length) h += `<div class="note"><span class="grow">Ролей ще немає.</span><button class="btn primary" data-a="go" data-tab="roles">Створити</button></div>`;
    const grp = (title, list, hs) => (list.length || hs.length) ? `<div class="dh"><b>${title}</b><span class="br">${list.filter(t => t.done).length}/${list.length}</span></div>
      <ul class="slist">${list.sort((a, b) => (a.day || '9') < (b.day || '9') ? -1 : 1).map(t => sRow(t, { dayTag: true })).join('')}${hs.map(x => sHabit(x, isCur ? T : null, w)).join('')}</ul>` : '';
    for (const r of roles) h += grp(`${roleMark(r)} ${esc(r.name)}`, tasks.filter(t => t.role === r.id), habits.filter(x => x.role === r.id));
    h += grp('Без ролі', tasks.filter(t => !t.role || !roleById(t.role)), habits.filter(x => !x.role || !roleById(x.role)));
    if (!tasks.length && !habits.length) h += `<p class="empty" style="margin:0 4px">На цей тиждень справ немає.</p>`;
  }
  h += `</section>`;
  // рутина і челенджі
  const chAct = state.challenges.filter(c => addDays(c.start, c.days - 1) >= T), chOld = state.challenges.filter(c => addDays(c.start, c.days - 1) < T);
  h += `<section class="sec"><header><h2>Рутина</h2><span class="row" style="gap:6px"><button class="pill-btn light" data-a="habit-new">+ Рутина</button><button class="pill-btn light" data-a="ch-new">+ Челендж</button></span></header>
    ${habits.length || chAct.length ? `<div class="hgrid">${habits.map(x => habitWeekCard(x, w)).join('')}${chAct.map(c => challengeCard(c, T)).join('')}</div>` : '<p class="empty" style="margin:0 4px">Рутина — те, що робиш щодня або кілька разів на тиждень. Челендж — на строк, наприклад 30 днів.</p>'}
    ${chOld.length ? `<details style="margin-top:10px"><summary class="sub">Завершені челенджі (${chOld.length})</summary><div class="hgrid" style="margin-top:10px">${chOld.map(c => challengeCard(c, T)).join('')}</div></details>` : ''}</section>`;
  h += `<button class="fab" data-a="fab" aria-label="Нова справа">+</button>`;
  return h + '</div>';
}

/* ---------- лист регулярної справи ---------- */
function openHabitSheet(id) {
  const h = id ? state.habits.find(x => x.id === id) : null;
  const c = h ? hcfg(h, weekOf(today())) : { days: [1, 2, 3, 4, 5, 6, 0], target: 5, stars: 3 };
  const hasLog = h && Object.keys(state.habitLog[h.id] || {}).length;
  openSheet(`<form class="stack" style="gap:14px" data-f="habit" data-id="${h ? h.id : ''}">
    <div><h3>${h ? 'Рутина' : 'Нова рутина'}</h3><p class="sub" style="margin:0">Зірки — разом, коли виконаєш норму тижня.</p></div>
    <label class="field"><span class="label">Справа</span><input type="text" id="hb-text" value="${h ? esc(h.text) : ''}" placeholder="Склянка води зранку"></label>
    <div class="field"><span class="label">Дні</span>${dayChips('hb', c.days)}</div>
    <div class="fields"><label class="field"><span class="label">Час</span><select id="hb-time">${timeOptions(h ? h.time : '')}</select></label>
      <label class="field"><span class="label">Тривалість</span><select id="hb-dur">${durOptions(h ? h.dur || 30 : 30)}</select></label></div>
    <div class="fields"><label class="field"><span class="label">Норма</span><select id="hb-target">${targetOptions(7, c.target)}</select></label>
      <label class="field"><span class="label">Нагорода</span>${habitStarsField('hb-stars', c.stars)}</label></div>
    ${(state.roles || []).length ? `<div class="fields"><label class="field"><span class="label">Роль</span><select id="hb-role">${roleOptions(h ? h.role : '')}</select></label></div>` : ''}
    ${h ? '<p class="hint" style="margin:0">Зміни діють з цього тижня.</p>' : ''}
    <div class="row"><button class="btn primary" type="submit">${h ? 'Зберегти' : 'Додати'}</button>
      ${h ? `<button class="btn ghost danger" type="button" data-a="habit-del" data-id="${h.id}">${ui.armed['hd' + h.id] ? (hasLog ? 'Точно? Історія збережеться' : 'Точно видалити?') : (hasLog ? 'Прибрати з плану' : 'Видалити')}</button>` : ''}</div></form>`, '#hb-text');
}

/* ================= розділ «Ролі» ================= */
// усі виконання в межах ролі: виконані справи + кожна відмітка регулярної справи окремо
function roleDone(rid) {
  const out = [];
  for (const t of state.tasks) if (t.role === rid && t.done && t.doneAt) out.push({ date: t.doneAt, text: t.text, stars: t.stars, kind: t.bonus ? 'бонусна' : 'справа' });
  for (const h of state.habits || []) if (h.role === rid) for (const d of Object.keys(state.habitLog[h.id] || {})) out.push({ date: d, text: h.text, stars: null, kind: 'рутина' });
  return out.sort((a, b) => b.date.localeCompare(a.date));
}
function roleWeek(rid, w) {
  const tasks = state.tasks.filter(t => t.role === rid && t.week === w);
  let planned = tasks.length, done = tasks.filter(t => t.done).length;
  for (const h of state.habits || []) if (h.role === rid) {
    const i = habitWeek(h, w);
    planned += h.archived ? i.done.length : Math.max(i.sched.length, i.done.length); done += i.done.length;
  }
  return { planned, done };
}
function roleStars(rid) {
  return state.tasks.filter(t => t.role === rid && t.done && t.doneAt).reduce((a, t) => a + (t.stars || 0), 0)
    + C.ev.filter(e => e.cat === 'habit' && e.role === rid).reduce((a, e) => a + e.stars, 0);
}
function roleForm(n) {
  return `<form class="stack" style="gap:12px" data-f="addrole">
    <label class="field"><span class="label">Роль</span><input type="text" id="rl-name" placeholder="Студент, спортсмен, друг…" maxlength="60"></label>
    <label class="field"><span class="label">Ким хочеш бути <span class="sub">(необовʼязково)</span></span><input type="text" id="rl-desc" placeholder="Впевнений водій, що знає ПДР" maxlength="160"></label>
    <div class="field"><span class="label">Емодзі</span>${emojiField('rl-e', '')}</div>
    <div class="field"><span class="label">Колір</span>${colorField('rl-c', n % 8)}</div>
    <div class="row"><button class="btn primary" type="submit">Створити роль</button></div></form>`;
}
function rolesSplit(span) {
  const W = weekOf(today()), roles = state.roles || [];
  const rows = roles.map(r => {
    const wk = roleWeek(r.id, W);
    return { r, done: span === 'all' ? roleDone(r.id).length : wk.done, planned: wk.planned, wdone: wk.done, stars: roleStars(r.id) };
  });
  let free;
  if (span === 'all') free = state.tasks.filter(t => t.done && t.doneAt && (!t.role || !roleById(t.role))).length
    + (state.habits || []).filter(h => !h.role || !roleById(h.role)).reduce((a, h) => a + Object.keys(state.habitLog[h.id] || {}).length, 0);
  else free = state.tasks.filter(t => t.week === W && t.done && (!t.role || !roleById(t.role))).length
    + (state.habits || []).filter(h => !h.role || !roleById(h.role)).reduce((a, h) => a + habitWeek(h, W).done.length, 0);
  return { rows, free };
}
function viewRoles() {
  if (ui.role && roleById(ui.role)) return viewRole(roleById(ui.role));
  const roles = state.roles || [], span = ui.rolesSpan === 'all' ? 'all' : 'week', W = weekOf(today());
  let h = `<div class="s-roles"><header class="s-h"><div><small class="br">[ ${roles.length} ${plural(roles.length, 'роль', 'ролі', 'ролей')} ]</small><h1>Ролі</h1></div>${roles.length ? `<div class="row" style="gap:8px;flex-wrap:nowrap">${(state.goals || []).length ? `<button class="gtbl-btn" data-a="goals-table" aria-label="Таблиця цілей">${TABLE_I}<span>Цілі</span></button>` : ''}<button class="rbtn" data-a="role-new" aria-label="Нова роль">+</button></div>` : ''}</header>`;
  if (!roles.length) return h + `<section class="wcard"><div class="flat-form">${roleForm(0)}</div></section></div>`;
  const { rows, free } = rolesSplit(span), total = rows.reduce((a, x) => a + x.done, 0) + free;
  const segs = rows.filter(x => x.done).map(x => ({ c: roleColor(x.r.id) || 'var(--faint)', n: x.done, name: x.r.name, e: x.r.e }));
  if (free) segs.push({ c: 'var(--line-strong)', n: free, name: 'Без ролі' });
  h += `<section class="wcard sum">
    <div class="seg2"><button class="${span === 'week' ? 'on' : ''}" data-a="roles-span" data-s="week">Тиждень</button><button class="${span === 'all' ? 'on' : ''}" data-a="roles-span" data-s="all">Весь час</button></div>
    <p class="bign mn">${total}</p><p class="bigl">${plural(total, 'справа виконана', 'справи виконано', 'справ виконано')} ${span === 'all' ? 'за весь час' : 'цього тижня'}</p>
    <div class="sbar">${total ? segs.map(s => `<i style="flex:${s.n};background:${s.c}" title="${esc(s.name)}: ${s.n}"></i>`).join('') : '<i style="flex:1;background:var(--line)"></i>'}</div>
    ${total ? `<div class="sleg">${segs.map(s => `<span>${s.e ? `<em>${s.e}</em>` : `<i style="background:${s.c}"></i>`}${esc(s.name)} <b>${Math.round(s.n / total * 100)}%</b></span>`).join('')}</div>` : ''}
  </section>`;
  const ng = (state.goals || []).filter(g => !g.doneAt && !g.closed && roleById(g.role)).sort((a, b) => a.deadline.localeCompare(b.deadline))[0], navyRole = ng && ng.role;
  h += `<div class="rgrid">${rows.map(x => {
    const g = activeGoals(x.r.id).sort((a, b) => a.deadline.localeCompare(b.deadline))[0];
    const pct = x.planned ? Math.round(x.wdone / x.planned * 100) : 0, quiet = !x.wdone && !x.planned;
    return `<button class="rtile ${x.wdone || x.planned ? '' : 'quiet'} ${x.r.id === navyRole ? 'navy' : ''}" data-a="role-open" data-id="${x.r.id}" style="--c:${roleColor(x.r.id) || 'var(--faint)'}">
      <span class="rtop"><span class="rav ${x.r.e ? 'emo' : ''}">${roleMark(x.r)}</span><span class="rcount"><b class="mn">${x.wdone}</b>/${x.planned}</span></span>
      <b class="rnm">${esc(x.r.name)}</b>
      <span class="rgl">${g ? `${esc(g.title)} · ${(n => n < 0 ? 'термін минув' : n <= 45 ? `ще ${n} ${plural(n, 'день', 'дні', 'днів')}` : `до ${fmtShort(g.deadline)}`)(daysBetween(today(), g.deadline))}` : x.wdone || x.planned ? 'Без цілі' : 'Цього тижня тихо'}</span>
      <span class="rpb"><i style="width:${pct}%"></i></span>
      <span class="rst">${x.stars}${STAR} зароблено</span>
    </button>`;
  }).join('')}</div></div>`;
  return h;
}
function openRoleSheet() { openSheet(`<h3 style="margin-bottom:12px">Нова роль</h3>${roleForm((state.roles || []).length)}`, '#rl-name'); }
function viewRole(r) {
  const T = today(), W = weekOf(T), done = roleDone(r.id), wk = roleWeek(r.id, W), stars = roleStars(r.id);
  const openTasks = state.tasks.filter(t => t.role === r.id && !t.done).sort((a, b) => (a.day || a.week) < (b.day || b.week) ? -1 : 1);
  const hs = activeHabits().filter(h => h.role === r.id);
  const ed = ui.editRole === r.id;
  let h = `<div class="stack role5" style="--c:${roleColor(r.id) || 'var(--faint)'}"><div><button class="txt" data-a="role-back">← Усі ролі</button></div>`;
  h += ed ? `<form class="card stack" style="gap:12px" data-f="editrole" data-id="${r.id}">
      <label class="field"><span class="label">Роль</span><input type="text" id="re-name" value="${esc(r.name)}" maxlength="60"></label>
      <label class="field"><span class="label">Ким хочеш бути</span><textarea id="re-desc" rows="2">${esc(r.desc)}</textarea></label>
      <label class="field"><span class="label">Принципи</span><textarea id="re-goal" rows="2">${esc(r.goal)}</textarea></label>
      <div class="field"><span class="label">Емодзі</span>${emojiField('re-e', r.e)}</div>
      <div class="field"><span class="label">Колір</span>${colorField('re-c', r.c)}</div>
      <div class="row"><button class="btn primary" type="submit">Зберегти</button><button class="btn" type="button" data-a="role-edit">Скасувати</button>
        <button class="btn ghost danger" type="button" data-a="role-del" data-id="${r.id}" style="margin-left:auto">${ui.armed['rd' + r.id] ? 'Точно? Справи лишаться' : 'Видалити'}</button></div></form>`
    : `<section class="card stack" style="gap:6px;--c:${roleColor(r.id) || 'var(--line)'}"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:8px"><h2 style="margin:0" class="ell">${r.e ? `<span class="re-big">${r.e}</span>` : `<span class="sdot" style="background:var(--c)"></span>`}${esc(r.name)}</h2>
      <button class="icon-btn" data-a="role-edit" data-id="${r.id}" aria-label="Редагувати роль">✎</button></div>
      ${r.desc ? `<p class="sub" style="margin:0">${esc(r.desc)}</p>` : ''}${r.goal ? `<p class="sub" style="margin:0"><b>Принципи:</b> ${esc(r.goal)}</p>` : ''}
      <div class="kpis" style="margin-top:6px"><span class="kpi">Тиждень <b>${wk.done}/${wk.planned}</b></span><span class="kpi">Усього <b>${done.length}</b></span><span class="kpi">Зароблено <b>${stars}${STAR}</b></span></div></section>`;
  const ga = activeGoals(r.id).sort((a, b) => a.deadline.localeCompare(b.deadline)), gOld = goalsOf(r.id).filter(g => g.doneAt || g.closed);
  h += `<section class="card stack goals-sec" style="gap:12px"><div class="row" style="justify-content:space-between"><h3>Цілі ${tipI('goals')}</h3><button class="btn primary" data-a="goal-new" data-role="${r.id}">+ Ціль</button></div>
    ${ga.length ? `<div class="grid">${ga.map(g => goalCard(g)).join('')}</div>` : `<p class="empty" style="margin:0">Чого хочеш досягти як ${esc(r.name)} — і до коли?</p>`}
    ${gOld.length ? `<details><summary class="sub">Досягнуті й закриті (${gOld.length})</summary><div class="grid" style="margin-top:10px">${gOld.map(g => goalCard(g)).join('')}</div></details>` : ''}</section>`;
  h += `<section class="card"><h3>Справи</h3>
    <ul class="slist" style="margin-top:8px">${openTasks.map(t => sRow(t, { dayTag: true })).join('')}${hs.map(x => sHabit(x, T, weekOf(T))).join('')}</ul>
    ${!openTasks.length && !hs.length ? '<p class="empty" style="margin:4px 0">Відкритих справ немає.</p>' : ''}
    ${addForm('addplan', 'ap-role', 'Справа на цей тиждень', starsField('ap-role-stars') + goalField('ap-role', r.id, ga.length === 1 ? ga[0].id : ''), `data-role="${r.id}" data-key="role"`)}</section>`;
  if (done.length) h += `<details class="card"><summary><b>Історія</b> <span class="sub">${done.length}</span></summary>
    <ul class="hist" style="margin-top:6px">${done.slice(0, 60).map(x => `<li><span class="date">${fmtShort(x.date)}</span><span class="t">${esc(x.text)}</span>${x.stars ? `<span class="chip static">+${x.stars}${STAR}</span>` : ''}</li>`).join('')}</ul></details>`;
  return h + '</div>';
}

/* ================= цілі в межах ролей =================
   Роль (ким я хочу бути) → Ціль (що і до коли) → Справи (що робити).
   Прогрес цілі рахується з привʼязаних справ. За досягнуту ціль — власна нагорода, яку людина вписує сама (зірок не дає). */
const goalById = id => (state.goals || []).find(g => g.id === id);
const goalsOf = rid => (state.goals || []).filter(g => g.role === rid);
const activeGoals = rid => goalsOf(rid).filter(g => !g.doneAt && !g.closed);
const isParts = g => g.kind === 'parts' && Array.isArray(g.parts) && g.parts.length;
function goalProg(g) {
  const ts = state.tasks.filter(t => t.goal === g.id), td = ts.filter(t => t.done).length;
  if (isParts(g)) { const done = g.parts.reduce((a, x) => a + Math.min(x.done || 0, x.target), 0), all = g.parts.reduce((a, x) => a + x.target, 0); return { done, all, total: all, parts: true, tasks: ts.length, tasksDone: td, reached: g.parts.every(x => (x.done || 0) >= x.target) }; }
  return { done: td, all: ts.length, total: g.target || ts.length, parts: false, reached: g.target ? td >= g.target : ts.length > 0 && td === ts.length };
}
const endOfMonth = d => { const x = parse(d); return iso(new Date(x.getFullYear(), x.getMonth() + 1, 0)); };
const addMonths = (d, n) => { const x = parse(d); return iso(new Date(x.getFullYear(), x.getMonth() + n, x.getDate())); };
const endOfYear = d => d.slice(0, 4) + '-12-31';
function goalLeft(g) { const n = daysBetween(today(), g.deadline); return n < 0 ? `термін минув ${fmtShort(g.deadline)}` : n === 0 ? 'термін — сьогодні' : `до ${fmtShort(g.deadline)} · ${n} ${plural(n, 'день', 'дні', 'днів')}`; }
function goalCard(g, opt = {}) {
  const p = goalProg(g), T = today(), over = !g.doneAt && !g.closed && g.deadline < T, r = roleById(g.role);
  const pct = goalPct(g), reached = !g.doneAt && p.reached, live = !g.doneAt && !g.closed;
  const parts = p.parts ? `<ul class="gparts">${g.parts.map(x => { const n = Math.min(x.done || 0, x.target);
    return `<li class="${n >= x.target ? 'full' : ''}"><span class="gp-n">${esc(x.name)}</span><span class="gp-bar"><i style="width:${n / x.target * 100}%"></i></span>
      <span class="gp-ctl">${live ? `<button class="gp-b" data-a="part-dec" data-id="${g.id}" data-p="${x.id}" aria-label="Мінус один" ${n ? '' : 'disabled'}>−</button>` : ''}<span class="gp-v mn">${n}<i>/${x.target}</i></span>${live ? `<button class="gp-b" data-a="part-inc" data-id="${g.id}" data-p="${x.id}" aria-label="Плюс один" ${n >= x.target ? 'disabled' : ''}>+</button>` : ''}</span></li>`; }).join('')}</ul>` : '';
  return `<div class="goal-card ${g.doneAt ? 'won' : ''} ${over ? 'over' : ''} ${g.closed ? 'closed' : ''}" style="--c:${roleColor(g.role) || 'var(--ink)'}">
    <div class="row" style="justify-content:space-between;align-items:flex-start;gap:8px"><div style="flex:1;min-width:0">
      ${opt.showRole && r ? `<span class="rtag" style="--rc:${roleColor(r.id) || 'var(--ink)'}">${esc(r.name)}</span> ` : ''}<b class="g-title">🎯 ${esc(g.title)}</b>
      <p class="sub" style="margin:2px 0 0">${g.doneAt ? `досягнуто ${fmtShort(g.doneAt)}` : g.closed ? 'закрито' : goalLeft(g)}${g.reward ? ` · 🎁 ${esc(g.reward)}` : ''}</p></div>
      <button class="icon-btn" data-a="goal-edit" data-id="${g.id}" aria-label="Редагувати ціль">⋯</button></div>
    <div class="bar ${g.doneAt ? 'good' : ''}" style="margin-top:8px"><i style="width:${pct}%"></i></div>
    ${parts}
    ${!p.parts && live && !p.all ? `<p class="sub g-hint">Прогрес рахується зі справ цієї цілі.</p>` : ''}
    ${goalPlan(g, live)}
    <div class="row g-foot"><span class="sub">${p.parts ? `${Math.round(pct)}% · ${p.done} з ${p.total}` : g.target ? `${p.done} з ${g.target} справ` : `${p.done} з ${p.all} справ`}</span>
      ${live && !p.parts ? `<button class="link" data-a="goal-task" data-id="${g.id}">+ Справа</button>` : ''}
      ${g.doneAt ? `<button class="link" data-a="goal-undo" data-id="${g.id}">Повернути в роботу</button>` : g.closed ? `<button class="link" data-a="goal-reopen" data-id="${g.id}">Відкрити знову</button>` : `<button class="btn ${reached ? 'star' : ''}" data-a="goal-done" data-id="${g.id}">Досягнуто</button>`}</div>
    ${over ? `<div class="row g-over"><span class="sub" style="flex:1;min-width:120px">Термін минув.</span><button class="btn" data-a="goal-edit" data-id="${g.id}">Продовжити</button><button class="btn ghost" data-a="goal-close" data-id="${g.id}">Закрити</button></div>` : ''}
  </div>`;
}
/* план цілі: необовʼязковий список кроків «як дійти». Тап — закреслити, × — прибрати. На зірки й прогрес не впливає. */
function goalPlan(g, live) {
  const st = g.plan || [], n = st.filter(x => x.done).length;
  const open = st.length ? !(ui.planShut || {})[g.id] : !!(ui.planOpen || {})[g.id];
  if (!st.length && !live) return '';
  if (!st.length && !open) return `<button class="link gplan-new" data-a="plan-toggle" data-id="${g.id}">+ План: як дійти до цілі</button>`;
  return `<div class="gplan">
    ${st.length ? `<button class="gplan-h" data-a="plan-toggle" data-id="${g.id}" aria-expanded="${open}"><span>План</span><span class="sub">${n} з ${st.length}</span><i>${open ? '▴' : '▾'}</i></button>` : `<span class="label">План</span>`}
    ${open ? `${st.length ? `<ul class="gplan-l">${st.map(x => `<li class="${x.done ? 'done' : ''}"><button class="pl-c" data-a="plan-step" data-id="${g.id}" data-s="${x.id}" aria-pressed="${!!x.done}"><span class="pl-box">${x.done ? '✓' : ''}</span><span class="pl-t">${esc(x.text)}</span></button>${live ? `<button class="pl-x" data-a="plan-del" data-id="${g.id}" data-s="${x.id}" aria-label="Прибрати крок">×</button>` : ''}</li>`).join('')}</ul>` : ''}
    ${live ? `<form class="pl-add" data-f="plan-add" data-id="${g.id}"><input type="text" id="pl-${g.id}" placeholder="${st.length ? 'Ще крок' : 'Перший крок, напр. «Розписати ідеї»'}" maxlength="100" aria-label="Новий крок"><button class="btn" type="submit" aria-label="Додати крок">+</button></form>` : ''}` : ''}
  </div>`;
}
function openGoalSheet(id, roleId) {
  const g = id ? goalById(id) : null, rid = g ? g.role : roleId, r = roleById(rid), T = today(), kind = g && isParts(g) ? 'parts' : 'tasks';
  const presets = [['Кінець місяця', endOfMonth(T)], ['3 місяці', addMonths(T, 3)], ['Пів року', addMonths(T, 6)], ['Кінець року', endOfYear(T)]];
  openSheet(`<form class="stack" style="gap:14px" data-f="goal" data-id="${g ? g.id : ''}" data-role="${rid || ''}">
    <div><h3>${g ? 'Ціль' : 'Нова ціль'}${r ? ` · ${roleMark(r)} ${esc(r.name)}` : ''}</h3></div>
    ${r ? '' : `<label class="field"><span class="label">Роль</span><select id="gl-role">${(state.roles || []).map(x => `<option value="${x.id}">${x.e ? x.e + ' ' : ''}${esc(x.name)}</option>`).join('')}</select></label>`}
    <label class="field"><span class="label">Ціль</span><input type="text" id="gl-title" value="${g ? esc(g.title) : ''}" placeholder="Скласти іспит з ПДР" maxlength="100"></label>
    <div class="field"><span class="label">Термін</span><div class="row" style="gap:6px">${presets.map(([l, d]) => `<button type="button" class="btn" data-a="goal-preset" data-d="${d}">${l}</button>`).join('')}</div>
      <input type="date" id="gl-deadline" value="${g ? g.deadline : endOfMonth(T)}" style="margin-top:6px;max-width:220px"></div>
    <div class="field"><span class="label">Як рахувати прогрес</span>
      <div class="seg2 wide gl-kind"><button type="button" class="${kind === 'tasks' ? 'on' : ''}" data-a="gl-kind" data-k="tasks">Через справи</button><button type="button" class="${kind === 'parts' ? 'on' : ''}" data-a="gl-kind" data-k="parts">Підцілі з числами</button></div>
      <input type="hidden" id="gl-kind" value="${kind}">
      <p class="sub gl-kd" data-k="tasks" ${kind === 'tasks' ? '' : 'hidden'}>Прогрес — скільки справ цієї цілі виконано. Підходить для цілей, які не порахуєш числом.</p>
      <div class="gl-kd stack" data-k="parts" style="gap:8px" ${kind === 'parts' ? '' : 'hidden'}><p class="sub" style="margin:0">Розбий ціль на частини й постав кожній число. Виконане відмічатимеш сам.</p>
        <div class="gp-ed" id="gp-ed">${(g && isParts(g) ? g.parts : [{ id: '', name: '', target: '' }]).map(x => gpRow(x)).join('')}</div>
        <button type="button" class="btn ghost gp-add" data-a="gp-add">+ Підціль</button></div></div>
    <label class="field"><span class="label">Нагорода за ціль</span><input type="text" id="gl-reward" value="${g ? esc(g.reward || '') : ''}" placeholder="Нові кросівки" maxlength="80"></label>
    <div class="row"><button class="btn primary" type="submit">${g ? 'Зберегти' : 'Додати ціль'}</button>${g ? `<button class="btn ghost danger" type="button" data-a="goal-del" data-id="${g.id}">${ui.armed['gd' + g.id] ? 'Точно? Справи залишаться' : 'Видалити ціль'}</button>` : ''}</div></form>`, '#gl-title');
}
function gpRow(x) {
  return `<div class="gp-row" data-pid="${x.id || ''}"><input type="text" class="gp-name" value="${esc(x.name || '')}" placeholder="Реферати" maxlength="60" aria-label="Підціль"><input type="number" class="gp-target" value="${x.target || ''}" min="1" max="99999" inputmode="numeric" placeholder="10" aria-label="Скільки"><button type="button" class="gp-x" data-a="gp-del" aria-label="Прибрати">×</button></div>`;
}
function openGoalWon(g) {
  openSheet(`<div class="won"><div class="goal-won-ico">🎯</div><span class="label">Ціль досягнута</span><h2>${esc(g.title)}</h2>
    ${g.reward ? `<p class="sub">Твоя нагорода: <b>${esc(g.reward)}</b>. Заслужено.</p>` : '<p class="sub">Можна ставити наступну ціль у цій ролі.</p>'}
    <div class="row" style="justify-content:center"><button class="btn primary" data-sheet-close>Готово</button></div></div>`);
}
// вибір цілі у формах справ: показується, лише коли в обраної ролі є цілі
function goalOptions(rid, sel) {
  const gs = activeGoals(rid), cur = sel && goalById(sel);
  if (cur && cur.role === rid && !gs.includes(cur)) gs.push(cur);
  return `<option value="">Без цілі</option>` + gs.map(g => `<option value="${g.id}" ${g.id === sel ? 'selected' : ''}>🎯 ${esc(g.title)}</option>`).join('');
}
function goalField(prefix, rid, sel) {
  const show = rid && (activeGoals(rid).length || sel);
  return `<select id="${prefix}-goal" aria-label="Ціль" ${show ? '' : 'hidden'}>${rid ? goalOptions(rid, sel) : '<option value="">Без цілі</option>'}</select>`;
}
function readGoal(prefix, rid) {
  const el = document.getElementById(prefix + '-goal'), g = el && el.value ? goalById(el.value) : null;
  return g && g.role === rid ? g.id : null;
}
function refreshGoalSelect(roleEl) {
  const p = roleEl.id.slice(0, -5), gs = document.getElementById(p + '-goal'); if (!gs) return;
  const rid = roleEl.value; gs.innerHTML = rid ? goalOptions(rid, '') : '<option value="">Без цілі</option>';
  gs.hidden = !(rid && activeGoals(rid).length);
}
function goalsByHorizon() {
  const T = today(), m = endOfMonth(T), q = addMonths(T, 3), y = endOfYear(T);
  const act = (state.goals || []).filter(g => !g.doneAt && !g.closed && roleById(g.role)).sort((a, b) => a.deadline.localeCompare(b.deadline));
  return [['Цей місяць', act.filter(g => g.deadline <= m)], ['Найближчі 3 місяці', act.filter(g => g.deadline > m && g.deadline <= q)], ['Цей рік', act.filter(g => g.deadline > q && g.deadline <= y)], ['Пізніше', act.filter(g => g.deadline > y)]].filter(x => x[1].length);
}
