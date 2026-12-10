/*!
 * domicile.js — 주민등록 신고·직권조치 대장의 셈.
 * 화면(app.js)은 analyze·toCsv·AXES·STAGES·classifyRow·rowVerdict·stageOf 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거 (2026-12-10 시행본)
 *  · 「주민등록법」 제10조(신고사항), 제11조①(세대주가 신고사유 발생일부터 14일 이내 신고),
 *    제12조①(숙소 관리자 14일), 제13조①(정정신고 14일), 제16조①(전입한 날부터 14일 이내 전입신고).
 *  · 같은 법 시행령 제15조①(신고일부터 15일 이내 사후확인용 자료를 이장에게 송부),
 *    제15조②(이장은 받은 날부터 15일 이내 확인·통보, 증표 제시).
 *  · 법 제20조①(사실조사 사유), ②(최고), ③(공고), ⑤⑥(직권조치·거주불명 등록),
 *    ⑦(직권조치 사실을 14일 이내 통지, 통지할 수 없으면 공고), ⑧(조사 공무원의 증표).
 *  · 시행령 제28조⑤(최고·공고는 7일 이상의 유예기간), 제31조(통지 별지 제23호서식, 공고 별지 제24호서식).
 *  · 법 제21조①(처분일·통지일·공고일부터 30일 이내 이의신청), ②(10일 이내 심사·결정),
 *    ③(각하·기각 시 행정심판·행정소송 제기 안내).
 *  · 시행령 제60조(주민등록 관계 서류 보존기간 — 전입신고서 10년, 사실조사·직권조치 5년, 이의신청 5년).
 *
 * 이 도구는 대장에 적힌 날짜와 표시만 셉니다. 직권조치의 적법성이나 처분의 정당성을 판정하지 않으며,
 * 담당 공무원과 기관의 판단이 우선합니다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";
export const TODAY = Date.UTC(2026, 11, 10);

export const LIMITS = {
  reportDays: 14,   /* 법 제11조①·제13조①·제16조① — 신고사유 발생일부터 14일 */
  checkSend: 15,    /* 시행령 제15조① — 신고일부터 15일 이내 이장 송부 */
  checkBack: 15,    /* 시행령 제15조② — 받은 날부터 15일 이내 확인·통보 */
  grace: 7,         /* 시행령 제28조⑤ — 최고·공고의 7일 이상 유예기간 */
  notify: 14,       /* 법 제20조⑦ — 직권조치 사실 14일 이내 통지 */
  objectDays: 30,   /* 법 제21조① — 이의신청 30일 이내 */
  decideDays: 10,   /* 법 제21조② — 10일 이내 심사·결정 */
};

export const AXES = [
  { key: "intake", ko: "접수·신고인", en: "Intake", max: 12 },
  { key: "deadline", ko: "14일 신고", en: "14-day report", max: 16 },
  { key: "confirm", ko: "사후확인 15일", en: "Village check", max: 12 },
  { key: "inspect", ko: "사실조사", en: "Fact check", max: 10 },
  { key: "urge", ko: "최고·공고 7일", en: "Notice to report", max: 14 },
  { key: "action", ko: "직권조치", en: "Ex officio", max: 12 },
  { key: "notify", ko: "통지 14일", en: "14-day notice", max: 14 },
  { key: "object", ko: "이의·보존", en: "Objection & keep", max: 10 },
];

export const STAGES = [
  { key: "intake", ko: "접수", en: "Intake" },
  { key: "deadline", ko: "기한", en: "Deadline" },
  { key: "confirm", ko: "확인", en: "Check" },
  { key: "inspect", ko: "조사", en: "Inspect" },
  { key: "urge", ko: "최고", en: "Urge" },
  { key: "action", ko: "조치", en: "Action" },
  { key: "notify", ko: "통지", en: "Notice" },
  { key: "object", ko: "기록", en: "Records" },
];

