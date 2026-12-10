/* ================= header ================= */
function renderHeader() {
  document.getElementById('balance').textContent = C.balance;

  const fl = document.getElementById('flame');
  fl.classList.toggle('on', C.todayCredited);
  fl.querySelector('b').textContent = C.streak;
  fl.dataset.tip = (C.todayCredited ? `Сьогодні вогник горить: серія ${dayWord(C.streak)}. ` : C.streak ? `Виконай денну мету, щоб вогник не згас (серія ${dayWord(C.streak)}). ` : 'Виконай денну мету, щоб запалити вогник. ') + TIPS.flame;
  document.querySelector('.wallet').dataset.tip = TIPS.wallet;
  const nav = ui.tab === 'calendar' ? 'week' : ui.tab;
  document.querySelectorAll('.tab').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === nav));
  const ac = document.getElementById('acct');
  ac.classList.toggle('on', ui.tab === 'profile');
  ac.querySelector('.av').textContent = CLOUD && account ? (account.email || account.displayName || '?')[0].toUpperCase() : '⚙';
  ac.querySelector('span:last-child').textContent = CLOUD && account ? (account.email || account.displayName || 'Профіль') : 'Профіль';
}

/* ================= shared bits ================= */
const roleMark = r => r && r.e ? r.e : esc(((r && r.name) || '?').trim()[0] || '?').toUpperCase();
const TIPS = {
  flame: 'Вогник — скільки днів поспіль ти виконуєш денну мету. Кожні 7 днів +5★.',
  wallet: 'Зірки на рахунку. Заробляєш за справи — витрачаєш на винагороди.',
  goal: 'Виконай 3 справи — і день зараховано: +2★ і вогник горить.',
  goals: 'Ціль — що хочеш досягти в ролі і до коли. Справи з цією ціллю рахуються в її прогрес.',
  habits: 'Рутина — те, що робиш постійно. Записуєш раз, відмічаєш по днях, зірки — разом за норму тижня.',
  newRw: 'У базовому режимі знизити ціну можна лише через 7 днів.',
  chip: 'Стільки зірок отримаєш за цю справу.'
};
const tipI = k => `<button class="tip-i" type="button" data-tip="${esc(TIPS[k])}" aria-label="Що це?">i</button>`;

const roleColor = id => { const r = roleById(id); return r && r.c !== undefined && r.c !== null ? `var(--s${r.c % 8})` : null; };
const colorOf = t => roleColor(t.role) || (t.bonus ? 'var(--s5)' : t.stars >= 3 ? 'var(--s1)' : t.stars === 2 ? 'var(--s0)' : 'var(--s2)');
function starsField(id, val) {
  if (isHard()) return `<input type="number" id="${id}" value="${val || 1}" min="1" max="10" aria-label="Зірки за справу" title="Зірки за справу">`;
  return `<select id="${id}" aria-label="Складність">${Object.entries(DIFF).map(([k, d]) => `<option value="${k}" ${k === (val || 'easy') ? 'selected' : ''}>${d.name} · ${d.stars}${STAR}</option>`).join('')}</select>`;
}
function readStars(id) {
  const el = document.getElementById(id);
  if (isHard()) { const n = Math.min(10, Math.max(1, parseInt(el.value, 10) || 1)); return { diff: n >= 3 ? 'hard' : n === 2 ? 'med' : 'easy', stars: n }; }
  return { diff: el.value, stars: DIFF[el.value].stars };
}
function taskMeta(t, opt = {}) {
  const r = t.role && roleById(t.role), g = t.goal && goalById(t.goal);
  return [
    t.time ? `<span class="tm">${t.time}</span>` : '',
    opt.dayTag ? `<span class="tm">${t.day ? DOW_S[parse(t.day).getDay()] + ' ' + fmtShort(t.day) : 'без дня'}</span>` : '',
    r ? `<span class="rtag" style="--rc:${roleColor(t.role) || 'var(--ink)'}">${esc(r.name)}</span>` : '',
    g ? `<span class="gtag">🎯 ${esc(g.title)}</span>` : '',
    t.carried ? `<span class="tm">↪ ${t.carried > 1 ? '×' + t.carried : 'перенесено'}</span>` : '',
    opt.toToday ? `<button class="mini" data-a="settoday" data-id="${t.id}">на сьогодні</button>` : ''
  ].join('');
}
function taskRow(t, opt = {}) {
  const meta = taskMeta(t, opt);
  return `<li class="task ${t.done ? 'done' : ''}" style="--c:${colorOf(t)}">
    <button class="chk" data-a="task" data-id="${t.id}" aria-label="${t.done ? 'Зняти позначку' : 'Позначити виконаним'}">${CHECK}</button>
    <div class="tb"><span class="t">${esc(t.text)}</span>${meta ? `<div class="meta">${meta}</div>` : ''}</div>
    <button class="chip ${isHard() ? '' : 'static'}" data-a="${isHard() ? 'stars' : 'edit'}" data-id="${t.id}" data-tip="${TIPS.chip}">${t.stars}${STAR}</button>
    <button class="icon-btn" data-a="edit" data-id="${t.id}" aria-label="Редагувати">⋯</button>
  </li>`;
}
const addForm = (f, id, ph, opts, extra = '') => `<form class="addf" data-f="${f}" ${extra}><input type="text" id="${id}" placeholder="${ph}" aria-label="${ph}" autocomplete="off"><button class="btn primary" type="submit" aria-label="Додати">+</button>${opts ? `<div class="addf-opts">${opts}</div>` : ''}</form>`;
function ring(done, goal, ok) {
  const r = 34, c = 2 * Math.PI * r, p = Math.min(1, done / goal);
  return `<svg class="ring ${ok ? 'ok' : ''}" viewBox="0 0 84 84" role="img" aria-label="Виконано ${done} з ${goal}"><circle class="bg" cx="42" cy="42" r="${r}"/><circle class="fg" cx="42" cy="42" r="${r}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - p)).toFixed(1)}" transform="rotate(-90 42 42)"/><text x="42" y="48" text-anchor="middle">${Math.min(done, 99)}/${goal}</text></svg>`;
}

