/* ================= header ================= */
function renderHeader() {
  document.getElementById('balance').textContent = C.balance;
  const hr = new Date().getHours();
  document.getElementById('greet').textContent = hr < 5 ? 'доброї ночі.' : hr < 12 ? 'доброго ранку.' : hr < 18 ? 'добрий день.' : hr < 23 ? 'добрий вечір.' : 'доброї ночі.';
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
const TIPS = {
  flame: 'Вогник — скільки днів поспіль ти виконуєш денну мету. Кожні 7 днів +5★.',
  wallet: 'Зірки на рахунку. Заробляєш за справи — витрачаєш на винагороди.',
  goal: 'Виконай 3 справи — і день зараховано: +2★ і вогник горить.',
  goals: 'Ціль — що хочеш досягти в ролі і до коли. Справи з цією ціллю рахуються в її прогрес.',
  notebook: 'Записуй сюди справи тижня, а потім натисни день — і справа переїде в розклад.',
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
  const sub = [t.time, r && `<span class="rd" style="--c:${roleColor(t.role) || 'var(--faint)'}"></span>${esc(r.name)}`, g && esc(g.title)].filter(Boolean).join(' · ');
  return `<li class="sr ${t.done ? 'done' : ''}" style="--c:${colorOf(t)}">
    <button class="sck" data-a="task" data-id="${t.id}" aria-label="${t.done ? 'Зняти позначку' : 'Виконано'}">${CHECK}</button>
    <button class="sb" data-a="edit" data-id="${t.id}"><b>${esc(t.text)}</b>${sub ? `<small>${sub}</small>` : ''}</button>
    ${opt.toToday ? `<button class="spill" data-a="settoday" data-id="${t.id}">Сьогодні</button>` : `<span class="sst">${t.stars}${STAR}</span>`}
  </li>`;
}
function sTile(kind, x, d) {
  if (kind === 'h') {
    const i = habitWeek(x, weekOf(d)), on = !!(state.habitLog[x.id] || {})[d];
    return `<button class="tile ${on ? 'on' : ''}" style="--c:${habitColor(x)}" data-a="habit" data-id="${x.id}" data-d="${d}">
      <span class="tic">${on ? CHECK : `<i>${esc(x.text.trim()[0] || '•').toUpperCase()}</i>`}</span><b>${esc(x.text)}</b><small>${i.done.length}/${i.need} за тиждень</small></button>`;
  }
  const on = !!x.checks[d];
  return `<button class="tile ${on ? 'on' : ''}" style="--c:var(--s4)" data-a="chday" data-id="${x.id}" data-d="${d}">
    <span class="tic">${on ? CHECK : `<i>${daysBetween(x.start, d) + 1}</i>`}</span><b>${esc(x.name)}</b><small>день ${daysBetween(x.start, d) + 1} з ${x.days}</small></button>`;
}
function viewToday() {
  const T = today(), w = weekOf(T);
  const list = state.tasks.filter(t => t.day === T).sort((a, b) => (a.done - b.done) || ((a.time || '99') < (b.time || '99') ? -1 : (a.time || '99') > (b.time || '99') ? 1 : 0));
  const pool = state.tasks.filter(t => t.week === w && !t.day && !t.done);
  const active = state.challenges.filter(c => T >= c.start && T <= addDays(c.start, c.days - 1));
  const hs = habitsOn(T), next = list.find(t => !t.done);
  const mr = mainReward(), minimalNow = state.minimal.find(p => T >= p.from && T <= p.to), rep = repairState();
  const ok = C.todayCredited, bonus = minimalNow ? 1 : 2, n = Math.min(C.todayDone, C.goal), left = C.goal - n;
  let h = `<div class="s-today">`;
  // тиждень
  h += `<div class="wk">${[...Array(7)].map((_, k) => { const d = addDays(w, k), dd = parse(d), cr = C.credited[d];
    return `<div class="wd ${d === T ? 'now' : ''} ${d > T ? 'fut' : ''}"><span>${DOW_S[dd.getDay()]}</span><b>${cr ? CHECK : dd.getDate()}</b></div>`; }).join('')}</div>`;
  h += carryNote();
  if (rep === 'need') h += `<div class="note fire"><span class="grow">Учора вогник згас. Виконай мету і ще одну справу — він повернеться.</span></div>`;
  if (rep === 'ready') h += `<div class="note fire"><span class="grow">Можна повернути вогник.</span><button class="btn star" data-a="repair">Повернути</button></div>`;
  if (rep === 'used' || rep === 'hard') h += `<div class="note fire"><span class="grow">Учора вогник згас — починаємо нову серію.</span></div>`;
  // дві головні картки
  h += `<div class="duo">
    <section class="hc">
      <small>Денна мета</small>
      <h3>${ok ? 'День<br>зараховано!' : `Ще ${left} ${plural(left, 'справа', 'справи', 'справ')}`}</h3>
      <div class="dots">${[...Array(C.goal)].map((_, k) => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</div>
      <p>${ok ? `+${bonus}${STAR} · вогник горить` : `і +${bonus}${STAR} на рахунок`}</p>
      <button class="pbtn" data-a="fab">Додати справу</button>
    </section>
    <section class="hc dark">
      ${next ? `<small>Далі${next.time ? ' · ' + next.time : ''}</small><h3>${esc(next.text)}</h3>
        <p>${next.role && roleById(next.role) ? esc(roleById(next.role).name) + ' · ' : ''}${next.stars}${STAR}</p>
        <button class="pbtn inv" data-a="task" data-id="${next.id}">Виконано</button>`
      : `<small>${list.length ? 'Усе зроблено' : 'Сьогодні порожньо'}</small><h3>${list.length ? 'Можна видихнути.' : 'Що зробиш сьогодні?'}</h3><p>${pool.length ? `${pool.length} в блокноті тижня` : ' '}</p>
        <button class="pbtn inv" data-a="${list.length ? 'go' : 'fab'}" data-tab="week">${list.length ? 'Відкрити тиждень' : 'Додати справу'}</button>`}
    </section></div>`;
  h += mr ? `<button class="social" data-a="go" data-tab="rewards"><b>${Math.max(0, C.balance)} з ${mr.cost}${STAR}</b> до «${esc(mr.name)}» · ${C.balance >= mr.cost ? 'можна забирати' : etaText(mr.cost).replace(' за твоїм темпом', '')}</button>`
    : `<button class="social" data-a="go" data-tab="rewards">Обери винагороду, до якої збираєш зірки</button>`;
  // справи
  h += `<section class="sec"><header><h2>Справи</h2><span>${list.filter(t => t.done).length} з ${list.length}</span></header>
    ${list.length ? `<ul class="slist">${list.map(t => sRow(t)).join('')}</ul>` : `<button class="empty-card" data-a="fab">+ Додай першу справу на сьогодні</button>`}</section>`;
  if (hs.length || active.length) h += `<section class="sec"><header><h2>Рутина</h2><span>${hs.filter(x => (state.habitLog[x.id] || {})[T]).length + active.filter(c => c.checks[T]).length} з ${hs.length + active.length}</span></header>
    <div class="tiles">${hs.map(x => sTile('h', x, T)).join('')}${active.map(c => sTile('c', c, T)).join('')}</div></section>`;
  if (pool.length) h += `<section class="sec"><header><h2>Блокнот тижня</h2><span>${pool.length} без дня</span></header><ul class="slist">${pool.map(t => sRow(t, { toToday: true })).join('')}</ul></section>`;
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
  let h = `<div class="stack">
    <div>${weekSwitch('calendar')}</div>
    <div class="cal-tools"><button class="icon-btn" data-a="wk" data-d="-7" aria-label="Попередній тиждень">‹</button>
      <div><h2>${fmtRange(w)}</h2><p class="sub">${isCur ? 'Поточний тиждень' : parse(w) < parse(weekOf(T)) ? 'Минулий тиждень' : 'Наступний тиждень'}</p></div>
      <button class="icon-btn" data-a="wk" data-d="7" aria-label="Наступний тиждень">›</button>${gCalendarPill()}</div>
    ${isCur ? '' : '<div><button class="btn" data-a="wk0">До поточного тижня</button></div>'}
    <section class="card"><div class="row" style="justify-content:space-between"><h3>Без дня</h3><span class="hint">тягни в календар</span></div>
      <div class="pool" data-drop="pool" style="margin-top:8px">${pool.map(chip).join('') || '<span class="empty">Усе розкладено.</span>'}</div></section>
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
  return `<div class="stack">
    <div class="day-head"><h2>Винагороди</h2><span class="kpi">На рахунку <b>${C.balance}${STAR}</b></span></div>
    <form class="card addrw" data-f="addrw"><input type="text" id="rw-name" placeholder="Назва" aria-label="Назва винагороди">
      <label class="row" style="gap:6px;flex:none"><input type="number" id="rw-cost" value="25" min="1" max="9999" aria-label="Ціна">${STAR}</label>
      <button class="btn primary" type="submit">Додати</button><span class="hint" id="rw-eta">${etaText(25)}</span></form>
    <div class="grid">${list.map(r => {
      const ready = C.balance >= r.cost, armed = ui.armed[r.id], armedDel = ui.armed['d' + r.id], isMain = mr && mr.id === r.id;
      const locked = !isHard() && r.lockedUntil && today() < r.lockedUntil;
      return `<article class="card reward ${ready ? 'ready' : ''} ${isMain ? 'main-on' : ''}">
        <div class="top-r"><h3>${esc(r.name)}${isMain ? ' <span class="tag">головна</span>' : ''}</h3><span class="price">${r.cost}${STAR}</span></div>
        <div class="bar"><i style="width:${Math.min(100, Math.max(0, C.balance) / r.cost * 100)}%"></i></div>
        <p class="hint" style="margin:0">${ready ? 'Можна забирати' : etaText(r.cost)}</p>
        ${ui.editPrice === r.id ? `<form class="row" data-f="price" data-id="${r.id}"><input type="number" id="price-${r.id}" value="${r.cost}" min="1" max="9999"><button class="btn primary" type="submit">Зберегти</button><button class="btn ghost" type="button" data-a="price-cancel">Скасувати</button>${locked ? `<span class="hint">Знизити можна з ${fmtShort(r.lockedUntil)}</span>` : ''}</form>` : ''}
        <div class="row">
          <button class="btn ${armed ? 'star' : 'primary'}" data-a="buy" data-id="${r.id}" ${ready ? '' : 'disabled'}>${armed ? `Підтвердити −${r.cost}${STAR}` : 'Забрати'}</button>
          ${isMain ? '' : `<button class="btn ghost" data-a="main" data-id="${r.id}">Головна</button>`}
          <span style="margin-left:auto" class="row"><button class="icon-btn" data-a="price-edit" data-id="${r.id}" aria-label="Змінити ціну">✎</button>
          <button class="icon-btn ${armedDel ? 'danger' : ''}" data-a="delrw" data-id="${r.id}" aria-label="Видалити">${armedDel ? '✓?' : '×'}</button></span>
        </div></article>`;
    }).join('') || '<p class="empty">Додай першу винагороду — те, що тебе справді порадує.</p>'}</div>
    ${gs.length ? `<section class="card"><h3>За цілі</h3><ul class="hist">${gs.map(g => `<li><span class="date">${g.doneAt ? '✓' : '🔒'}</span><span class="t"><b>${esc(g.reward)}</b> <span class="sub">· ${esc(g.title)}</span></span><span class="${g.doneAt ? 'goal-ok' : 'sub'}" style="white-space:nowrap">${g.doneAt ? 'заслужено' : 'до ' + fmtShort(g.deadline)}</span></li>`).join('')}</ul></section>` : ''}
    ${hist.length ? `<details class="card"><summary><b>Історія</b></summary><ul class="hist" style="margin-top:6px">${hist.map(p => p.kind === 'buy'
      ? `<li><span class="date">${fmtShort(p.date)}</span><span class="t">${esc(p.name)}</span><span class="minus">−${p.cost}${STAR}</span><button class="icon-btn" data-a="delbuy" data-id="${p.id}" aria-label="Скасувати покупку">↺</button></li>`
      : `<li><span class="date">${fmtShort(p.date)}</span><span class="t">Згоріло за ${dayWord(p.days)} без активності</span><span class="minus">−${p.stars}${STAR}</span></li>`).join('')}</ul></details>` : ''}
  </div>`;
}

/* ================= profile ================= */
function viewProfile() {
  const T = today(), minimalNow = state.minimal.find(p => T >= p.from && T <= p.to), loc = CLOUD ? readLocal() : null;
  const pw = CLOUD && account && (account.providerData || []).some(p => p.providerId === 'password');
  let h = `<div class="stack"><h2>Профіль</h2>`;
  h += CLOUD && account ? `<section class="card stack" style="gap:12px"><div class="row"><span class="av big-av">${esc((account.email || account.displayName || '?')[0].toUpperCase())}</span><div style="min-width:0;flex:1"><b class="ell" style="display:block">${esc(account.displayName || account.email)}</b>
      <p class="sub" style="margin:0">${esc(account.displayName ? account.email : (account.emailVerified || !pw ? 'Прогрес синхронізується' : 'Пошту не підтверджено'))}</p></div></div>
      <div class="row">${pw && !account.emailVerified ? '<button class="btn" data-a="verify">Підтвердити пошту</button>' : ''}${pw ? '<button class="btn" data-a="pwreset">Змінити пароль</button>' : ''}<button class="btn danger" data-a="logout">Вийти</button></div></section>`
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
  vw.className = ['today', 'roles'].includes(ui.tab) || !VIEWS[ui.tab] ? 'v5 v7' : '';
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
function openSheet(html, focusSel) {
  const s = document.getElementById('sheet');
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
function openQuickAdd(day, mins) {
  openSheet(`<form class="stack" style="gap:14px" data-f="quick" data-day="${day}">
    <div><h3>Нова справа</h3><p class="sub">${DOW[parse(day).getDay()]}, ${fmtShort(day)}</p></div>
    <label class="field"><span class="label">Справа</span><input type="text" id="qa-text" placeholder="Що зробити"></label>
    <div class="fields"><label class="field"><span class="label">Час</span><select id="qa-time">${timeOptions(mins !== null ? fmtHM(mins) : '')}</select></label>
      <label class="field"><span class="label">Тривалість</span><select id="qa-dur">${durOptions(60)}</select></label>
      <label class="field"><span class="label">${isHard() ? 'Зірки' : 'Складність'}</span>${starsField('qa-stars')}</label></div>
    ${(state.roles || []).length ? `<div class="fields"><label class="field"><span class="label">Роль</span><select id="qa-role">${roleOptions('')}</select></label><label class="field" hidden data-goal-wrap="qa"><span class="label">Ціль</span>${goalField('qa', null, null).replace(' hidden>', '>')}</label></div>` : ''}
    <button class="btn primary" type="submit">Додати в календар</button></form>`, '#qa-text');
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
