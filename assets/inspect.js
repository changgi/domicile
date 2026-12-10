/*!
 * inspect.js — 행정조사 발송확인·조사 운영 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES·STAGES·classifyRow·rowVerdict·stageOf 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거 (2026-12-08 시행본)
 *  · 「행정조사기본법」 제5조(행정조사의 근거): 법령등에 규정이 있을 때만 조사. 자발적 협조는 예외.
 *  · 제16조(개별조사계획의 수립): 사전통지 전에 계획을 세우고 목적·종류·대상·방법·기간을 담는다.
 *    같은 법 시행령 제10조: 조사의 근거, 조사원의 구성, 조사대상자 선정기준, 조사거부 시 제재를 더한다.
 *  · 제17조(조사의 사전통지): 출석요구서·보고요구서·자료제출요구서·현장출입조사서를 조사개시 7일 전까지
 *    서면으로 통지한다. 다만 ① 증거인멸 우려 ② 지정통계 작성 ③ 자발적 협조 조사는 개시와 동시에 제시하거나
 *    구두로 통지할 수 있다.
 *  · 제9조·제10조·제11조: 요구서마다 적어야 하는 항목(출석 6, 보고 5, 자료 6, 현장 7)이 정해져 있다.
 *  · 같은 법 시행령 제6조⑤: 출석요구서등을 발송한 때에는 별지 제9호서식에 따라 발송확인대장을 작성한다.
 *  · 제18조③: 연기요청을 받으면 7일 이내에 결정해 통지한다(시행령 제11조③ 별지 제7호서식).
 *  · 제11조③(증표 제시), 제13조③(영치조서 2부·입회), 제23조(통지한 사항에 한하여 조사, 추가조사는 통보 후).
 *  · 제24조: 조사 결과를 확정한 날부터 7일 이내에 통지한다(시행령 제12조⑤ 별지 제18호서식).
 *  · 제15조(중복조사의 제한), 제25조(자율신고로 갈음), 제4조⑤⑥(공표·비밀 누설·목적 외 이용 금지).
 *
 * 이 도구는 대장에 적힌 날짜와 표시만 셉니다. 조사 자체의 적법성을 판정하지 않으며,
 * 조사 담당자·기관의 판단이 우선합니다. 보존기간은 기관 기록관리기준표를 따릅니다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";
export const TODAY = Date.UTC(2026, 11, 10);

export const LIMITS = {
  noticeDays: 7,      /* 제17조① — 조사개시 7일 전까지 서면 통지 */
  decideDays: 7,      /* 제18조③ — 연기 여부 7일 이내 결정 */
  resultDays: 7,      /* 제24조 — 결과 확정일부터 7일 이내 통지 */
  resultStale: 7,     /* 결과 확정 뒤 이 기간이 지나도록 통지가 없으면 지연 */
};

export const AXES = [
  { key: "plan", ko: "근거·조사계획", en: "Basis & plan", max: 12 },
  { key: "notice", ko: "사전통지 7일", en: "Seven-day notice", max: 16 },
  { key: "paper", ko: "요구서 기재", en: "Form contents", max: 12 },
  { key: "sendbook", ko: "발송확인대장", en: "Dispatch ledger", max: 12 },
  { key: "delay", ko: "연기 결정 7일", en: "Postponement", max: 10 },
  { key: "conduct", ko: "실시·조사권", en: "Conduct", max: 12 },
  { key: "result", ko: "결과 통지 7일", en: "Result notice", max: 14 },
  { key: "record", ko: "중복·보존", en: "Duplicate & keep", max: 12 },
];

export const STAGES = [
  { key: "plan", ko: "계획", en: "Plan" },
  { key: "notice", ko: "통지", en: "Notice" },
  { key: "paper", ko: "요구서", en: "Form" },
  { key: "sendbook", ko: "발송", en: "Dispatch" },
  { key: "delay", ko: "연기", en: "Delay" },
  { key: "conduct", ko: "실시", en: "Conduct" },
  { key: "result", ko: "결과", en: "Result" },
  { key: "record", ko: "보존", en: "Keep" },
];