/* ================= today ================= */
/* ---------- v5: рядок списку без карток ---------- */
function lineMeta(parts) { const p = parts.filter(Boolean); return p.length ? `<span class="l-meta">${p.map(x => `<span>${x}</span>`).join('<i>·</i>')}</span>` : ''; }
function roleBit(rid) { const r = rid && roleById(rid); return r ? `<span class="l-role"><b style="background:${roleColor(rid) || 'var(--faint)'}"></b>${esc(r.name)}</span>` : ''; }
function lineTask(t, opt = {}) {
  const g = t.goal && goalById(t.goal);
  const meta = lineMeta([t.time && `<span class="num">${t.time}</span>`, roleBit(t.role), g && `${esc(g.title)}`, t.carried && `перенесено${t.carried > 1 ? ' ×' + t.carried : ''}`]);
  return `<li class="ln ${t.done ? 'done' : ''}" style="--c:${colorOf(t)}">
    <button class="lchk" data-a="task" data-id="${t.id}" aria-label="${t.done ? 'Зняти позначку' : 'Виконано'}">${CHECK}</button>
    <button class="l-body" data-a="edit" data-id="${t.id}"><span class="l-t">${esc(t.text)}</span>${meta}</button>
    ${opt.toToday ? `<button class="l-act" data-a="settoday" data-id="${t.id}">на сьогодні</button>` : ''}
    ${isHard() ? `<button class="l-st" data-a="stars" data-id="${t.id}">${t.stars}${STAR}</button>` : `<span class="l-st">${t.stars}${STAR}</span>`}
  </li>`;
}
function lineHabit(h, d) {
  const i = habitWeek(h, weekOf(d)), on = !!(state.habitLog[h.id] || {})[d];
  return `<li class="ln ${on ? 'done' : ''}" style="--c:${habitColor(h)}">
    <button class="lchk" data-a="habit" data-id="${h.id}" data-d="${d}" aria-label="${on ? 'Зняти позначку' : 'Виконано'}">${CHECK}</button>
    <button class="l-body" data-a="habit-edit" data-id="${h.id}"><span class="l-t">${esc(h.text)}</span>${lineMeta([`<span class="num">${i.done.length}/${i.need}</span> за тиждень`, roleBit(h.role)])}</button>
    <span class="l-st ${i.ok ? 'ok' : ''}">${i.c.stars}${STAR}</span></li>`;
}
function lineChallenge(c, d) {
  const on = !!c.checks[d];
  return `<li class="ln ${on ? 'done' : ''}" style="--c:var(--s4)">
    <button class="lchk" data-a="chday" data-id="${c.id}" data-d="${d}" aria-label="Відмітити день">${CHECK}</button>
    <span class="l-body"><span class="l-t">${esc(c.name)}</span>${lineMeta([`челендж`, `день <span class="num">${daysBetween(c.start, d) + 1}</span> з ${c.days}`])}</span>
    <span class="l-st">${c.stars}${STAR}</span></li>`;
}
function sRow(t, opt = {}) {
  const r = t.role && roleById(t.role), g = t.goal && goalById(t.goal);
  const sub = [opt.dayTag && (t.day ? DOW_S[parse(t.day).getDay()] + ' ' + fmtShort(t.day) : 'без дня'), t.time, r && (r.e ? `<span class="re">${r.e}</span>${esc(r.name)}` : `<span class="rd" style="--c:${roleColor(t.role) || 'var(--faint)'}"></span>${esc(r.name)}`), g && esc(g.title)].filter(Boolean).join(' · ');
  return `<li class="sr ${t.done ? 'done' : ''}" style="--c:${colorOf(t)}">
    <button class="sck" data-a="task" data-id="${t.id}" aria-label="${t.done ? 'Зняти позначку' : 'Виконано'}">${CHECK}</button>
    <button class="sb" data-a="edit" data-id="${t.id}"><b>${esc(t.text)}</b>${sub ? `<small>${sub}</small>` : ''}</button>
    <button class="sed" data-a="edit" data-id="${t.id}" aria-label="Редагувати справу">${PENCIL}</button>
    ${opt.toToday ? `<button class="spill" data-a="settoday" data-id="${t.id}">Сьогодні</button>` : `<span class="sst">${t.stars}${STAR}</span>`}
  </li>`;
}
function sTile(kind, x, d) {
  if (kind === 'h') {
    const i = habitWeek(x, weekOf(d)), on = !!(state.habitLog[x.id] || {})[d];
    return `<button class="tile ${on ? 'on' : ''}" style="--c:${habitColor(x)}" data-a="habit" data-id="${x.id}" data-d="${d}">
      <span class="tic ${!on && roleById(x.role) && roleById(x.role).e ? 'emo' : ''}">${on ? CHECK : roleById(x.role) && roleById(x.role).e ? roleById(x.role).e : `<i>${esc(x.text.trim()[0] || '•').toUpperCase()}</i>`}</span><b>${esc(x.text)}</b><small>${i.done.length}/${i.need} за тиждень</small></button>`;
  }
  const on = !!x.checks[d];
  return `<button class="tile ${on ? 'on' : ''}" style="--c:var(--s4)" data-a="chday" data-id="${x.id}" data-d="${d}">
    <span class="tic">${on ? CHECK : `<i>${daysBetween(x.start, d) + 1}</i>`}</span><b>${esc(x.name)}</b><small>день ${daysBetween(x.start, d) + 1} з ${x.days}</small></button>`;
}
const goalPct = g => { const p = goalProg(g); return g.doneAt ? 100 : p.total ? Math.min(100, p.done / p.total * 100) : 0; };
function goalTile(g, k) {
  const r = roleById(g.role), p = goalProg(g), pct = Math.round(goalPct(g)), n = daysBetween(today(), g.deadline);
  const left = n < 0 ? 'термін минув' : n === 0 ? 'сьогодні' : n <= 45 ? `ще ${n} ${plural(n, 'день', 'дні', 'днів')}` : `до ${fmtShort(g.deadline)}`;
  return `<button class="gt ${k === 0 ? 'navy' : k === 1 ? 'ink' : ''} ${n < 0 ? 'over' : ''}" data-a="goal-open" data-id="${g.id}">
    <span class="gt-top"><span class="gt-em">${r ? roleMark(r) : '🎯'}</span><span class="br">[ ${left} ]</span></span>
    <b class="gt-t">${esc(g.title)}</b><span class="gt-r">${r ? esc(r.name) : ''}</span>
    <span class="gt-p"><span class="mn">${p.done}<i>/${p.total || 0}</i></span><small>${pct}%</small></span>
    <span class="gt-bar"><i style="width:${pct}%"></i></span>
    ${g.reward ? `<span class="gt-rw">🎁 ${esc(g.reward)}</span>` : ''}
  </button>`;
}
function sHabit(h, d, w) {
  const i = habitWeek(h, w), on = !!(d && (state.habitLog[h.id] || {})[d]), r = roleById(h.role);
  const can = d && i.sched.includes(d) && d <= today();
  return `<li class="sr ${on ? 'done' : ''}"><button class="sck" data-a="habit" data-id="${h.id}" data-d="${d || ''}" ${can ? '' : 'disabled'} aria-label="Відмітити">${CHECK}</button>
    <button class="sb" data-a="habit-edit" data-id="${h.id}"><b>${esc(h.text)}</b><small>рутина · ${i.done.length}/${i.need} за тиждень${r ? ' · ' + roleMark(r) + ' ' + esc(r.name) : ''}</small></button><button class="sed" data-a="habit-edit" data-id="${h.id}" aria-label="Редагувати рутину">${PENCIL}</button><span class="sst">${i.c.stars}${STAR}</span></li>`;
}
function viewToday() {
  const T = today(), w = weekOf(T);
  const list = state.tasks.filter(t => t.day === T).sort((a, b) => (a.done - b.done) || ((a.time || '99') < (b.time || '99') ? -1 : (a.time || '99') > (b.time || '99') ? 1 : 0));
  const pool = state.tasks.filter(t => t.week === w && !t.day && !t.done);
  const active = state.challenges.filter(c => T >= c.start && T <= addDays(c.start, c.days - 1));
  const hs = habitsOn(T);
  const mr = mainReward(), minimalNow = state.minimal.find(p => T >= p.from && T <= p.to), rep = repairState();
  const ok = C.todayCredited, bonus = minimalNow ? 1 : 2, n = Math.min(C.todayDone, C.goal), left = C.goal - n;
  const goals = (state.goals || []).filter(g => !g.doneAt && !g.closed && roleById(g.role)).sort((a, b) => a.deadline.localeCompare(b.deadline));
  let h = `<div class="s-today">`;
  h += `<div class="wk">${[...Array(7)].map((_, k) => { const d = addDays(w, k), dd = parse(d), cr = C.credited[d], has = state.tasks.some(t => t.day === d && !t.done);
    return `<button class="wd ${d === T ? 'now' : ''} ${d > T ? 'fut' : ''} ${cr ? 'cr' : ''}" data-a="day-hist" data-d="${d}" aria-label="${DOW[dd.getDay()]}, ${fmtShort(d)} — справи дня"><span>${DOW_S[dd.getDay()]}</span><b>${cr ? CHECK : dd.getDate()}</b><i class="${has ? 'on' : ''}"></i></button>`; }).join('')}</div>`;
  h += carryNote();
  if (rep === 'need') h += `<div class="note fire"><span class="grow">Учора вогник згас. Виконай денну мету і ще одну справу — він повернеться.</span></div>`;
  if (rep === 'ready') h += `<div class="note fire"><span class="grow">Можна повернути вогник.</span><button class="btn star" data-a="repair">Повернути</button></div>`;
  if (rep === 'used' || rep === 'hard') h += `<div class="note fire"><span class="grow">Учора вогник згас — починаємо нову серію.</span></div>`;
  // цілі
  h += `<section class="sec"><header><h2>Цілі</h2>${(state.goals || []).length ? `<button class="gtbl-btn" data-a="goals-table">${TABLE_I}Таблиця</button>` : '<span></span>'}</header>
    <div class="gcar">${goals.map((g, k) => goalTile(g, k)).join('')}
      <button class="gt-new" data-a="goal-new-any"><b>+</b><span>${goals.length ? 'Ціль' : 'Постав першу ціль'}</span></button></div></section>`;
  // денна мета
  h += `<div class="dgoal ${ok ? 'ok' : ''}"><span class="segs">${[...Array(C.goal)].map((_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</span>
    <span>${ok ? `<b>День зараховано</b> · +${bonus}${STAR}, вогник горить` : `Денна мета <b>${n} з ${C.goal}</b> · ще ${left} → +${bonus}${STAR}`}</span></div>`;
  // винагорода
  h += mr ? `<div class="rwline"><button class="rw-main" data-a="go" data-tab="rewards"><span class="rw-em">${mr.e || '🎁'}</span>
      <span class="rw-tx"><b>${esc(mr.name)}</b><small>${C.balance >= mr.cost ? 'можна забирати' : etaText(mr.cost)}</small><span class="rw-bar"><i style="width:${Math.min(100, Math.max(0, C.balance) / mr.cost * 100)}%"></i></span></span>
      <span class="mn rw-n">${Math.max(0, C.balance)}<i>/${mr.cost}${STAR}</i></span></button>
      ${C.balance >= mr.cost ? `<button class="pill-btn" data-a="buy" data-id="${mr.id}">Забрати</button>` : ''}</div>`
    : `<button class="rwline empty" data-a="go" data-tab="rewards">🎁 Обери винагороду, на яку збираєш зірки</button>`;
  // справи
  h += `<section class="sec"><header><h2>Справи</h2><span>${list.filter(t => t.done).length} з ${list.length}</span></header>
    ${list.length ? `<ul class="slist">${list.map(t => sRow(t)).join('')}</ul>` : `<button class="empty-card" data-a="fab">+ Додай першу справу на сьогодні</button>`}</section>`;
  if (hs.length || active.length) h += `<section class="sec"><header><h2>Рутина</h2><span>${hs.filter(x => (state.habitLog[x.id] || {})[T]).length + active.filter(c => c.checks[T]).length} з ${hs.length + active.length}</span></header>
    <div class="tiles">${hs.map(x => sTile('h', x, T)).join('')}${active.map(c => sTile('c', c, T)).join('')}</div></section>`;
  if (pool.length) h += `<section class="sec"><header><h2>Без дня</h2><span>${pool.length} без дня</span></header><ul class="slist">${pool.map(t => sRow(t, { toToday: true })).join('')}</ul></section>`;
  h += `<p class="foot">${minimalNow ? `Мінімальний план до ${fmtShort(minimalNow.to)} · <button class="txt" data-a="minimal-off">вимкнути</button>` : `<button class="txt" data-a="minimal">Хворію або завал — мінімальний план</button>`}</p>`;
  h += `<button class="fab" data-a="fab" aria-label="Нова справа">+</button>`;
  return h + `</div>`;
}