const COLS = {
  no: ["접수번호", "관리번호", "사건번호", "민원번호", "case no", "receipt no", "no"],
  head: ["세대주", "세대주명", "household head", "head of household", "head"],
  person: ["대상자", "주민", "신고대상", "subject", "person", "resident"],
  addr: ["주소", "주소지", "전입지", "address", "new address"],
  dong: ["동", "읍면", "행정동", "dong", "village", "town"],
  staff: ["담당", "담당자", "접수자", "staff", "officer", "clerk"],
  type: ["신고유형", "유형", "신고종류", "type", "report type", "kind"],
  event: ["신고사유일", "사유발생일", "전입일", "변동일", "event date", "event on", "reason date"],
  report: ["신고일", "접수일", "report date", "reported on", "received on"],
  reporter: ["신고인", "신고자", "reporter", "reported by"],
  capacity: ["신고인자격", "자격", "신고인 구분", "capacity", "standing", "reporter standing"],
  delegation: ["위임", "위임장", "위임여부", "delegation", "power of attorney", "proxy"],
  receipt: ["접수증", "접수증교부", "접수증여부", "receipt", "receipt given"],
  checkSend: ["사후확인송부일", "사후확인 송부일", "송부일", "check sent", "sent to village", "village sent", "aftercheck sent"],
  checkBack: ["사후확인결과일", "사후확인 결과일", "확인결과일", "check back", "checked on", "village reply"],
  checker: ["확인자", "이장", "통장", "checker", "village head", "verifier"],
  badge: ["증표", "증표제시", "신분증", "badge", "id shown", "credentials"],
  inspect: ["사실조사일", "조사일", "fact check", "inspection date", "inspected on"],
  inspector: ["조사자", "조사원", "공무원", "inspector", "officer", "checked by"],
  basis: ["조사근거", "근거", "확인방법", "basis", "evidence", "source"],
  urge: ["최고일", "최고", "최고서", "urge date", "notice to report", "urged on"],
  urgeWay: ["최고방법", "최고서식", "최고 방법", "urge method", "form 21", "how urged"],
  grace: ["유예기간", "유예일수", "유예", "grace", "grace days", "grace period"],
  notice: ["공고일", "공고", "public notice", "noticed on", "publication"],
  excDate: ["직권조치일", "직권일", "조치일", "ex officio date", "action date", "acted on"],
  excWhat: ["조치내용", "조치", "직권조치", "action", "ex officio action", "what was done"],
  notify: ["통지일", "조치통지일", "notified on", "notice date", "notice sent"],
  notifyWay: ["통지방법", "통지서식", "notice method", "form 23", "how notified"],
  objection: ["이의신청일", "이의일", "objection", "objected on", "objection date"],
  decision: ["이의결정일", "결정일", "decision", "decided on", "decision date"],
  guide: ["불복안내", "불복안내여부", "행정심판안내", "appeal guide", "appeal guidance", "remedy"],
  retention: ["보존기간", "보존연한", "retention", "retention period", "retention years", "retention (yr)"],
  note: ["비고", "메모", "note", "remark"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.()\-_/[\]%]/g, "");

const NONE = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable)$/i;
const YES_WORD = /(예|있음|완료|교부|제시|확인|충족|y|yes|done|ok|shown|given|confirmed|met)/i;
const NO_WORD = /(없음|미|아니오|미비|누락|불충분|no|not|none|missing|absent|incomplete)/i;

const TYPE_ALIASES = [
  { key: "거주불명", rx: /(거주\s*불명|행정상\s*관리|unknown residence)/i },
  { key: "재등록", rx: /(재등록|re-?register|restore)/i },
  { key: "국외이주", rx: /(국외\s*이주|해외|emigrat|abroad)/i },
  { key: "말소", rx: /(말소|취소|remove|delet)/i },
  { key: "정정", rx: /(정정|변경|correct|amend)/i },
  { key: "전입", rx: /(전입|전출|이사|move[- ]?in|transfer)/i },
];

const CAP_ALIASES = [
  { key: "위임", rx: /(위임|대리|proxy|delegat|agent)/i },
  { key: "관리자", rx: /(관리자|숙소|시설|manager|facility)/i },
  { key: "본인", rx: /(본인|당사자|self|in person)/i },
  { key: "세대주", rx: /(세대주|household head|head)/i },
];

