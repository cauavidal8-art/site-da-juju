// Contas a pagar: the next due date, the bills that follow, a tick for "paid". Bills come by text: "Internet 15 99,90".
const M = Modifier, { Normal, SemiBold, Bold } = FontWeight, LOCALE = "pt-BR";
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
// Black and grey, as the person's Home screen
const K = { ground: ColorProvider("#232326", "#1B1B1E"), ink: ColorProvider("#F4F4F6", "#F4F4F6"), soft: ColorProvider("#BDBDC4", "#BDBDC4"), muted: ColorProvider("#9C9CA4", "#9C9CA4"), box: ColorProvider("#333338", "#2C2C31"), line: ColorProvider("#85858D", "#85858D"), accent: ColorProvider("#F4F4F6", "#F4F4F6"), onAccent: ColorProvider("#1B1B1E", "#1B1B1E"), track: ColorProvider("#48484F", "#42424A"), late: ColorProvider("#FFB4A6", "#FFB4A6") };
const LEAF = { paper: K.accent, onMate: K.onAccent, accent: ColorProvider("#B9B9C1", "#B9B9C1"), onAccent: K.onAccent };

// from start.js, as they are
const edge = ctx => (ctx.width < 150 || ctx.height < 130 ? 16 : 20);
const say = (text, size, weight, color, m = M, more) => Text(String(text), m, { fontSize: size, fontWeight: weight, color, letterSpacing: 0, maxLines: 1, overflow: TextOverflow.Ellipsis, ...(more?.maxLines > 1 && size < 20 ? { lineHeight: size * 1.3 } : {}), ...more });
const heroSize = (value, room, most = 34) => [48, 34, 28].find(s => s <= most && [...String(value)].reduce((w, c) => w + (/[a-z .,:]/.test(c) ? 0.52 : c > "\u2E7F" ? 1 : 0.6), 0) * s <= room * 0.92) ?? 20;
const fits = (room, pitch, ctx) => Math.max(1, Math.floor(room / (pitch * Math.min(ctx.fontScale, 1.2)) + (ctx.fontScale > 1 ? 0.15 : 0)));
const paint = (d, parts) => parts.flat(20).forEach(part => part && part(d));
const scene = (w, h, ...parts) => Canvas(M.size(w, h), d => paint(d, parts));
const oval = (x, y, w, h, color, more) => d => d.drawOval({ color, topLeft: Offset(x, y), size: Size(w, h), ...more });
const rect = (x, y, w, h, color, r = 0, more) => d => d.drawRoundRect({ color, topLeft: Offset(x, y), size: Size(w, h), cornerRadius: CornerRadius(Math.min(r, w / 2, h / 2)), ...more });
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const disc = (icon, says, onClick, fill, ink, m = M, size = 40, enabled = true) => FilledIconButton(m.size(size), { onClick, enabled, colors: IconButtonDefaults.filledIconButtonColors({ containerColor: fill, contentColor: ink }) }, Icon(icon, M.size(20), { bold: true, contentDescription: says }));
const quiet = (K, text, onClick, size = 15, m = M, high = 32) => OutlinedButton(m.height(high), { onClick, shape: CircleShape, border: BorderStroke(1, K.line), colors: ButtonDefaults.outlinedButtonColors({ contentColor: K.ink }), contentPadding: PaddingValues({ horizontal: 12 }) }, say(text, size, FontWeight.Medium));
const tick = (done, ring, fill, mark, says) => Box((done ? M.size(22).background(fill, CircleShape) : M.size(22).border(2, ring, CircleShape)).semantics({ contentDescription: says }), { contentAlignment: Alignment.Center }, done ? Icon("check", M.size(14), { tint: mark, bold: true }) : null);
const leaf = (K, month, day, large) => Column(M.width(large ? 72 : 44).clip(RoundedCornerShape(large ? 16 : 10)).background(K.paper), { horizontalAlignment: Alignment.CenterHorizontally }, Box(M.fillMaxWidth().background(K.accent).padding({ vertical: large ? 4 : 3 }), { contentAlignment: Alignment.Center }, say(month, large ? 15 : 13, FontWeight.SemiBold, K.onAccent)), say(day, large ? 34 : 15, FontWeight.Bold, K.onMate, M.padding({ vertical: large ? 6 : 4 })));
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const partsOf = day => { const d = new Date(day * DAY); return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, n: d.getUTCDate(), weekday: d.getUTCDay() }; };
const sayDay = (day, locale, options = { weekday: "short", month: "short", day: "numeric" }) => formatOf(locale, { ...options, timeZone: "UTC" }).format(new Date(day * DAY));
const daysFrom = (first, n) => Array.from({ length: n }, (_, i) => first + i);
const weekOf = (day, firstWeekday = 0) => daysFrom(day - (partsOf(day).weekday - firstWeekday + 7) % 7, 7);
const daysInMonth = (year, month) => partsOf(dayAt(year, month + 1, 0)).n;
const weekdayLabels = (locale, firstWeekday = 0, width = "narrow") => daysFrom(3 + firstWeekday, 7).map(day => sayDay(day, locale, { weekday: width }));