/* ================= calendar ================= */
function viewCalendar() {
  const w = ui.week, T = today(), isCur = w === weekOf(T), rows = CAL_END - CAL_START;
  const days = [...Array(7)].map((_, i) => addDays(w, i));
  const pool = state.tasks.filter(t => t.week === w && !t.day);
  const chip = t => `<div class="ctask drag ${t.done ? 'done' : ''}" data-id="${t.id}" style="--c:${colorOf(t)}"><span class="t">${esc(t.text)}</span><span class="chip">${t.stars}${STAR}</span></div>`;
  let h = `<div class="stack">${weekHead(w, isCur)}${weekSwitch('calendar')}
    ${gCalendarPill() ? `<div class="row" style="justify-content:flex-end">${gCalendarPill()}</div>` : ''}
    ${pool.length ? `<section class="card wpool"><div class="row" style="justify-content:space-between"><h3>Без дня</h3><span class="hint">тягни в календар</span></div>
      <div class="pool" data-drop="pool" style="margin-top:8px">${pool.map(chip).join('')}</div></section>` : ''}
    <div class="cal-scroll" id="cal-scroll"><div class="cal" style="--rows:${rows}">
      <div class="cal-h"></div>${days.map(d => { const dd = parse(d); return `<div class="cal-h ${d === T ? 'today' : ''}"><small>${DOW_S[dd.getDay()]}</small><b>${dd.getDate()}</b><span class="credit">${C.credited[d] ? '✓ зараховано' : ''}</span></div>`; }).join('')}
      <div class="cal-lab">весь день</div>${days.map(d => `<div class="cal-ad" data-drop="allday" data-day="${d}">${state.tasks.filter(t => t.day === d && !t.time).map(chip).join('')}${habitCalAllDay(d)}</div>`).join('')}
      <div class="cal-times">${[...Array(rows)].map((_, i) => i ? `<span style="top:calc(${i} * var(--row))">${z(CAL_START + i)}:00</span>` : '').join('')}</div>
      ${days.map(d => {
        const evs = state.tasks.filter(t => t.day === d && t.time).map(t => {
          const top = (toMin(t.time) - CAL_START * 60) / 60, hgt = Math.max(0.5, (t.dur || 60) / 60);
          return `<div class="ev drag ${t.done ? 'done' : ''}" data-id="${t.id}" style="--c:${colorOf(t)};top:calc(${top} * var(--row) + 1px);height:calc(${hgt} * var(--row) - 3px)"><b>${t.time}–${fmtHM(Math.min(24 * 60, toMin(t.time) + (t.dur || 60)))}</b><span class="t">${esc(t.text)}</span></div>`;
        }).join('');
        let now = '';
        if (d === T) { const n = new Date(), m = n.getHours() * 60 + n.getMinutes(); if (m >= CAL_START * 60) now = `<div class="now-line" style="top:calc(${(m - CAL_START * 60) / 60} * var(--row))"></div>`; }
        return `<div class="cal-col ${d === T ? 'today' : ''}" data-drop="col" data-day="${d}">${gBusyHtml(d)}${habitCalTimed(d)}${evs}${now}</div>`;
      }).join('')}
    </div></div>
    <p class="hint">Торкнись порожнього місця, щоб додати справу на цей час.</p>
  </div>`;
  return h;
}