/* 요구서 종류별 최소 기재 항목 — 제9조①(출석 6)·제10조①(보고 5)·제10조②(자료 6)·제11조①(현장 7) */
export const FORM_MIN = { 출석: 6, 보고: 5, 자료: 6, 현장: 7 };

const COLS = {
  no: ["조사번호", "관리번호", "사건번호", "조사 no", "inspection no", "case no", "ref no", "no"],
  name: ["조사명", "조사건명", "건명", "조사내용", "inspection", "inspection name", "subject", "title"],
  target: ["조사대상", "대상", "사업장", "조사대상자", "target", "subject of inspection", "site", "business"],
  dept: ["소관부서", "부서", "조사부서", "담당부서", "department", "unit", "division"],
  basis: ["근거법령", "근거", "법령", "basis", "legal basis", "authority"],
  type: ["조사종류", "종류", "조사구분", "type", "kind", "inspection type"],
  plan: ["계획일", "조사계획일", "개별조사계획일", "plan date", "plan on", "planning date"],
  notice: ["통지일", "사전통지일", "통보일", "notice date", "notified on", "notice sent"],
  way: ["통지방법", "통보방법", "송달방법", "way", "notice method", "method of notice"],
  form: ["요구서종류", "요구서", "통지서종류", "form", "request form", "notice type"],
  items: ["요구서기재", "기재항목", "기재여부", "항목수", "form items", "items on form", "form completeness"],
  sendno: ["발송대장번호", "발송확인대장", "발송대장", "발송번호", "dispatch ledger", "dispatch no", "posting book"],
  reached: ["도달확인", "수령확인", "송달확인", "reached", "delivery confirmed", "acknowledged"],
  start: ["조사개시일", "개시일", "조사시작일", "start", "started on", "inspection start"],
  end: ["조사종료일", "종료일", "조사완료일", "end", "ended on", "inspection end"],
  delayReq: ["연기신청일", "연기요청일", "delay request", "postponement request", "delay asked"],
  delayDec: ["연기결정일", "연기결정", "delay decision", "postponement decision", "decision date"],
  staff: ["조사원", "조사자", "담당자", "staff", "inspector", "officer"],
  badge: ["증표", "증표제시", "신분증", "badge", "id shown", "credentials"],
  seizure: ["영치", "영치여부", "seizure", "seized"],
  seizureNote: ["영치조서", "영치조서번호", "seizure record", "seizure note"],
  extra: ["추가조사", "추가조사통보", "extra inspection", "additional notice"],
  resultDate: ["결과확정일", "확정일", "result date", "result confirmed", "confirmed on"],
  resultSend: ["결과통지일", "통지일(결과)", "result notice", "result notice date", "result sent", "result notified"],
  resultForm: ["결과통지서", "통지서", "result form", "notice of result", "form 18"],
  dup: ["중복확인", "중복조사확인", "duplicate check", "duplicate inspected", "prior check"],
  self: ["자율신고", "자율신고대체", "self report", "self-report", "self declaration"],
  retention: ["보존기간", "보존연한", "retention", "retention period", "retention years", "retention (yr)", "retention yr"],
  secret: ["비공개", "비공개여부", "비밀", "confidential", "confidentiality", "restricted"],
  note: ["비고", "메모", "note", "remark"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.()\-_/[\]%]/g, "");

const NONE = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|no|none|n|-|—|na|n\/a|not set|not applicable)$/i;
const YES_WORD = /(예|있음|완료|확인|제시|충족|갖춤|y|yes|done|ok|shown|confirmed|complete|met)/i;
const NO_WORD = /(없음|미|아니오|미비|누락|불충분|no|not|none|missing|absent|incomplete)/i;

const TYPE_ALIASES = [
  { key: "자발", rx: /(자발|자율|협조|voluntary|self[- ]?initiated)/i },
  { key: "공동", rx: /(공동|joint|combined)/i },
  { key: "수시", rx: /(수시|특별|임시|ad\s*hoc|occasional|special)/i },
  { key: "정기", rx: /(정기|regular|periodic|routine)/i },
];