// BILLS. {id, name, day: 1 to 31, cents or null, next: the day that is due, prev, paidOn, gone}
const inMonth = (year, month, n) => dayAt(year, month, Math.min(n, daysInMonth(year, month)));   // the 31st is the last day of a short month
const firstDue = (n, today) => { const p = partsOf(today), here = inMonth(p.year, p.month, n); return here >= today ? here : inMonth(p.year, p.month + 1, n); };
const nextDue = (n, due) => { const p = partsOf(due); return p.month === 12 ? inMonth(p.year + 1, 1, n) : inMonth(p.year, p.month + 1, n); };
const isFull = s => s.bills.length >= 100 || unescape(encodeURIComponent(JSON.stringify(s))).length > 60000;
const money = cents => "R$ " + new Intl.NumberFormat(LOCALE, { minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 }).format(cents / 100);
const dateOf = day => partsOf(day).n + " " + MONTHS[partsOf(day).month - 1];
const plural = n => n + (n === 1 ? " dia" : " dias");
const waitOf = n => (n === 0 ? "Hoje" : n === 1 ? "Amanhã" : n > 1 ? plural(n) : "Venceu");
// "Internet 15 99,90", "Aluguel dia 10 R$ 1.200", "Luz 20": the name, the day of the month, the amount (it may be left out)
const parse = text => {
  const words = text.replace(/R\$\s*/gi, " ").trim().split(/[,;]?\s+/), number = w => /^\d[\d.]*(,\d{1,2})?$/.test(w ?? ""), date = w => /^\d{1,2}(\/\d{1,2})?(\/\d{2,4})?$/.test(w ?? "");
  const said = words.findIndex((w, i) => /^dia$/i.test(w) && date(words[i + 1])), at = words.map((w, i) => (number(w) || date(w) ? i : -1)).filter(i => i >= 0);
  const dayIndex = said >= 0 ? said + 1 : at.length > 1 ? at[at.length - 2] : at[0], rest = at.filter(i => i !== dayIndex), costIndex = rest.length ? rest[rest.length - 1] : -1;
  const day = parseInt(words[dayIndex], 10), cost = costIndex < 0 ? null : words[costIndex];
  const cents = cost === null ? null : Math.round(100 * Number(/^\d+\.\d{1,2}$/.test(cost) ? cost : cost.replace(/\./g, "").replace(",", ".")));
  const name = words.filter((w, i) => i !== dayIndex && i !== costIndex && i !== said).join(" ").replace(/[,;:\s-]+$/, "");
  if (!name || !(day >= 1 && day <= 31) || (cents !== null && !(cents >= 0 && cents < 1e11))) throw new Error("name, day, amount");
  return { name, day, cents };
};
const viewOf = (ctx, editing = false) => {
  const today = dayOf(ctx.now, ctx.timeZone), late = b => today - b.due > 14;   // long overdue stands below the rest
  const rows = ctx.state.bills.filter(b => editing || !b.gone).map(b => { const paid = b.paidOn === today; return { ...b, paid, due: paid ? b.prev : b.next }; }).sort((a, b) => late(a) - late(b) || a.due - b.due || a.id - b.id);
  const open = ctx.state.bills.filter(b => !b.gone).map(b => ({ ...b, due: b.next })).sort((a, b) => late(a) - late(b) || a.due - b.due || a.id - b.id);
  return { today, rows, next: open[0] ?? null, open };
};