/* ================= rewards ================= */
function viewRewards() {
  const list = [...state.rewards].sort((a, b) => a.cost - b.cost), mr = mainReward();
  const hist = [...state.purchases.map(p => ({ ...p, kind: 'buy' })), ...state.penalties.map(p => ({ ...p, kind: 'burn' }))].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30);
  const gs = (state.goals || []).filter(g => g.reward && roleById(g.role) && !g.closed).sort((a, b) => (a.doneAt ? 1 : 0) - (b.doneAt ? 1 : 0) || a.deadline.localeCompare(b.deadline));
  let h = `<div class="s-rw"><header class="s-h"><div><small class="br">[ ${list.length} ${plural(list.length, 'винагорода', 'винагороди', 'винагород')} ]</small><h1>Винагороди</h1></div><button class="rbtn" data-a="rw-add" aria-label="Нова винагорода">+</button></header>`;
  h += `<section class="bal"><span class="br">[ на рахунку ]</span><p class="bal-n"><span class="mn">${C.balance}</span>${STAR}</p>
    ${mr ? `<div class="bal-mr"><b>${mr.e || '🎁'} ${esc(mr.name)}</b><span>головна</span></div><span class="bal-bar"><i style="width:${Math.min(100, Math.max(0, C.balance) / mr.cost * 100)}%"></i></span>
      <div class="bal-ft"><span>${Math.max(0, C.balance)} з ${mr.cost}${STAR}</span><span>${C.balance >= mr.cost ? 'можна забирати' : etaText(mr.cost)}</span></div>` : `<p class="bal-ft">Додай винагороду — те, що тебе справді порадує.</p>`}</section>`;
  if (ui.rwAdd || !list.length) h += `<form class="card rw-form" data-f="addrw">
      <label class="field"><span class="label">Винагорода</span><input type="text" id="rw-name" placeholder="Кіно з друзями" maxlength="60"></label>
      <div class="field"><span class="label">Емодзі</span>${emojiField('rw-e', '', RW_EMOJI)}</div>
      <div class="row" style="align-items:flex-end;gap:10px"><label class="field" style="flex:none"><span class="label">Ціна, ${STAR}</span><input type="number" id="rw-cost" value="25" min="1" max="9999" style="width:110px"></label><span class="hint" id="rw-eta" style="margin-bottom:12px">${etaText(25)}</span></div>
      <div class="row"><button class="btn primary" type="submit">Додати</button>${list.length ? '<button class="btn ghost" type="button" data-a="rw-add">Скасувати</button>' : ''}</div></form>`;
  if (list.length) h += `<section class="sec"><header><h2>Список</h2><span>від найдешевшої</span></header><ul class="slist rwl">${list.map(r => {
      const ready = C.balance >= r.cost, armed = ui.armed[r.id], armedDel = ui.armed['d' + r.id], isMain = mr && mr.id === r.id, open = ui.rwOpen === r.id;
      const locked = !isHard() && r.lockedUntil && today() < r.lockedUntil;
      return `<li class="rwi ${ready ? 'ready' : ''}">
        <div class="rwi-row"><button class="rwi-main" data-a="rw-open" data-id="${r.id}"><span class="rw-em">${r.e || '🎁'}</span>
          <span class="rw-tx"><b>${esc(r.name)}${isMain ? ' <em>головна</em>' : ''}</b><small>${ready ? 'можна забирати' : etaText(r.cost)}</small>${ready ? '' : `<span class="rw-bar"><i style="width:${Math.min(100, Math.max(0, C.balance) / r.cost * 100)}%"></i></span>`}</span></button>
          ${ready ? `<button class="pill-btn ${armed ? 'gold' : ''}" data-a="buy" data-id="${r.id}">${armed ? `Так, −${r.cost}${STAR}` : 'Забрати'}</button>` : `<span class="mn rwi-p">${r.cost}${STAR}</span>`}</div>
        ${open ? `<div class="rwi-more">
          ${ui.editPrice === r.id ? `<form class="row" data-f="price" data-id="${r.id}"><input type="number" id="price-${r.id}" value="${r.cost}" min="1" max="9999" style="width:110px"><button class="btn primary" type="submit">Зберегти</button><button class="btn ghost" type="button" data-a="price-cancel">Скасувати</button></form>${locked ? `<p class="hint" style="margin:6px 0 0">Знизити ціну можна з ${fmtShort(r.lockedUntil)}</p>` : ''}`
          : `<div class="row">${isMain ? '' : `<button class="btn" data-a="main" data-id="${r.id}">Зробити головною</button>`}<button class="btn" data-a="price-edit" data-id="${r.id}">Змінити ціну</button><button class="btn ghost ${armedDel ? 'danger' : ''}" data-a="delrw" data-id="${r.id}">${armedDel ? 'Точно видалити?' : 'Видалити'}</button></div>`}</div>` : ''}
      </li>`;
    }).join('')}</ul></section>`;
  if (gs.length) h += `<section class="sec"><header><h2>За цілі</h2><span>${gs.length}</span></header><ul class="slist">${gs.map(g => { const r = roleById(g.role), p = goalProg(g);
      return `<li class="sr"><span class="rw-em sm">${g.doneAt ? '✅' : '🎁'}</span><button class="sb" data-a="goal-open" data-id="${g.id}"><b>${esc(g.reward)}</b><small>${r ? roleMark(r) + ' ' : ''}${esc(g.title)} · ${p.done}/${p.total}</small></button><span class="br">${g.doneAt ? '[ заслужено ]' : `[ до ${fmtShort(g.deadline)} ]`}</span></li>`; }).join('')}</ul></section>`;
  if (hist.length) h += `<details class="sec hist-d"><summary><h2>Історія</h2><span>${hist.length}</span></summary><ul class="slist">${hist.map(p => p.kind === 'buy'
      ? `<li class="sr"><span class="br">${fmtShort(p.date)}</span><span class="sb"><b>${esc(p.name)}</b></span><span class="minus">−${p.cost}${STAR}</span><button class="icon-btn" data-a="delbuy" data-id="${p.id}" aria-label="Скасувати покупку" title="Скасувати покупку">↺</button></li>`
      : `<li class="sr"><span class="br">${fmtShort(p.date)}</span><span class="sb"><b>Згоріло за ${dayWord(p.days)} без справ</b></span><span class="minus">−${p.stars}${STAR}</span></li>`).join('')}</ul></details>`;
  return h + '</div>';
}