const EXC_WORDS = /(정정|말소|거주\s*불명|등록|correct|delet|unknown)/i;
const SKIP_CHECK = /(확정일자|계약서|생략|skip|waived|임대차)/i;

export function typeOf(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  for (const t of TYPE_ALIASES) if (t.rx.test(s)) return t.key;
  return null;
}

export function capacityOf(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  for (const c of CAP_ALIASES) if (c.rx.test(s)) return c.key;
  return null;
}

export function parseNumber(raw) {
  if (raw === null || raw === undefined) return null;
  const s = String(raw).replace(/[,\s원년개월일]/g, "").replace(/[^0-9.\-]/g, "");
  if (s === "" || s === "-" || s === ".") return null;
  const v = Number(s);
  return Number.isFinite(v) ? v : null;
}

export function parseDate(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  let m = s.match(/^(\d{4})[-./년]\s*(\d{1,2})[-./월]\s*(\d{1,2})일?$/);
  if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3]);
  m = s.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3]);
  m = s.match(/^(\d{1,2})[-./](\d{1,2})$/);
  if (m) return Date.UTC(2026, +m[1] - 1, +m[2]);
  return null;
}

export function fmtDate(ms) {
  if (ms === null || ms === undefined) return "—";
  const d = new Date(ms);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}`;
}

export function daysBetween(a, b) {
  if (a === null || b === null || a === undefined || b === undefined) return null;
  return Math.round((b - a) / 86400000);
}

export function hasText(raw) {
  const s = norm(raw);
  return s !== "" && !NONE.test(low(s));
}

const yes = (raw) => {
  const s = norm(raw);
  return hasText(s) && YES_WORD.test(s) && !NO_WORD.test(s);
};

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const cands = [["\t", (line.match(/\t/g) || []).length], [",", (line.match(/,/g) || []).length], [";", (line.match(/;/g) || []).length]];
  cands.sort((a, b) => b[1] - a[1]);
  return cands[0][1] > 0 ? cands[0][0] : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"') {
        if (line[i + 1] === '"') { cur += '"'; i++; } else quoted = false;
      } else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((c) => c.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.no === undefined && map.person === undefined && map.head === undefined) return { ok: false, error: "header" };
  const fields = Object.keys(COLS);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const rec = { i: rows.length + 1, line: i + 1 };
    for (const f of fields) rec[`${f}Raw`] = map[f] === undefined ? "" : norm(cells[map[f]]);
    rows.push(rec);
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

const round1 = (v) => Math.round(v * 10) / 10;

/* ── 행의 성격 ───────────────────────────────────────── */
export function classifyRow(row) {
  const type = typeOf(row.typeRaw);
  const capacity = capacityOf(row.capacityRaw);
  const event = parseDate(row.eventRaw);
  const report = parseDate(row.reportRaw);
  const checkSend = parseDate(row.checkSendRaw);
  const checkBack = parseDate(row.checkBackRaw);
  const inspect = parseDate(row.inspectRaw);
  const urge = parseDate(row.urgeRaw);
  const notice = parseDate(row.noticeRaw);
  const excDate = parseDate(row.excDateRaw);
  const notify = parseDate(row.notifyRaw);
  const objection = parseDate(row.objectionRaw);
  const decision = parseDate(row.decisionRaw);
  const grace = parseNumber(row.graceRaw);
  const retention = parseNumber(row.retentionRaw);

  const reportGap = daysBetween(event, report);
  const sendGap = daysBetween(report, checkSend);
  const backGap = daysBetween(checkSend, checkBack);
  const notifyGap = daysBetween(excDate, notify);
  const decideGap = daysBetween(objection, decision);
  const objectAge = objection === null ? null : daysBetween(notify !== null ? notify : notice, objection);
  const notifyAge = excDate === null || notify !== null ? null : daysBetween(excDate, TODAY);

  const skipCheck = SKIP_CHECK.test(`${row.noteRaw} ${row.basisRaw}`);
  const exOfficio = type === "정정" || type === "말소" || type === "거주불명" || hasText(row.excWhatRaw);
  const badgeOk = yes(row.badgeRaw);
  const receiptOk = yes(row.receiptRaw);
  const delegationOk = yes(row.delegationRaw);
  const guideOk = yes(row.guideRaw);
  const basisText = norm(row.basisRaw);
  const basisOk = /(공부|통장|이장|현지|확인|건축물|전입|공적|official|register|certificate|village)/i.test(basisText);
  const urgeWay = norm(row.urgeWayRaw);
  const urgeByForm = /(별지|서식|21|서면|문자|우편|form|written|sms|post)/i.test(urgeWay);
  const notifyWay = norm(row.notifyWayRaw);
  const notifyByForm = /(별지|23|24|서식|서면|공고|form|written|post|public)/i.test(notifyWay);

  return {
    type, capacity, event, report, checkSend, checkBack, inspect, urge, notice, excDate, notify, objection, decision,
    grace, retention, reportGap, sendGap, backGap, notifyGap, decideGap, objectAge, notifyAge,
    skipCheck, exOfficio, badgeOk, receiptOk, delegationOk, guideOk, basisOk, urgeByForm, notifyByForm,
    hasNo: hasText(row.noRaw),
    hasPerson: hasText(row.personRaw) || hasText(row.headRaw),
    hasAddr: hasText(row.addrRaw),
    hasStaff: hasText(row.staffRaw),
    hasReporter: hasText(row.reporterRaw),
    hasChecker: hasText(row.checkerRaw),
    hasInspector: hasText(row.inspectorRaw),
    hasUrgeWay: hasText(urgeWay),
    hasNotifyWay: hasText(notifyWay),
    hasExc: hasText(row.excWhatRaw),
    reportMissing: report === null,
    eventMissing: event === null,
    late: reportGap !== null && reportGap > LIMITS.reportDays,
    before: reportGap !== null && reportGap < 0,
    sendMissing: checkSend === null,
    sendLate: sendGap !== null && sendGap > LIMITS.checkSend,
    backMissing: checkSend !== null && checkBack === null,
    backLate: backGap !== null && backGap > LIMITS.checkBack,
    inspectMissing: inspect === null,
    urgeMissing: urge === null,
    graceMissing: grace === null,
    graceShort: grace !== null && grace < LIMITS.grace,
    noticeMissing: false,
    notifyMissing: excDate !== null && notify === null && notifyAge !== null && notifyAge > LIMITS.notify,
    notifyLate: notifyGap !== null && notifyGap > LIMITS.notify,
    notifyBefore: notifyGap !== null && notifyGap < 0,
    decisionMissing: objection !== null && decision === null,
    decisionLate: decideGap !== null && decideGap > LIMITS.decideDays,
    objectionLate: objectAge !== null && objectAge > LIMITS.objectDays,
    retentionMissing: retention === null,
    retentionZero: retention !== null && retention <= 0,
    capacityUnknown: capacity === null,
    delegationMissing: capacity === "위임" && !delegationOk,
  };
}

export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score, blocked = false) {
  if (blocked) return "blocked";
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

const BLOCKING = ["report_late", "urge_missing", "notify_missing", "exc_without_basis"];

/* ── 판정 ─────────────────────────────────────────────── */
export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;

  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) { f = { code, severity, rows: [], data: {} }; findings.push(f); }
    const list = Array.isArray(row) ? row : row == null ? [] : [row];
    for (const v of list) if (!f.rows.includes(v)) f.rows.push(v);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = f.data[k] === undefined ? v : Math.max(v, f.data[k]);
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const flag = (axis, row) => flags[axis].add(row);

  for (const r of rows) {
    const c = classifyRow(r);
    const who = { sample: r.personRaw || r.headRaw || r.noRaw || `#${r.i}` };

    /* 1 — 접수·신고인 */
    if (!c.hasNo) { flag("intake", r.i); add("no_missing", "low", r.i, who); }
    if (!c.hasAddr) { flag("intake", r.i); add("addr_missing", "med", r.i, who); }
    if (!c.hasReporter) { flag("intake", r.i); add("reporter_missing", "high", r.i, who); }
    if (c.capacityUnknown) { flag("intake", r.i); add("capacity_unknown", "med", r.i, who); }
    if (c.delegationMissing) { flag("intake", r.i); add("delegation_missing", "med", r.i, who); }
    if (!c.receiptOk) { flag("intake", r.i); add("receipt_missing", "low", r.i, who); }

    /* 2 — 14일 신고 */
    if (c.reportMissing) { flag("deadline", r.i); add("report_missing", "high", r.i, who); }
    else if (c.eventMissing) { flag("deadline", r.i); add("event_missing", "med", r.i, who); }
    else if (c.before) { flag("deadline", r.i); add("report_before", "high", r.i, { sample: who.sample, value: fmtDate(c.report) }); }
    else if (c.late) { flag("deadline", r.i); add("report_late", "high", r.i, { sample: who.sample, days: c.reportGap }); }

    /* 3 — 사후확인 15일 */
    if (!c.skipCheck) {
      if (c.sendMissing) { flag("confirm", r.i); add("check_send_missing", "med", r.i, who); }
      else if (c.sendLate) { flag("confirm", r.i); add("check_send_late", "med", r.i, { sample: who.sample, days: c.sendGap }); }
      if (c.checkSend !== null && c.backMissing) { flag("confirm", r.i); add("check_back_missing", "med", r.i, who); }
      else if (c.backLate) { flag("confirm", r.i); add("check_back_late", "med", r.i, { sample: who.sample, days: c.backGap }); }
      if (!c.hasChecker) { flag("confirm", r.i); add("checker_missing", "low", r.i, who); }
    }

    /* 4 — 사실조사 */
    if (c.exOfficio) {
      if (c.inspectMissing) { flag("inspect", r.i); add("inspect_missing", "med", r.i, who); }
      if (!c.hasInspector) { flag("inspect", r.i); add("inspector_missing", "low", r.i, who); }
      if (!c.badgeOk) { flag("inspect", r.i); add("badge_missing", "med", r.i, who); }
    }

    /* 5 — 최고·공고 7일 */
    if (c.exOfficio) {
      if (c.urgeMissing && c.notice === null) { flag("urge", r.i); add("urge_missing", "high", r.i, who); }
      else if (c.urgeMissing) { flag("urge", r.i); add("urge_skipped", "med", r.i, who); }
      else {
        if (!c.hasUrgeWay) { flag("urge", r.i); add("urge_way_missing", "low", r.i, who); }
        else if (!c.urgeByForm) { flag("urge", r.i); add("urge_way_weak", "low", r.i, { sample: who.sample, value: c.urgeWay }); }
        if (c.graceMissing) { flag("urge", r.i); add("grace_missing", "med", r.i, who); }
        else if (c.graceShort) { flag("urge", r.i); add("grace_short", "high", r.i, { sample: who.sample, days: c.grace }); }
      }
    }

    /* 6 — 직권조치 */
    if (c.exOfficio) {
      if (!c.hasExc) { flag("action", r.i); add("exc_missing", "high", r.i, who); }
      if (c.excDate === null) { flag("action", r.i); add("exc_date_missing", "high", r.i, who); }
      if (!c.basisOk) { flag("action", r.i); add("exc_without_basis", "high", r.i, who); }
    }

    /* 7 — 통지 14일 */
    if (c.excDate !== null) {
      if (c.notifyMissing) { flag("notify", r.i); add("notify_missing", "high", r.i, { sample: who.sample, days: c.notifyAge }); }
      else if (c.notifyLate) { flag("notify", r.i); add("notify_late", "med", r.i, { sample: who.sample, days: c.notifyGap }); }
      else if (c.notifyBefore) { flag("notify", r.i); add("notify_before", "high", r.i, who); }
      else if (c.notify !== null && !c.hasNotifyWay) { flag("notify", r.i); add("notify_way_missing", "low", r.i, who); }
    }

    /* 8 — 이의·보존 */
    if (c.objection !== null) {
      if (c.decisionMissing) { flag("object", r.i); add("decision_missing", "high", r.i, who); }
      else if (c.decisionLate) { flag("object", r.i); add("decision_late", "med", r.i, { sample: who.sample, days: c.decideGap }); }
      if (c.objectionLate) { flag("object", r.i); add("objection_late", "med", r.i, { sample: who.sample, days: c.objectAge }); }
      if (c.decision !== null && !c.guideOk) { flag("object", r.i); add("guide_missing", "med", r.i, who); }
    }
    if (c.retentionMissing) { flag("object", r.i); add("retention_missing", "low", r.i, who); }
    else if (c.retentionZero) { flag("object", r.i); add("retention_zero", "med", r.i, { sample: who.sample, value: c.retention }); }
  }

  const axes = {};
  for (const a of AXES) {
    const ratio = rows.length > 0 ? Math.min(1, flags[a.key].size / rows.length) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  const rowScore = [];
  for (const r of rows) {
    const c = classifyRow(r);
    let lost = 0;
    if (!c.hasNo) lost += 1;
    if (!c.hasAddr) lost += 2;
    if (!c.hasReporter) lost += 3;
    if (c.capacityUnknown) lost += 2;
    if (c.delegationMissing) lost += 2;
    if (!c.receiptOk) lost += 1;
    if (c.reportMissing) lost += 5;
    else if (c.eventMissing) lost += 2;
    else if (c.before) lost += 4;
    else if (c.late) lost += 4;
    if (!c.skipCheck) {
      if (c.sendMissing) lost += 3;
      else if (c.sendLate) lost += 2;
      if (c.checkSend !== null && c.backMissing) lost += 3;
      else if (c.backLate) lost += 2;
      if (!c.hasChecker) lost += 1;
    }
    if (c.exOfficio) {
      if (c.inspectMissing) lost += 2;
      if (!c.hasInspector) lost += 1;
      if (!c.badgeOk) lost += 2;
      if (c.urgeMissing && c.notice === null) lost += 4;
      else if (c.graceMissing) lost += 2;
      else if (c.graceShort) lost += 4;
      if (!c.hasUrgeWay && c.urge !== null) lost += 1;
      if (!c.hasExc) lost += 4;
      if (c.excDate === null) lost += 3;
      if (!c.basisOk) lost += 3;
    }
    if (c.excDate !== null) {
      if (c.notifyMissing) lost += 4;
      else if (c.notifyLate) lost += 2;
      else if (c.notifyBefore) lost += 4;
      else if (c.notify !== null && !c.hasNotifyWay) lost += 1;
    }
    if (c.objection !== null) {
      if (c.decisionMissing) lost += 3;
      else if (c.decisionLate) lost += 2;
      if (c.objectionLate) lost += 2;
      if (c.decision !== null && !c.guideOk) lost += 2;
    }
    if (c.retentionMissing) lost += 1;
    else if (c.retentionZero) lost += 2;

    const rowFlags = {};
    for (const a of AXES) rowFlags[a.key] = flags[a.key].has(r.i);
    rowScore.push({
      i: r.i,
      title: r.personRaw || r.headRaw || r.noRaw || `#${r.i}`,
      kind: c.type,
      score: Math.max(0, round1(100 - lost)),
      flags: rowFlags,
      cells: {
        no: r.noRaw,
        head: r.headRaw,
        person: r.personRaw,
        addr: r.addrRaw,
        event: c.event,
        report: c.report,
        reportGap: c.reportGap,
        excDate: c.excDate,
        notify: c.notify,
        notifyGap: c.notifyGap,
        urge: c.urge,
        grace: c.grace,
        retention: c.retention,
        exc: r.excWhatRaw,
      },
    });
  }

  const rank = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => rank[a.severity] - rank[b.severity] || b.rows.length - a.rows.length);
  const highCount = findings.filter((f) => f.severity === "high").length;
  const medCount = findings.filter((f) => f.severity === "med").length;
  const lowCount = findings.filter((f) => f.severity === "low").length;
  const kind = (k) => rowScore.filter((x) => x.kind === k).length;
  const worst = rowScore.slice().sort((x, y) => x.score - y.score)[0] || null;
  const stats = {
    rows: rows.length,
    moved: kind("전입"),
    corrected: kind("정정"),
    removed: kind("말소"),
    unknown: kind("거주불명"),
    late: rowScore.filter((x) => x.flags.deadline).length,
    checkLate: rowScore.filter((x) => x.flags.confirm).length,
    urgeShort: rowScore.filter((x) => x.flags.urge).length,
    notified: rowScore.filter((x) => x.cells.notify !== null).length,
    notifyOpen: rowScore.filter((x) => x.cells.excDate !== null && x.cells.notify === null).length,
    retentionMissing: rowScore.filter((x) => x.cells.retention === null).length,
    axisRows: Object.fromEntries(AXES.map((a) => [a.key, flags[a.key].size])),
    findings: findings.length,
    highCount, medCount, lowCount,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
    worst,
    worstRows: rowScore.filter((x) => x.score < 75).length,
  };
  const blocked = findings.some((f) => f.severity === "high" && BLOCKING.includes(f.code));
  return {
    ok: true,
    score,
    grade: gradeOf(score),
    band: bandOf(score, blocked),
    blocked,
    axes,
    findings,
    rows: rowScore,
    stats,
    ruleDate: RULE_DATE,
    version: VERSION,
  };
}