const FORM_ALIASES = [
  { key: "현장", rx: /(현장|출입|on[- ]?site|field|site visit)/i },
  { key: "자료", rx: /(자료|서류|document|material|records request)/i },
  { key: "출석", rx: /(출석|진술|attendance|statement|appearance)/i },
  { key: "보고", rx: /(보고|report)/i },
];

const EXEMPT = /(긴급|증거\s*인멸|인멸\s*우려|지정통계|자발|협조|통계법|urgent|evasion|official statistics|voluntary)/i;

export function typeOf(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  for (const t of TYPE_ALIASES) if (t.rx.test(s)) return t.key;
  return null;
}

export function formOf(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  for (const f of FORM_ALIASES) if (f.rx.test(s)) return f.key;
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
  if (map.no === undefined && map.name === undefined && map.target === undefined) return { ok: false, error: "header" };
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
  const form = formOf(row.formRaw);
  const formMin = form ? FORM_MIN[form] : null;
  const items = parseNumber(row.itemsRaw);
  const itemsOk = (() => {
    const s = norm(row.itemsRaw);
    if (!hasText(s)) return false;
    if (/충족|완비|갖춤|예|complete|yes|met|ok/i.test(s) && !/미|no|incomplete/i.test(s)) return true;
    const n = items !== null ? items : (s.match(/\d+/g) || []).map(Number).pop();
    return formMin !== null && n !== undefined && n >= formMin;
  })();

  const plan = parseDate(row.planRaw);
  const notice = parseDate(row.noticeRaw);
  const start = parseDate(row.startRaw);
  const end = parseDate(row.endRaw);
  const delayReq = parseDate(row.delayReqRaw);
  const delayDec = parseDate(row.delayDecRaw);
  const resultDate = parseDate(row.resultDateRaw);
  const resultSend = parseDate(row.resultSendRaw);
  const retention = parseNumber(row.retentionRaw);

  const way = norm(row.wayRaw);
  const written = /(서면|우편|등기|전자|팩스|이메일|문서|내용증명|written|post|electronic|fax|email)/i.test(way);
  const oral = /(구두|전화|oral|verbal|phone|call)/i.test(way);
  const exempt = EXEMPT.test(`${row.typeRaw} ${row.noteRaw} ${row.wayRaw}`);
  const noticeGap = daysBetween(notice, start);
  const sendGap = daysBetween(notice, TODAY);
  const delayGap = daysBetween(delayReq, delayDec);
  const resultGap = daysBetween(resultDate, resultSend);
  const resultAge = resultDate === null ? null : daysBetween(resultDate, TODAY);

  const reachedText = norm(row.reachedRaw);
  const reached = YES_WORD.test(reachedText) && !NO_WORD.test(reachedText);
  const badgeText = norm(row.badgeRaw);
  const badge = YES_WORD.test(badgeText) && !NO_WORD.test(badgeText);
  const seizureText = norm(row.seizureRaw);
  const seized = /(예|있|영치|y|yes|seized)/i.test(seizureText) && !NO_WORD.test(seizureText);
  const dupText = norm(row.dupRaw);
  const dupChecked = YES_WORD.test(dupText) && !NO_WORD.test(dupText);
  const selfText = norm(row.selfRaw);
  const substituted = /(대체|갈음|자율\s*신고|substitut|accepted)/i.test(selfText);
  const secretText = norm(row.secretRaw);
  const confidential = /(비공개|비밀|대외비|confidential|restricted|closed)/i.test(secretText) && !/^(공개|open|public)$/i.test(secretText);
  const sensitive = /(개인|주민|신상|사생활|personal|private|개인정보)/i.test(`${row.targetRaw} ${row.basisRaw}`);
  const publishRisk = /(공표|공개\s*보도|publish|announce)/i.test(norm(row.noteRaw));

  return {
    type, form, formMin, items, itemsOk,
    plan, notice, start, end, delayReq, delayDec, resultDate, resultSend, retention,
    way, written, oral, exempt, noticeGap, sendGap, delayGap, resultGap, resultAge,
    reached, badge, seized, dupChecked, substituted, confidential, sensitive, publishRisk,
    hasNo: hasText(row.noRaw), hasName: hasText(row.nameRaw) || hasText(row.targetRaw),
    hasTarget: hasText(row.targetRaw), hasDept: hasText(row.deptRaw), hasBasis: hasText(row.basisRaw),
    hasStaff: hasText(row.staffRaw), hasSendNo: hasText(row.sendnoRaw), hasSeizureNote: hasText(row.seizureNoteRaw),
    hasResultForm: hasText(row.resultFormRaw),
    noticeMissing: notice === null,
    planMissing: plan === null,
    startMissing: start === null,
    endMissing: end === null,
    noticeShort: noticeGap !== null && noticeGap < LIMITS.noticeDays && !exempt,
    noticeBefore: noticeGap !== null && noticeGap < 0,
    oralOnly: oral && !written && !exempt,
    resultMissing: resultDate !== null && resultSend === null && resultAge !== null && resultAge > LIMITS.resultStale,
    resultPending: resultDate !== null && resultSend === null && (resultAge === null || resultAge <= LIMITS.resultStale),
    resultLate: resultGap !== null && resultGap > LIMITS.resultDays,
    resultBefore: resultGap !== null && resultGap < 0,
    delayMissing: delayReq !== null && delayDec === null,
    delayLate: delayGap !== null && delayGap > LIMITS.decideDays,
    retentionMissing: retention === null,
    retentionZero: retention !== null && retention <= 0,
    formUnknown: form === null,
    confidentialMissing: (sensitive || publishRisk) && !confidential,
  };
}