/* ================= profile ================= */
function viewProfile() {
  const T = today(), minimalNow = state.minimal.find(p => T >= p.from && T <= p.to), loc = CLOUD && !guest ? readLocal() : null;
  const pw = CLOUD && account && (account.providerData || []).some(p => p.providerId === 'password');
  let h = `<div class="stack"><header class="s-h"><div><small class="br">[ налаштування ]</small><h1>Профіль</h1></div></header>`;
  h += CLOUD && account ? `<section class="card stack" style="gap:12px"><div class="row"><span class="av big-av">${esc((account.email || account.displayName || '?')[0].toUpperCase())}</span><div style="min-width:0;flex:1"><b class="ell" style="display:block">${esc(account.displayName || account.email)}</b>
      <p class="sub" style="margin:0">${esc(account.displayName ? account.email : (account.emailVerified || !pw ? 'Прогрес синхронізується' : 'Пошту не підтверджено'))}</p></div></div>
      <div class="row">${pw && !account.emailVerified ? '<button class="btn" data-a="verify">Підтвердити пошту</button>' : ''}${pw ? '<button class="btn" data-a="pwreset">Змінити пароль</button>' : ''}<button class="btn danger" data-a="logout">Вийти</button></div></section>`
    : guest ? `<section class="card stack" style="gap:12px"><div><h3>Ти в гостьовому режимі</h3><p class="sub" style="margin:4px 0 0">Усе працює, але прогрес живе лише в цьому браузері. Створи акаунт — і він збережеться та перенесеться на інші пристрої.</p></div>
      <div class="row"><button class="btn primary" data-a="guest-signup">Створити акаунт</button><button class="btn ghost" data-a="guest-exit">Вийти</button></div></section>`
    : `<section class="card"><p class="sub" style="margin:0">Прогрес зберігається лише в цьому браузері.</p></section>`;
  h += `<section class="card stack" style="gap:10px"><h3>Правила гри</h3>
    <div class="auth-tabs seg"><button class="${state.mode !== 'hard' ? 'on' : ''}" data-a="set-mode" data-m="basic">Базовий</button><button class="${state.mode === 'hard' ? 'on' : ''}" data-a="set-mode" data-m="hard">Важкий</button></div>
    <p class="sub" style="margin:0">${isHard() ? 'Ціни ставиш сам, без обмежень і повернень. Обдурити можна лише себе.' : 'Фіксовані ціни справ і правила, які не дають обдурити себе.'}</p>
    <details><summary class="sub">Усі правила</summary><ul class="rules">${modeRules(state.mode === 'hard' ? 'hard' : 'basic').map(x => `<li>${x}</li>`).join('')}</ul></details></section>`;
  h += `<section class="card stack" style="gap:10px"><h3>Мінімальний план</h3>
    <p class="sub" style="margin:0">Для хвороби чи завалу: мета — 1 справа на день, вогник не гасне.</p>
    ${minimalNow ? `<div class="row"><span class="tag">до ${fmtShort(minimalNow.to)}</span><button class="btn" data-a="minimal-off">Вимкнути</button></div>` : `<div class="row"><button class="btn" data-a="minimal-on" data-n="3">3 дні</button><button class="btn" data-a="minimal-on" data-n="7">7 днів</button></div>`}</section>`;
  h += gProfileSection();
  h += `<details class="card"><summary><b>Дані</b></summary><div class="stack" style="gap:12px;margin-top:12px">
    ${ui.pendingImport ? `<div class="note">Замінити дані копією з файлу?<span class="row" style="margin-left:auto"><button class="btn primary" data-a="imp-yes">Замінити</button><button class="btn" data-a="imp-no">Скасувати</button></span></div>` : ''}
    <div class="row"><button class="btn" data-a="export">Завантажити копію</button><label class="btn" for="import-file">Відновити з файлу</label><input type="file" id="import-file" accept="application/json,.json" hidden>
    ${loc && loc.tasks.length ? '<button class="btn" data-a="import-local">Перенести з цього браузера</button>' : ''}</div>
    <details><summary class="sub">Вставити план текстом</summary><div class="stack" style="gap:8px;margin-top:10px">
      <textarea id="import-text" placeholder="1. Англ мова&#10;10 слів&#10;&#10;2. Книги&#10;10 сторінок"></textarea>
      <div class="row"><button class="btn primary" data-a="doimport">Додати в тиждень</button><span class="sub" id="import-msg"></span></div></div></details>
    <div class="row"><button class="btn ghost ${ui.armed.reset ? 'danger' : ''}" data-a="reset">${ui.armed.reset ? 'Так, стерти все' : 'Стерти всі дані'}</button></div></div></details>`;
  return h + '</div>';
}
function modeRules(m) {
  return m === 'basic'
    ? ['Справа: легко 1★ · середньо 2★ · важко 3★', 'Ціну винагороди не знизиш 7 днів', 'Рутина: 2–4★ за норму тижня', 'Згаслий вогник можна повернути раз на тиждень', '7 днів без справ — згорає половина зірок']
    : ['Ціни справ (1–10★) і винагород ставиш сам', 'Без повернення вогника', '7 днів без справ — згорають усі зірки'];
}