export function stageOf(row) {
  const c = classifyRow(row);
  const out = {};
  out.intake = c.hasNo && c.hasAddr && c.hasReporter && !c.capacityUnknown && !c.delegationMissing && c.receiptOk;
  out.deadline = !c.reportMissing && !c.eventMissing && !c.late && !c.before;
  out.confirm = c.skipCheck || (!c.sendMissing && !c.sendLate && !c.backMissing && !c.backLate && c.hasChecker);
  out.inspect = !c.exOfficio || (!c.inspectMissing && c.hasInspector && c.badgeOk);
  out.urge = !c.exOfficio || ((!c.urgeMissing || c.notice !== null) && !c.graceMissing && !c.graceShort);
  out.action = !c.exOfficio || (c.hasExc && c.excDate !== null && c.basisOk);
  out.notify = c.excDate === null || (!c.notifyMissing && !c.notifyLate && !c.notifyBefore);
  out.object = (c.objection === null || (!c.decisionMissing && !c.decisionLate && !c.objectionLate && (c.decision === null || c.guideOk))) && !c.retentionMissing && !c.retentionZero;
  return out;
}

export function rowVerdict(row) {
  const st = stageOf(row);
  for (const a of AXES) if (!st[a.key]) return a.key;
  return "clear";
}

export function toCsv(result) {
  const head = ["행", "접수번호", "대상자", "신고유형", "신고사유일", "신고일", "신고일수", "직권조치일", "통지일", "통지일수", "보존기간", "판정", "점수"];
  const lines = [head.join(",")];
  const q = (v) => {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  for (const r of result && result.rows ? result.rows : []) {
    lines.push([
      r.i, r.cells.no, r.title, r.kind || "",
      r.cells.event === null ? "" : fmtDate(r.cells.event),
      r.cells.report === null ? "" : fmtDate(r.cells.report),
      r.cells.reportGap === null ? "" : r.cells.reportGap,
      r.cells.excDate === null ? "" : fmtDate(r.cells.excDate),
      r.cells.notify === null ? "" : fmtDate(r.cells.notify),
      r.cells.notifyGap === null ? "" : r.cells.notifyGap,
      r.cells.retention === null ? "" : r.cells.retention,
      r.flags ? Object.keys(r.flags).filter((k) => r.flags[k]).join(" ") : "", r.score,
    ].map(q).join(","));
  }
  return lines.join("\n") + "\n";
}