/* ── 점수 ─────────────────────────────────────────────── */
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

const BLOCKING = ["notice_missing", "notice_short", "result_missing", "seizure_no_record", "delay_no_decision"];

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
    const who = { sample: r.nameRaw || r.targetRaw || r.noRaw || `#${r.i}` };

    /* 1 — 근거·조사계획 */
    if (!c.hasNo) { flag("plan", r.i); add("no_missing", "low", r.i, who); }
    if (!c.hasBasis) { flag("plan", r.i); add("basis_missing", "high", r.i, who); }
    else if (/(지침|훈령|내부|guideline|internal)/i.test(r.basisRaw) && !/법|령|규칙|조례|act|law|decree|rule|ordinance/i.test(r.basisRaw)) {
      flag("plan", r.i); add("basis_weak", "med", r.i, { sample: who.sample, value: norm(r.basisRaw) });
    }
    if (!c.hasDept) { flag("plan", r.i); add("dept_missing", "low", r.i, who); }
    if (c.planMissing && !c.substituted) { flag("plan", r.i); add("plan_missing", "med", r.i, who); }

    /* 2 — 사전통지 7일 */
    if (c.noticeMissing) { flag("notice", r.i); add("notice_missing", "high", r.i, who); }
    else if (c.noticeBefore) { flag("notice", r.i); add("notice_before", "high", r.i, { sample: who.sample, value: fmtDate(c.notice) }); }
    else if (c.noticeShort) { flag("notice", r.i); add("notice_short", "high", r.i, { sample: who.sample, days: c.noticeGap }); }
    if (c.oralOnly) { flag("notice", r.i); add("notice_oral", "med", r.i, { sample: who.sample, value: c.way }); }
    if (c.startMissing) { flag("notice", r.i); add("start_missing", "med", r.i, who); }

    /* 3 — 요구서 기재 */
    if (c.formUnknown) { flag("paper", r.i); add("form_unknown", "med", r.i, who); }
    else if (!c.itemsOk) {
      flag("paper", r.i);
      add("form_items", "high", r.i, { sample: who.sample, form: c.form, need: c.formMin });
    }

    /* 4 — 발송확인대장 */
    if (!c.hasSendNo) { flag("sendbook", r.i); add("sendbook_missing", "med", r.i, who); }
    if (c.hasSendNo && !c.reached) { flag("sendbook", r.i); add("reached_missing", "low", r.i, who); }

    /* 5 — 연기 결정 7일 */
    if (c.delayMissing) { flag("delay", r.i); add("delay_no_decision", "high", r.i, who); }
    else if (c.delayLate) { flag("delay", r.i); add("delay_late", "med", r.i, { sample: who.sample, days: c.delayGap }); }

    /* 6 — 실시·조사권 */
    if (!c.hasStaff) { flag("conduct", r.i); add("staff_missing", "low", r.i, who); }
    if (!c.badge) { flag("conduct", r.i); add("badge_missing", "med", r.i, who); }
    if (c.seized && !c.hasSeizureNote) { flag("conduct", r.i); add("seizure_no_record", "high", r.i, who); }
    if (c.endMissing) { flag("conduct", r.i); add("end_missing", "med", r.i, who); }

    /* 7 — 결과 통지 7일 */
    if (c.resultMissing) { flag("result", r.i); add("result_missing", "high", r.i, { sample: who.sample, days: c.resultAge }); }
    else if (c.resultLate) { flag("result", r.i); add("result_late", "med", r.i, { sample: who.sample, days: c.resultGap }); }
    else if (c.resultBefore) { flag("result", r.i); add("result_before", "high", r.i, who); }
    if (c.resultDate === null) { flag("result", r.i); add("result_open", "low", r.i, who); }
    if (c.resultSend !== null && !c.hasResultForm) { flag("result", r.i); add("result_form", "low", r.i, who); }

    /* 8 — 중복·보존 */
    if (!c.dupChecked) { flag("record", r.i); add("dup_missing", "med", r.i, who); }
    if (c.retentionMissing) { flag("record", r.i); add("retention_missing", "low", r.i, who); }
    else if (c.retentionZero) { flag("record", r.i); add("retention_zero", "med", r.i, { sample: who.sample, value: c.retention }); }
    if (c.confidentialMissing) { flag("record", r.i); add("secret_missing", "med", r.i, who); }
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
    if (!c.hasBasis) lost += 3;
    else if (/(지침|훈령|내부|guideline|internal)/i.test(r.basisRaw) && !/법|령|규칙|조례|act|law|decree|rule|ordinance/i.test(r.basisRaw)) lost += 2;
    if (!c.hasDept) lost += 1;
    if (c.planMissing && !c.substituted) lost += 2;
    if (c.noticeMissing) lost += 5;
    else if (c.noticeBefore) lost += 4;
    else if (c.noticeShort) lost += 4;
    if (c.oralOnly) lost += 2;
    if (c.startMissing) lost += 2;
    if (c.formUnknown) lost += 2;
    else if (!c.itemsOk) lost += 4;
    if (!c.hasSendNo) lost += 3;
    if (c.hasSendNo && !c.reached) lost += 1;
    if (c.delayMissing) lost += 4;
    else if (c.delayLate) lost += 2;
    if (!c.hasStaff) lost += 1;
    if (!c.badge) lost += 2;
    if (c.seized && !c.hasSeizureNote) lost += 4;
    if (c.endMissing) lost += 2;
    if (c.resultMissing) lost += 5;
    else if (c.resultLate) lost += 2;
    else if (c.resultBefore) lost += 4;
    if (c.resultDate === null) lost += 1;
    if (c.resultSend !== null && !c.hasResultForm) lost += 1;
    if (!c.dupChecked) lost += 2;
    if (c.retentionMissing) lost += 1;
    else if (c.retentionZero) lost += 2;
    if (c.confidentialMissing) lost += 2;

    const rowFlags = {};
    for (const a of AXES) rowFlags[a.key] = flags[a.key].has(r.i);
    rowScore.push({
      i: r.i,
      title: r.nameRaw || r.targetRaw || r.noRaw || `#${r.i}`,
      kind: c.type,
      score: Math.max(0, round1(100 - lost)),
      flags: rowFlags,
      cells: {
        no: r.noRaw,
        target: r.targetRaw,
        dept: r.deptRaw,
        type: c.type,
        plan: c.plan,
        notice: c.notice,
        noticeGap: c.noticeGap,
        start: c.start,
        end: c.end,
        sendbook: r.sendnoRaw,
        reached: c.reached,
        resultDate: c.resultDate,
        resultSend: c.resultSend,
        resultGap: c.resultGap,
        retention: c.retention,
        confidential: c.confidential,
      },
    });
  }

  const rank = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => rank[a.severity] - rank[b.severity] || b.rows.length - a.rows.length);
  const highCount = findings.filter((f) => f.severity === "high").length;
  const medCount = findings.filter((f) => f.severity === "med").length;
  const lowCount = findings.filter((f) => f.severity === "low").length;
  const kind = (k) => rowScore.filter((x) => x.kind === k).length;
  const noticeShortRows = rowScore.filter((x) => x.flags.notice).length;
  const resultRows = rowScore.filter((x) => x.cells.resultDate !== null);
  const resultLateRows = rowScore.filter((x) => x.flags.result).length;
  const worst = rowScore.slice().sort((x, y) => x.score - y.score)[0] || null;
  const stats = {
    rows: rows.length,
    regular: kind("정기"),
    occasional: kind("수시"),
    joint: kind("공동"),
    voluntary: kind("자발"),
    planned: rowScore.filter((x) => x.cells.plan !== null).length,
    noticed: rowScore.filter((x) => x.cells.notice !== null).length,
    noticeShort: noticeShortRows,
    resultDone: resultRows.filter((x) => x.cells.resultSend !== null).length,
    resultOpen: resultRows.filter((x) => x.cells.resultSend === null).length,
    resultLate: resultLateRows,
    sendbook: rowScore.filter((x) => x.cells.sendbook !== "").length,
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
  out.plan = c.hasNo && c.hasBasis && c.hasDept && (!c.planMissing || c.substituted);
  out.notice = !c.noticeMissing && !c.noticeBefore && !c.noticeShort && !c.oralOnly && !c.startMissing;
  out.paper = !c.formUnknown && c.itemsOk;
  out.sendbook = c.hasSendNo && c.reached;
  out.delay = !c.delayMissing && !c.delayLate;
  out.conduct = c.hasStaff && c.badge && !(c.seized && !c.hasSeizureNote) && !c.endMissing;
  out.result = !c.resultMissing && !c.resultLate && !c.resultBefore && c.resultDate !== null;
  out.record = c.dupChecked && !c.retentionMissing && !c.retentionZero && !c.confidentialMissing;
  return out;
}