const VIEWS = { today: viewToday, week: viewWeek, calendar: viewCalendar, roles: viewRoles, rewards: viewRewards, profile: viewProfile };
function render(focusId) {
  if (!loaded) return;
  C = calc();
  renderHeader();
  const sc = document.getElementById('cal-scroll'), sx = sc ? sc.scrollLeft : null;
  const vw = document.getElementById('view');
  vw.className = 'v5 v7 v9';
  document.body.classList.toggle('v5-on', vw.className === 'v5');
  vw.innerHTML = (VIEWS[ui.tab] || viewToday)();
  const sc2 = document.getElementById('cal-scroll');
  if (sc2) {
    if (sx !== null) sc2.scrollLeft = sx;
    else if (ui.week === weekOf(today())) { const col = sc2.querySelector('.cal-col.today'); if (col) sc2.scrollLeft = Math.max(0, col.offsetLeft - 60); }
  }
  if (focusId) { const el = document.getElementById(focusId); if (el) el.focus(); }
  if (ui.tab === 'calendar') gLoadBusy(ui.week);
}

/* ================= sheets (modals) ================= */
const TABLE_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 9.5v10"/></svg>';
function openGoalsTable() {
  const T = today(), all = (state.goals || []).filter(g => roleById(g.role));
  const act = all.filter(g => !g.doneAt && !g.closed).sort((a, b) => a.deadline.localeCompare(b.deadline));
  const fin = all.filter(g => g.doneAt || g.closed).sort((a, b) => (b.doneAt || b.deadline).localeCompare(a.doneAt || a.deadline));
  const left = g => { const n = daysBetween(T, g.deadline); return n < 0 ? `<em class="late">прострочено на ${-n} дн.</em>` : n === 0 ? '<em class="late">сьогодні</em>' : `<em>ще ${n} дн.</em>`; };
  const row = (g, done) => { const r = roleById(g.role), p = goalProg(g), pct = Math.round(goalPct(g));
    return `<tr data-a="gt-open" data-id="${g.id}" tabindex="0"><td class="gt-r"><span>${roleMark(r)}</span>${esc(r.name)}</td><td class="gt-g"><b>${esc(g.title)}</b><span class="gt-bar"><i style="width:${pct}%"></i></span><small>${done ? (g.doneAt ? 'досягнуто' : 'закрито') : `${p.done} з ${p.total || 0}${p.parts ? '' : ' справ'} · ${pct}%`}</small></td><td class="gt-d" data-l="До">${fmtShort(g.deadline)}${done ? '' : left(g)}</td><td class="gt-w" data-l="Винагорода">${g.reward ? esc(g.reward) : '<span class="faint">—</span>'}</td></tr>`; };
  const table = (list, done) => `<div class="gtbl-wrap"><table class="gtbl"><thead><tr><th>Роль</th><th>Ціль і прогрес</th><th>До</th><th>Винагорода</th></tr></thead><tbody>${list.map(g => row(g, done)).join('')}</tbody></table></div>`;
  openSheet(`<div class="stack" style="gap:14px"><div><h3>Усі цілі</h3><p class="sub" style="margin:2px 0 0">${act.length} ${plural(act.length, 'активна', 'активні', 'активних')}${fin.length ? ` · ${fin.length} завершено` : ''} · від найближчого терміну</p></div>
    ${act.length ? table(act, false) : '<p class="empty">Активних цілей поки немає.</p>'}
    ${fin.length ? `<details><summary class="sub">Завершені (${fin.length})</summary>${table(fin, true)}</details>` : ''}
    <button class="btn ghost" data-a="goal-new-any">+ Нова ціль</button></div>`);
  document.querySelector('#sheet .sheet-card').classList.add('wide');
}
function openSheet(html, focusSel) {
  const s = document.getElementById('sheet');
  s.querySelector('.sheet-card').classList.remove('wide');
  s.querySelector('.sheet-card').innerHTML = `<button class="icon-btn x" data-sheet-close aria-label="Закрити">×</button>` + html;
  s.hidden = false;
  const f = focusSel && s.querySelector(focusSel);
  (f || s.querySelector('.sheet-card button, .sheet-card input')).focus();
}
function openWelcome() {
  openSheet(`<div class="welcome"><div class="welcome-star">${STAR_SVG.replace('star-svg', '')}<b>+5</b></div>
    <h2>+5 зірок на старт</h2>
    <p class="sub">Виконай сьогодні 3 справи — і отримаєш ще +2${STAR}.</p>
    <button class="btn primary" data-sheet-close>Почати</button></div>`, '.welcome .btn');
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const w = document.querySelector('.wallet'); if (w) { w.classList.remove('pulse'); void w.offsetWidth; w.classList.add('pulse'); }
}
function closeSheet() { const s = document.getElementById('sheet'); s.querySelectorAll('video').forEach(v => v.pause()); s.hidden = true; }
function timeOptions(sel) {
  let o = `<option value="">Без часу</option>`;
  for (let m = CAL_START * 60; m < CAL_END * 60; m += 30) o += `<option value="${fmtHM(m)}" ${fmtHM(m) === sel ? 'selected' : ''}>${fmtHM(m)}</option>`;
  return o;
}
const durOptions = sel => [15, 30, 60, 90, 120, 180, 240].map(m => `<option value="${m}" ${m === (sel || 60) ? 'selected' : ''}>${m < 60 ? m + ' хв' : (m / 60) + ' год'}</option>`).join('');
function dayOptions(week, sel) {
  return `<option value="">Без дня</option>` + [...Array(7)].map((_, i) => { const d = addDays(week, i), dd = parse(d); return `<option value="${d}" ${d === sel ? 'selected' : ''}>${DOW_S[dd.getDay()]}, ${fmtShort(d)}</option>`; }).join('');
}
function openTaskSheet(id) {
  const t = state.tasks.find(x => x.id === id); if (!t) return;
  const lockPrice = !isHard() && t.done;
  const priceField = isHard() ? `<label class="field"><span class="label">Зірки</span><input type="number" id="te-stars" value="${t.stars}" min="1" max="10"></label>`
    : `<label class="field"><span class="label">Складність</span><select id="te-stars" ${lockPrice ? 'disabled' : ''}>${Object.entries(DIFF).map(([k, d]) => `<option value="${k}" ${k === t.diff ? 'selected' : ''}>${d.name} · ${d.stars}${STAR}</option>`).join('')}</select></label>`;
  openSheet(`<form class="stack" style="gap:14px" data-f="task-edit" data-id="${t.id}">
    <label class="field"><span class="label">Справа</span><input type="text" id="te-text" value="${esc(t.text)}"></label>
    <label class="check-row"><input type="checkbox" id="te-done" ${t.done ? 'checked' : ''}><span>Виконано</span></label>
    <div class="fields"><label class="field"><span class="label">День</span><select id="te-day">${dayOptions(t.week, t.day)}</select></label>
      <label class="field"><span class="label">Час</span><select id="te-time">${timeOptions(t.time)}</select></label>
      <label class="field"><span class="label">Тривалість</span><select id="te-dur">${durOptions(t.dur)}</select></label></div>
    <div class="fields">${priceField} <label class="field"><span class="label">Роль</span><select id="te-role">${roleOptions(t.role)}</select></label>
      <label class="field" ${t.role && (activeGoals(t.role).length || t.goal) ? '' : 'hidden'} data-goal-wrap="te"><span class="label">Ціль</span>${goalField('te', t.role, t.goal).replace(' hidden>', '>')}</label></div>
    ${lockPrice ? '<p class="hint" style="margin:0">У базовому режимі ціну виконаної справи змінити не можна.</p>' : ''}
    ${t.done ? '' : `<button class="btn" type="button" data-a="carry-one" data-id="${t.id}">Перенести на наступний тиждень →</button>`}
    <div class="row"><button class="btn primary" type="submit">Зберегти</button><button class="btn ghost danger" type="button" data-a="sheet-del" data-id="${t.id}">Видалити справу</button></div></form>`, '#te-text');
}
function openQuickAdd(day, mins, pre = {}) {
  openSheet(`<form class="stack" style="gap:14px" data-f="quick" data-day="${day}">
    <div><h3>Нова справа</h3></div>
    <label class="field"><span class="label">Справа</span><input type="text" id="qa-text" placeholder="Що зробити"></label>
    <div class="fields"><label class="field"><span class="label">День</span><select id="qa-day">${[...Array(7)].map((_, i) => { const d = addDays(weekOf(day), i), dd = parse(d); return `<option value="${d}" ${d === day ? 'selected' : ''}>${DOW_S[dd.getDay()]}, ${fmtShort(d)}${d === today() ? ' · сьогодні' : ''}</option>`; }).join('')}</select></label></div>
    <div class="fields"><label class="field"><span class="label">Час</span><select id="qa-time">${timeOptions(mins !== null ? fmtHM(mins) : '')}</select></label>
      <label class="field"><span class="label">Тривалість</span><select id="qa-dur">${durOptions(60)}</select></label>
      <label class="field"><span class="label">${isHard() ? 'Зірки' : 'Складність'}</span>${starsField('qa-stars')}</label></div>
    ${(state.roles || []).length ? `<div class="fields"><label class="field"><span class="label">Роль</span><select id="qa-role">${roleOptions(pre.role || '')}</select></label><label class="field" ${pre.goal ? '' : 'hidden'} data-goal-wrap="qa"><span class="label">Ціль</span>${goalField('qa', pre.role || null, pre.goal || null).replace(' hidden>', '>')}</label></div>` : ''}
    <button class="btn primary" type="submit">Додати</button></form>`, '#qa-text');
}
function openDayHistory(d) {
  const T = today(), dd = parse(d), past = d < T;
  const done = state.tasks.filter(t => t.done && t.doneAt === d);
  const open = state.tasks.filter(t => t.day === d && !t.done);
  const hab = (state.habits || []).filter(h => (state.habitLog[h.id] || {})[d]);
  const chs = state.challenges.filter(c => c.checks && c.checks[d]);
  const stars = done.reduce((a, t) => a + (t.stars || 0), 0);
  const row = (t, ok) => { const r = t.role && roleById(t.role), g = t.goal && goalById(t.goal);
    const sub = [r && roleMark(r) + ' ' + esc(r.name), g && '🎯 ' + esc(g.title), ok && t.day && t.day !== d && 'план: ' + fmtShort(t.day)].filter(Boolean).join(' · ');
    return `<li class="dh-i ${ok ? 'ok' : ''}"><span class="dh-c">${ok ? CHECK : ''}</span><span class="dh-t"><b>${esc(t.text)}</b>${sub ? `<small>${sub}</small>` : ''}</span>${ok && t.stars ? `<span class="sst">+${t.stars}${STAR}</span>` : ''}<button class="sed" data-a="edit" data-id="${t.id}" aria-label="Редагувати справу">${PENCIL}</button></li>`; };
  const extra = [...hab.map(h => `<li class="dh-i ok"><span class="dh-c">${CHECK}</span><span class="dh-t"><b>${esc(h.text)}</b><small>рутина</small></span></li>`), ...chs.map(c => `<li class="dh-i ok"><span class="dh-c">${CHECK}</span><span class="dh-t"><b>${esc(c.name)}</b><small>челендж</small></span></li>`)];
  const head = `<div class="dhist-h"><button class="rnd sm" data-a="day-hist" data-d="${addDays(d, -1)}" aria-label="Попередній день">‹</button>
    <div><h3>${DOW[dd.getDay()][0].toUpperCase() + DOW[dd.getDay()].slice(1)}, ${dd.getDate()} ${MON_G[dd.getMonth()]}</h3><p class="sub" style="margin:2px 0 0">${d === T ? 'сьогодні' : C.credited[d] ? 'день зараховано ✓' : past ? 'день не зараховано' : 'попереду'}${stars ? ` · +${stars}${STAR}` : ''}</p></div>
    <button class="rnd sm" data-a="day-hist" data-d="${addDays(d, 1)}" aria-label="Наступний день">›</button></div>`;
  let body = '';
  if (done.length || extra.length) body += `<div><span class="label">Виконано · ${done.length + extra.length}</span><ul class="dh-l">${done.map(t => row(t, true)).join('')}${extra.join('')}</ul></div>`;
  if (open.length) body += `<div><span class="label">${past ? 'Не виконано' : 'Заплановано'} · ${open.length}</span><ul class="dh-l">${open.map(t => row(t, false)).join('')}</ul></div>`;
  if (!body) body = `<p class="empty" style="margin:4px 0">${past ? 'Цього дня нічого не виконано.' : 'На цей день справ немає.'}</p>`;
  openSheet(`<div class="stack dhist" style="gap:16px">${head}${body}</div>`);
}
function openPurchase(p) {
  const prev = state.purchases.filter(x => x.id !== p.id && x.date <= p.date).map(x => x.date).sort().pop() || state.joinedAt;
  const n = state.tasks.filter(t => t.done && t.doneAt >= prev && t.doneAt <= p.date).length;
  const d = Math.max(1, daysBetween(prev, p.date) + 1);
  p.stat = `${n} ${plural(n, 'справа', 'справи', 'справ')} за ${dayWord(d)}`;
  openSheet(`<div class="won"><svg class="big-star" viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR_PATH}"/></svg>
    <span class="label">Ти заробив</span><h2>${esc(p.name)}</h2><p class="sub">${p.cost}${STAR} · ${p.stat}</p>
    <p class="sub">Насолоджуйся без почуття провини — ти це заслужив.</p>
    <div class="row" style="justify-content:center"><button class="btn star" data-a="share" data-id="${p.id}">Поділитися</button><button class="btn" data-sheet-close>Готово</button></div></div>`);
}
function openPenalty(p) {
  openSheet(`<div class="stack" style="gap:12px"><h3>Тебе не було ${dayWord(p.days)}</h3>
    <p class="sub" style="margin:0">За правилами ${p.mode === 'hard' ? 'важкого' : 'базового'} режиму згоріло <b>${p.stars}${STAR}</b>${p.mode === 'hard' ? ' — усі зірки' : ' — половина зірок'}. Вогник погас.</p>
    <div class="row"><button class="btn primary" data-a="minimal-on" data-n="7">Мінімальний план на 7 днів</button><button class="btn" data-sheet-close>Почати знову</button></div></div>`);
}
function openMinimal() {
  openSheet(`<div class="stack" style="gap:12px"><h3>Мінімальний план</h3>
    <p class="sub" style="margin:0">Хвороба чи завал: мета — 1 справа на день, вогник не гасне.</p>
    <div class="row"><button class="btn primary" data-a="minimal-on" data-n="3">На 3 дні</button><button class="btn" data-a="minimal-on" data-n="7">На 7 днів</button></div></div>`);
}