widget = {
  initialState: { bills: [], id: 1, edit: false },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  leftOut: { small: ["edit", "remove"] },
  actions: {
    add(ctx, a) {
      if (isFull(ctx.state)) throw new Error("full");
      const bill = parse(a.text), today = dayOf(ctx.now, ctx.timeZone);
      ctx.state.bills = [...ctx.state.bills, { id: ctx.state.id++, ...bill, next: firstDue(bill.day, today), prev: null, paidOn: null, gone: false }];
    },
    pay(ctx, a) {
      const today = dayOf(ctx.now, ctx.timeZone), b = ctx.state.bills.find(bill => bill.id === a.id);
      if (!b) return;
      if (a.value && b.paidOn !== today) { b.prev = b.next; b.next = nextDue(b.day, b.next); b.paidOn = today; }
      else if (!a.value && b.paidOn === today) { b.next = b.prev; b.prev = null; b.paidOn = null; }
    },
    edit(ctx) { ctx.state.edit = !ctx.state.edit; if (!ctx.state.edit) ctx.state.bills = ctx.state.bills.filter(b => !b.gone); },
    remove(ctx, a) { const b = ctx.state.bills.find(bill => bill.id === a.id); if (b) b.gone = !b.gone; },
  },
  lockScreen: {
    circular: ctx => { const { next, today } = viewOf(ctx), n = next ? next.due - today : null;
      return Box(M.fillMaxSize().padding(10).semantics({ contentDescription: n === null ? "Nenhuma data" : n < 0 ? "Data atrasada" : "Próxima data: " + waitOf(n) }), { contentAlignment: Alignment.Center },
        Column({ horizontalAlignment: Alignment.CenterHorizontally }, Icon("calendar", M.size(14)), Text(n === null ? "–" : n < 0 ? "!" : n, { fontSize: 18, fontWeight: Bold, lineHeight: 20, letterSpacing: 0, maxLines: 1 }))); },
    rectangular: ctx => { const { next, today } = viewOf(ctx);
      return Column(M.fillMaxSize().padding({ start: 18, end: 14, vertical: 8 }), { verticalArrangement: Arrangement.Center }, Text("Próxima data", { fontSize: 12, letterSpacing: 0, maxLines: 1 }), Text(next ? waitOf(next.due - today) : "Nenhuma", { fontSize: ctx.width < 150 ? 15 : 18, fontWeight: Bold, letterSpacing: 0, maxLines: 1 })); },
  },
  render(ctx) {
    const S = ctx.state, F = Math.min(ctx.fontScale, 1.3), E = edge(ctx), W = ctx.width - 2 * E, H = ctx.height - 2 * E;
    const small = ctx.size === "small", wide = ctx.size === "wide", large = ctx.size === "large", flat = ctx.height < 160 && wide, high = ctx.height >= 480, edit = S.edit && !small && !flat && !(wide && W < 270), { today, rows, next, open } = viewOf(ctx, edit);
    const middle = { verticalAlignment: Alignment.CenterVertically }, full = isFull(S), wait = next ? next.due - today : 0;
    const root = body => MaterialTheme({ colorScheme: { primary: K.accent, onPrimary: K.onAccent } }, Surface({ color: K.ground, contentColor: K.ink }, body));
    const add = disc("add", full ? "Lista cheia" : "Adicionar conta", action("add"), K.accent, K.onAccent, M, 40, !full);
    const pencil = rows.length ? IconButton(M.size(32).requiredSize(32), { onClick: action("edit") }, Icon(edit ? "check" : "edit", M.size(20), { tint: K.ink, contentDescription: edit ? "Concluir" : "Editar contas" })) : null;
    const date = next ? next.due : today, page = big => leaf(LEAF, MONTHS[partsOf(date).month - 1], partsOf(date).n, big);
    const title = next ? waitOf(wait) : "Sem\ncontas", under = next ? next.name : null, sizeOf = (room, most) => (next ? heroSize(title, room - 8, most) : 28);
    const big = (room, most, m = M) => say(title, sizeOf(room, most), Bold, wait < 0 ? K.late : K.ink, m, { maxLines: next ? 1 : 2 });
    // The head: the leaf holds the day that is due next, the hero says how long till then, the name stands under it
    const words = (room, most, lines = 2) => Column({ verticalArrangement: Arrangement.spacedBy(4) }, big(room, most), under ? say(under, 15, Normal, K.soft, M, { maxLines: lines }) : null);

    // The rows: a tick, the name over its date, the amount at the end (or under the name where it is narrow)
    const list = (w, room, bare = false) => {
      const thin = w < 210 * F, z = thin ? 13 : 15, third = thin && ctx.size === "tall", k = fits(room, bare ? 40 : third ? 74 : thin ? 54 : 50, ctx);
      const aw = Math.round((8 + 8.4 * Math.max(1, ...rows.map(b => (b.cents === null ? 0 : money(b.cents).length)))) * F);
      const row = (i, b) => {
        const n = b.due - today, state = b.gone ? "apagada" : b.paid ? "paga" : n < 0 ? (w < 120 * F ? "atrasada" : "há " + plural(-n)) : n === 0 ? "hoje" : n === 1 ? "amanhã" : dateOf(b.due);
        const which = b.name + ", " + (i + 1) + " de " + rows.length;
        const off = b.paid || b.gone, both = b.cents === null ? "" : state + " · " + money(b.cents), meta = thin && !third && both && both.length * 7.4 * F <= w - 38 ? both : state;
        return Row(M.fillMaxWidth().fillParentMaxHeight(1 / k), { ...middle, horizontalArrangement: Arrangement.spacedBy(edit ? 4 : 2) },
          edit ? null : Box(M.size(32, 40).toggleable(b.paid, action("pay", { id: b.id }), { role: Role.Checkbox }), { contentAlignment: Alignment.CenterStart }, tick(b.paid, K.line, K.accent, K.onAccent, (b.paid ? "Paga, " : "Marcar como paga, ") + which)),
          Column(M.weight(1), { verticalArrangement: Arrangement.spacedBy(4) }, say(b.name, z, SemiBold, off ? K.muted : K.ink, M, { maxLines: thin ? 2 : 1, ...(b.gone ? { textDecoration: TextDecoration.LineThrough } : {}) }), bare ? null : say(meta, z, Normal, !off && n < 0 ? K.late : off ? K.muted : K.soft), third && b.cents !== null ? say(money(b.cents), z, Normal, off ? K.muted : K.soft) : null),
          edit ? IconButton(M.size(32).requiredSize(32), { onClick: action("remove", { id: b.id }) }, Icon(b.gone ? "arrowBendUpLeft" : "trash", M.size(20), { tint: K.ink, contentDescription: (b.gone ? "Desfazer, " : "Remover, ") + which }))
            : thin ? null : say(b.cents === null ? "" : money(b.cents), z, SemiBold, off ? K.muted : K.ink, M.width(aw), { fontFeatureSettings: "tnum", textAlign: TextAlign.End }));
      };
      return LazyColumn(M.weight(1).fillMaxWidth(), itemsIndexed(rows, { key: (i, b) => b.id }, row));
    };

    // The weeks ahead: each due day lit, today with a ring. Numbers where they fit, else dots
    const start = weekOf(today)[0], dueDays = new Set(open.flatMap(b => [b.next, nextDue(b.day, b.next)]));
    const spoken = "Próximas semanas" + (open.length ? ", contas em " + open.slice(0, 6).map(b => dateOf(b.next)).join(", ") : ", nenhuma conta");
    const weeks = (w, h, m) => {
      if (w < 180 * F || h < 126 * F) { const lines = Math.max(2, Math.min(12, Math.floor(h / (w / 7)))), days = daysFrom(start, 7 * lines);
        return Dots(m.semantics({ contentDescription: spoken }), { data: days.map(d => (dueDays.has(d) || d === today ? 1 : d < today ? null : 0)), columns: 7, gap: 0.3, color: K.accent, empty: K.track, today: today - start }); }
      const lines = Math.max(4, Math.min(7, Math.floor((h - 20) / (30 * F)))), r = Math.min(w / 7, (h - 20 * F) / lines) - 2, size = Math.min(34, r);
      const cell = d => { const lit = dueDays.has(d) && d >= today, now = d === today; return Box(M.weight(1).fillMaxHeight(), { contentAlignment: Alignment.Center }, Box((now && !lit ? M.size(size).background(K.box, RoundedCornerShape(10)).border(2, K.accent, RoundedCornerShape(10)) : M.size(size).background(lit ? K.accent : K.box, RoundedCornerShape(10))), { contentAlignment: Alignment.Center }, say(partsOf(d).n, 13, lit || now ? Bold : Normal, lit ? K.onAccent : d < today ? K.muted : K.ink, M.width(24 * F), { textAlign: TextAlign.Center }))); };
      return Column(m.semantics({ contentDescription: spoken }), Row(M.fillMaxWidth().height(20 * F), weekdayLabels(LOCALE).map(l => Box(M.weight(1), { contentAlignment: Alignment.Center }, Box(M.size(size, 18 * F).background(K.ground, RectangleShape), { contentAlignment: Alignment.Center }, say(l.toUpperCase(), 13, Normal, K.muted))))),
        Array.from({ length: lines }, (_, i) => Row(M.fillMaxWidth().weight(1), daysFrom(start + i * 7, 7).map(cell))));
    };
    // The next 31 days as a lane: a pill on each due day, the next one lit
    const lane = w => { const ahead = open.filter(b => b.next >= today && b.next - today <= 31), x = b => 20 + (w - 32) * (b.next - today) / 31;
      return Column(M.width(w).semantics({ contentDescription: spoken }), { verticalArrangement: Arrangement.spacedBy(4) }, scene(w, 22, rect(0, 7, w, 8, K.track, 4), oval(0, 5, 12, 12, K.ink), [...ahead].reverse().map(b => rect(x(b) - 5, 0, 10, 22, b.next === next.next ? K.accent : K.muted, 99))),
        Row(M.fillMaxWidth(), { horizontalArrangement: Arrangement.SpaceBetween }, say("hoje", 13, Normal, K.soft), say(dateOf(today + 31), 13, Normal, K.soft))); };

    if (flat) return root(Row(M.fillMaxSize().padding({ horizontal: E, vertical: 12 }), { ...middle, horizontalArrangement: Arrangement.spacedBy(8) },
      Column(M.width(Math.max(76, Math.round(W * 0.3))), { verticalArrangement: Arrangement.spacedBy(2) }, next ? [big(Math.max(76, W * 0.3), 28), W >= 300 ? say(under, 13, Normal, K.soft) : null] : say(title, 17, Bold, K.ink, M, { maxLines: 2 })), rows.length ? Column(M.weight(1).fillMaxHeight(), list(W * 0.7 - 56, H)) : weeks(W * 0.7 - 56, H, M.weight(1).fillMaxHeight()), add));

    if (wide) { const roomy = W >= 270, hw = Math.max(98, Math.round(W * 0.42)), rw = W - hw - 16;
      return root(Row(M.fillMaxSize().padding(E), { horizontalArrangement: Arrangement.spacedBy(16) },
        Column(M.width(hw).fillMaxHeight(), Row(M.fillMaxWidth(), page(false), Spacer(M.weight(1)), roomy ? pencil : null, add), Spacer(M.weight(1)), words(hw, 34)),
        rows.length ? Column(M.weight(1).fillMaxHeight(), list(rw, H)) : weeks(rw, H, M.weight(1).fillMaxHeight()))); }

    // small, tall, large
    const low = small && H < 150 * F, side = large && W >= 300, bigLeaf = side || (!rows.length && W >= 118 && H >= 162 * F), gap = low ? 6 : 12, beside = low && next && W >= 180;
    const top = side ? Row(M.fillMaxWidth(), { horizontalArrangement: Arrangement.spacedBy(12) }, page(true), Column(M.weight(1).align(Alignment.CenterVertically), words(W - 180, 34)), pencil, add)
      : beside ? Row(M.fillMaxWidth(), { ...middle, horizontalArrangement: Arrangement.spacedBy(12) }, page(false), big(W - 110, 28, M.weight(1)), add)
      : Row(M.fillMaxWidth(), page(bigLeaf), Spacer(M.weight(1)), large ? pencil : null, add);
    const most = low ? 20 : small ? 28 : 34, line = (next ? sizeOf(W, most) : 56) * 1.2, topH = bigLeaf ? 86 : 50, headH = topH + (side || beside ? 0 : (low ? 6 : 8) + (line + (small || !next ? 0 : under.length * 8 > W && !large ? 42 : 22)) * F);
    const foot = ctx.size === "tall" && rows.length ? quiet(K, edit ? "Pronto" : "Editar", action("edit"), 15, M.fillMaxWidth()) : null;
    let left = H - headH - gap - (foot ? 44 : 0);
    // Few bills leave room for the weeks ahead under them; many bills get the lane, or in a high cell the weeks at the foot
    const spare = left - 12 - rows.length * (large ? 52 : 76) * F, least = large && W >= 180 * F ? 130 * F : W / 7 * 3, most2 = large ? 250 : W / 7 * 10;
    const month = !rows.length || small ? 0 : spare >= least ? Math.min(spare, most2) : high && left > 330 * F ? (W < 180 * F ? Math.round(W / 7 * 5) : 176) : 0, drawn = rows.length && large && !month && left - 58 * F >= 150 * F;
    if (month) left -= month + 12; if (drawn) left -= 42 * F + 12;
    return root(Column(M.fillMaxSize().padding(E), { verticalArrangement: Arrangement.spacedBy(gap) },
      side || beside ? top : Column({ verticalArrangement: Arrangement.spacedBy(low ? 6 : 8) }, top, small ? big(W, most) : words(W, most)),
      drawn ? lane(W) : null,
      rows.length ? list(W, left, low && !beside) : small ? null : weeks(W, left, M.weight(1).fillMaxWidth()),
      month ? weeks(W, month, M.fillMaxWidth().height(month)) : null, foot));
  },
};