export function rowVerdict(row) {
  const st = stageOf(row);
  for (const a of AXES) if (!st[a.key]) return a.key;
  return "clear";
}

export function toCsv(result) {
  const head = ["행", "조사번호", "조사명", "조사대상", "조사종류", "통지일", "조사개시일", "사전통지일수", "결과확정일", "결과통지일", "발송대장번호", "보존기간", "판정", "점수"];
  const lines = [head.join(",")];
  const q = (v) => {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  for (const r of result && result.rows ? result.rows : []) {
    lines.push([
      r.i, r.cells.no, r.title, r.cells.target, r.kind || "",
      r.cells.notice === null ? "" : fmtDate(r.cells.notice),
      r.cells.start === null ? "" : fmtDate(r.cells.start),
      r.cells.noticeGap === null ? "" : r.cells.noticeGap,
      r.cells.resultDate === null ? "" : fmtDate(r.cells.resultDate),
      r.cells.resultSend === null ? "" : fmtDate(r.cells.resultSend),
      r.cells.sendbook, r.cells.retention === null ? "" : r.cells.retention,
      r.flags ? Object.keys(r.flags).filter((k) => r.flags[k]).join(" ") : "", r.score,
    ].map(q).join(","));
  }
  return lines.join("\n") + "\n";
}