/* ================= share card ================= */
async function shareCard(p) {
  const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1920;
  const g = cv.getContext('2d');
  try { await document.fonts.ready; } catch (e) {}
  const grd = g.createLinearGradient(0, 0, 0, 1920); grd.addColorStop(0, '#151A2D'); grd.addColorStop(1, '#2E3ECF');
  g.fillStyle = grd; g.fillRect(0, 0, 1080, 1920);
  g.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc((i * 397) % 1080, (i * 613) % 1920, (i % 3) + 2, 0, 7); g.fill(); }
  g.save(); g.translate(540, 640); g.scale(14, 14); g.translate(-12, -12); g.fillStyle = '#FFC23D'; g.fill(new Path2D(STAR_PATH)); g.restore();
  g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.7)'; g.font = '700 44px Manrope, sans-serif'; g.fillText('Я ЗАРОБИВ', 540, 960);
  g.fillStyle = '#fff'; g.font = '700 92px Unbounded, Manrope, sans-serif';
  const words = p.name.split(' '); let line = '', yy = 1090; const lines = [];
  for (const w of words) { const test = line ? line + ' ' + w : w; if (g.measureText(test).width > 900 && line) { lines.push(line); line = w; } else line = test; }
  lines.push(line); lines.slice(0, 3).forEach(l => { g.fillText(l, 540, yy); yy += 110; });
  g.fillStyle = '#FFC23D'; g.font = '700 56px "JetBrains Mono", monospace'; g.fillText(`${p.cost} ★ · ${p.stat || ''}`, 540, yy + 30);
  g.fillStyle = 'rgba(255,255,255,.75)'; g.font = '600 40px Manrope, sans-serif'; g.fillText('Зоряний шлях — гра у власне життя', 540, 1780);
  const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
  const file = new File([blob], 'zoryanyi-shlyakh.png', { type: 'image/png' });
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text: `Я заробив: ${p.name}` }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'zoryanyi-shlyakh.png';
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 3000);
  toast('Картинку збережено — додай її в сторіс');
}
