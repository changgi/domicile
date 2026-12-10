/*!
 * app.js — Domicile 화면. 셈은 domicile.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, STAGES, fmtDate } from "./domicile.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");
const pl = (n, one, many) => `${NF.format(n)} ${n === 1 ? one : many}`;
const pc = (n) => pl(n, "row", "rows");
const pn = (n) => pl(n, "finding", "findings");

let state = null;
let filter = "all";
let codeFilter = "all";

const KIND = {
  ko: { 전입: "전입", 정정: "정정", 말소: "말소", 거주불명: "거주불명", 재등록: "재등록", 국외이주: "국외이주" },
  en: { 전입: "Move-in", 정정: "Correction", 말소: "Removal", 거주불명: "Unknown residence", 재등록: "Re-register", 국외이주: "Emigration" },
};
const kindLabel = (k) => (k ? (KIND[EN ? "en" : "ko"][k] || k) : "—");

const d1 = (value) => Number(value).toFixed(1);
const clip = (s, n) => {
  const t = String(s || "");
  return t.length > n ? t.slice(0, n) + "…" : t;
};

const T = {
  ko: {
    ready: (s) => `대장 ${NF.format(s.stats.rows)}건 · 전입 ${NF.format(s.stats.moved)} · 정정 ${NF.format(s.stats.corrected)} · 14일 초과 ${NF.format(s.stats.late)} · 통지 미완 ${NF.format(s.stats.notifyOpen)} · 기준일 ${s.ruleDate}`,
    empty: "대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: "머리글에서 접수번호(또는 대상자·세대주) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v} · 신호 8`,
    axesNote: (p) => `${p} / 8 신호 만점`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 월말 정리와 다음 달 사실조사 계획입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      no_missing: { title: (d) => `접수번호가 없는 행 ${NF.format(d.n)}건`, text: () => `번호가 없으면 접수증·통지서·사실조사 조서와 이 대장을 서로 맞출 수 없습니다.` },
      addr_missing: { title: (d) => `주소가 비어 있는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 주소가 없으면 전입·전출과 사후확인 대상을 특정할 수 없습니다.` },
      reporter_missing: { title: (d) => `신고인이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 신고는 세대주가 하는 것이 원칙이고, 대신할 때는 법이 정한 사람이 합니다(법 제11조).` },
      capacity_unknown: { title: (d) => `신고인 자격을 알아보지 못한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 세대주·본인·위임·관리자 가운데 하나로 적어 주세요.` },
      delegation_missing: { title: (d) => `위임 신고인데 위임장이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 세대주를 대신하는 위임은 배우자·직계혈족 등 법이 정한 사람이 위임을 받아야 합니다(법 제11조①3호).` },
      receipt_missing: { title: (d) => `접수증 교부가 없는 행 ${NF.format(d.n)}건`, text: () => `신고를 수리하면 신청한 사람에게 접수증을 내주어야 합니다(시행령 제16조).` },
      report_missing: { title: (d) => `신고일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 신고일이 없으면 14일 기한과 사후확인 기한을 셀 수 없습니다.` },
      event_missing: { title: (d) => `신고사유일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 전입·정정·말소 사유가 생긴 날을 적어야 14일을 셀 수 있습니다(법 제11조①·제16조①).` },
      report_before: { title: (d) => `신고일이 사유일보다 앞선 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 신고일 ${d.value}. 사유가 생기기 전에 신고할 수는 없습니다.` },
      report_late: { title: (d) => `14일을 넘겨 신고한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 사유일부터 ${NF.format(d.days)}일 만에 신고했습니다. 전입은 전입한 날부터 14일 이내입니다(법 제16조①).` },
      check_send_missing: { title: (d) => `사후확인 송부일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 신고일부터 15일 이내에 사후확인용 자료를 이장에게 보내야 합니다(시행령 제15조①).` },
      check_send_late: { title: (d) => `사후확인 송부가 15일을 넘긴 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)}일 만에 보냈습니다.` },
      check_back_missing: { title: (d) => `사후확인 결과가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 이장은 받은 날부터 15일 이내에 확인 결과를 알려야 합니다(시행령 제15조②).` },
      check_back_late: { title: (d) => `사후확인 결과가 15일을 넘긴 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)}일 만에 돌아왔습니다.` },
      checker_missing: { title: (d) => `확인자가 없는 행 ${NF.format(d.n)}건`, text: () => `사후확인은 이장이 증표를 내보이고 확인한 뒤 결과를 알리는 절차입니다(시행령 제15조②).` },
      inspect_missing: { title: (d) => `사실조사 기록이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 직권조치 전에 사실조사나 공부·통장 확인이 있어야 합니다(법 제20조①⑤).` },
      inspector_missing: { title: (d) => `조사자가 없는 행 ${NF.format(d.n)}건`, text: () => `조사한 사람을 적어야 증표 제시와 조사 범위를 확인할 수 있습니다(법 제20조⑧).` },
      badge_missing: { title: (d) => `증표 제시가 확인되지 않은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 조사 공무원은 권한을 나타내는 증표를 지니고 내보여야 합니다(법 제20조⑧).` },
      urge_missing: { title: (d) => `최고도 공고도 없이 직권조치한 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 신고하지 않았으면 먼저 기간을 정해 최고하고, 최고할 수 없으면 공고해야 합니다(법 제20조②③).` },
      urge_skipped: { title: (d) => `최고 없이 공고로 넘어간 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 최고할 수 없었던 사유를 비고에 남기세요(법 제20조③).` },
      urge_way_missing: { title: (d) => `최고 방법이 비어 있는 행 ${NF.format(d.n)}건`, text: () => `최고는 별지 제21호서식, 공고는 별지 제22호서식으로 합니다(시행령 제28조①②).` },
      urge_way_weak: { title: (d) => `최고 방법이 서식이 아닌 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — “${d.value}”로 적혀 있습니다. 서식·문자·우편 가운데 무엇으로 했는지 남기세요.` },
      grace_missing: { title: (d) => `최고·공고의 유예기간이 비어 있는 행 ${NF.format(d.n)}건`, text: () => `최고와 공고에는 7일 이상의 유예기간을 두어야 합니다(시행령 제28조⑤).` },
      grace_short: { title: (d) => `유예기간이 7일에 못 미친 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)}일입니다. 직권조치 전에 7일 이상 기다려야 합니다(시행령 제28조⑤).` },
      exc_missing: { title: (d) => `조치 내용이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 정정·말소·거주불명 등록 가운데 무엇을 했는지 적어야 합니다.` },
      exc_date_missing: { title: (d) => `직권조치일이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 조치일이 없으면 14일 통지 기한을 셀 수 없습니다.` },
      exc_without_basis: { title: (d) => `직권조치 근거가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 사실조사, 공부상 근거, 통장·이장 확인 가운데 무엇에 따라 조치했는지 남기세요(법 제20조⑤).` },
      notify_missing: { title: (d) => `직권조치를 통지하지 않은 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 조치한 뒤 ${NF.format(d.days)}일이 지났습니다. 14일 이내에 알려야 합니다(법 제20조⑦).` },
      notify_late: { title: (d) => `통지가 14일을 넘긴 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)}일 만에 통지했습니다.` },
      notify_before: { title: (d) => `통지일이 조치일보다 앞선 행 ${NF.format(d.n)}건`, text: () => `조치하기 전에 통지할 수는 없습니다. 두 날짜를 확인하세요.` },
      notify_way_missing: { title: (d) => `통지 방법이 비어 있는 행 ${NF.format(d.n)}건`, text: () => `통지는 별지 제23호서식, 공고는 별지 제24호서식입니다(시행령 제31조).` },
      decision_missing: { title: (d) => `이의신청에 결정이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 이의신청은 받은 날부터 10일 이내에 심사·결정해야 합니다(법 제21조②).` },
      decision_late: { title: (d) => `이의 결정이 10일을 넘긴 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)}일 만에 결정했습니다.` },
      objection_late: { title: (d) => `이의신청이 30일을 넘긴 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 처분일·통지일·공고일부터 ${NF.format(d.days)}일 만의 신청입니다. 접수 경위를 남기세요(법 제21조①).` },
      guide_missing: { title: (d) => `불복 안내가 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 각하·기각 결정이면 행정심판·행정소송을 제기할 수 있다는 취지를 함께 알려야 합니다(법 제21조③).` },
      retention_missing: { title: (d) => `보존기간이 비어 있는 행 ${NF.format(d.n)}건`, text: () => `전입신고서 10년, 사실조사·직권조치 5년, 이의신청 5년입니다(시행령 제60조).` },
      retention_zero: { title: (d) => `보존기간이 0년인 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.value)}년으로 적혔습니다. 직권조치·이의신청 기록은 증명 자료로 남습니다.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 월말 정리와 다음 달 사실조사 계획입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      intake: "접수증을 내주고 신고인 자격과 위임을 확인합니다. 위임 신고는 배우자·직계혈족 등 법이 정한 사람만 할 수 있습니다.",
      deadline: "사유일을 먼저 적고, 전입은 14일 안에 신고받습니다. 지난 신고는 접수 경위를 비고에 남깁니다.",
      confirm: "신고일부터 15일 안에 사후확인용 자료를 이장에게 보내고, 15일 안에 결과를 받아 확인자 이름을 적습니다.",
      inspect: "직권조치 전에 사실조사를 하고, 조사 공무원이 증표를 제시했는지 남깁니다.",
      urge: "최고는 별지 제21호서식으로 하고 7일 이상 유예합니다. 최고할 수 없을 때만 공고로 넘어갑니다.",
      action: "조치일과 근거(사실조사·공부·통장 확인)를 적고, 거주불명은 행정상 관리주소를 함께 남깁니다.",
      notify: "조치한 날부터 14일 안에 별지 제23호서식으로 알리고, 알릴 수 없으면 별지 제24호서식으로 공고합니다.",
      object: "이의신청은 30일 안에 받고 10일 안에 결정합니다. 각하·기각이면 행정심판·행정소송 안내를 넣고 보존기간을 채웁니다.",
    },
    report: (r) => [
      `주민등록 대장 ${NF.format(r.stats.rows)}건을 접수·신고인, 14일 신고, 사후확인 15일, 사실조사, 최고·공고 7일, 직권조치, 통지 14일, 이의·보존의 여덟 신호에 견주었습니다(기준일 ${r.ruleDate}).`,
      `신고유형은 전입 ${NF.format(r.stats.moved)}건·정정 ${NF.format(r.stats.corrected)}건·말소 ${NF.format(r.stats.removed)}건·거주불명 ${NF.format(r.stats.unknown)}건입니다. 14일을 넘긴 신고는 ${NF.format(r.stats.late)}건, 사후확인에 문제가 있는 행은 ${NF.format(r.stats.checkLate)}건입니다.`,
      `지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이며, 행당 점수 평균은 ${d1(r.stats.avgRow)}점, 가장 낮은 행은 ${r.stats.worst ? `${r.stats.worst.i}번 “${r.stats.worst.title}” ${d1(r.stats.worst.score)}점` : "—"}입니다. 판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `직권조치 뒤 통지가 끝난 행은 ${NF.format(r.stats.notified)}건, 통지가 없는 행은 ${NF.format(r.stats.notifyOpen)}건이고, 보존기간이 비어 있는 행은 ${NF.format(r.stats.retentionMissing)}건입니다. 이 도구는 14일 신고(법 제11조·제16조), 사후확인 15일(시행령 제15조), 최고·공고 7일(시행령 제28조⑤), 통지 14일(법 제20조⑦), 이의 30일·결정 10일(법 제21조)을 기준으로 셉니다.`,
      `이 도구는 대장에 적힌 날짜와 표시만 셉니다. 직권조치의 적법성이나 처분의 정당성을 판정하지 않으며, 담당 공무원과 기관의 판단이 우선합니다. 이 페이지는 감사나 평가가 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedTxt: "텍스트를 저장했습니다.",
    savedJson: "JSON을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "2MB가 넘는 파일입니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}건`,
    stageNote: (full) => `${NF.format(full)} / ${NF.format(state ? state.stats.rows : 0)}건이 여덟 단계를 모두 채움`,
    dueNote: (n) => `${NF.format(n)}건 · 오늘 2026-12-10`,
    dueLegend: "신고→사유는 사유일에서 신고일까지의 날수, 조치→통지는 직권조치일에서 통지일까지의 날수입니다. 붉은 칸은 14일을 넘긴 신고, 7일에 못 미친 유예, 14일을 넘겼거나 없는 통지, 비어 있는 보존기간입니다.",
    dueEmpty: "대장을 읽지 못했습니다.",
    identNote: (n) => `${NF.format(n)}건`,
    identHint: (n) => (n ? `${NF.format(n)}건을 보여 줍니다. “기한”은 14일 초과·신고일 누락, “확인”은 사후확인 누락·지연, “최고”는 최고·유예 문제, “통지”는 통지 누락·지연, “기록”은 이의·보존 문제입니다.` : "—"),
    band: {
      ready: "신고·확인·최고·통지가 갖춰진 대장 — 남은 것은 월말 정리",
      partial: "정리는 했지만 사후확인·통지 기록이 얇은 대장",
      poor: "아직 정리 대장이 아닌 목록 — 신고일과 사후확인부터 세우세요",
      blocked: "14일 초과 신고나 최고 없는 직권조치가 있는 대장 — 그 행부터 보세요",
    },
    verdict: { intake: "접수", deadline: "기한", confirm: "확인", inspect: "조사", urge: "최고", action: "조치", notify: "통지", object: "기록", clear: "정상" },
    countCell: (n) => NF.format(n),
    gapCell: (d) => (d === null || d === undefined ? "—" : EN ? `${NF.format(d)} d` : `${NF.format(d)}일`),
    notifyCell: (row) => {
      if (row.cells.excDate === null) return "—";
      if (row.cells.notify === null) return EN ? "not yet" : "미통지";
      if (row.cells.notifyGap === null) return "—";
      return EN ? `${NF.format(row.cells.notifyGap)} d` : `${NF.format(row.cells.notifyGap)}일`;
    },
    keepCell: (row) => (row.cells.retention === null ? "—" : `${NF.format(row.cells.retention)}${EN ? " yr" : "년"}`),
    graceCell: (row) => (row.cells.grace === null ? "—" : EN ? `${NF.format(row.cells.grace)} d` : `${NF.format(row.cells.grace)}일`),
  },
  en: {
    ready: (s) => `${pc(s.stats.rows)} · ${NF.format(s.stats.moved)} move-in · ${NF.format(s.stats.corrected)} correction · ${NF.format(s.stats.late)} late · ${NF.format(s.stats.notifyOpen)} unnotified · reference ${s.ruleDate}`,
    empty: "Waiting for a register.",
    noDoc: "No register to judge.",
    badHeader: "No case number (or person/household head) column in the header. Put column names on the first line.",
    emptyTable: "The register has no rows to read.",
    scoreNote: (v) => `rules ${v} · 8 signals`,
    axesNote: (p) => `${p} / 8 signals full`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "No finding was raised. What remains is the month-end tidy-up and next month's fact-check plan.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      no_missing: { title: (d) => `${NF.format(d.n)} rows without a case number`, text: () => `Without a number the receipt, the notice and the fact-check record cannot be matched to this register.` },
      addr_missing: { title: (d) => `${NF.format(d.n)} rows without an address`, text: (d) => `“${d.sample || "—"}” — without an address the move and the village check cannot be tied to a place.` },
      reporter_missing: { title: (d) => `${NF.format(d.n)} rows without a reporter`, text: (d) => `“${d.sample || "—"}” — the household head reports; where someone stands in, only the persons the Act names (art. 11).` },
      capacity_unknown: { title: (d) => `${NF.format(d.n)} rows with an unreadable standing`, text: (d) => `“${d.sample || "—"}” — write head, self, proxy or manager.` },
      delegation_missing: { title: (d) => `${NF.format(d.n)} proxy reports without a letter`, text: (d) => `“${d.sample || "—"}” — a proxy must be a spouse or lineal relative empowered by the head (art. 11(1)3).` },
      receipt_missing: { title: (d) => `${NF.format(d.n)} rows without a receipt given`, text: () => `When a report is accepted, the person who filed it is given a receipt (Decree art. 16).` },
      report_missing: { title: (d) => `${NF.format(d.n)} rows without a report date`, text: (d) => `“${d.sample || "—"}” — without it neither the 14 days nor the village check can be counted.` },
      event_missing: { title: (d) => `${NF.format(d.n)} rows without an event date`, text: (d) => `“${d.sample || "—"}” — the day the move, correction or removal happened starts the 14 days (art. 11(1), 16(1)).` },
      report_before: { title: (d) => `${NF.format(d.n)} rows reported before the event`, text: (d) => `“${d.sample || "—"}” — reported ${d.value}. A report cannot precede the event.` },
      report_late: { title: (d) => `${NF.format(d.n)} rows reported after 14 days`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)} days after the event. A move is reported within 14 days (art. 16(1)).` },
      check_send_missing: { title: (d) => `${NF.format(d.n)} rows with no village check sent`, text: (d) => `“${d.sample || "—"}” — the check sheet goes to the village head within 15 days of the report (Decree art. 15(1)).` },
      check_send_late: { title: (d) => `${NF.format(d.n)} checks sent after 15 days`, text: (d) => `“${d.sample || "—"}” — sent after ${NF.format(d.days)} days.` },
      check_back_missing: { title: (d) => `${NF.format(d.n)} rows with no village reply`, text: (d) => `“${d.sample || "—"}” — the village head replies within 15 days of receiving it (Decree art. 15(2)).` },
      check_back_late: { title: (d) => `${NF.format(d.n)} replies after 15 days`, text: (d) => `“${d.sample || "—"}” — back after ${NF.format(d.days)} days.` },
      checker_missing: { title: (d) => `${NF.format(d.n)} rows without a checker`, text: () => `The village head checks with credentials shown and reports the result (Decree art. 15(2)).` },
      inspect_missing: { title: (d) => `${NF.format(d.n)} ex officio rows with no fact check`, text: (d) => `“${d.sample || "—"}” — a fact check or a check against the register or the village head comes before acting (art. 20(1), (5)).` },
      inspector_missing: { title: (d) => `${NF.format(d.n)} rows without an inspector`, text: () => `Naming the inspector makes the credential check and the scope of the check verifiable (art. 20(8)).` },
      badge_missing: { title: (d) => `${NF.format(d.n)} rows with no credentials shown`, text: (d) => `“${d.sample || "—"}” — an officer checking must carry and show credentials (art. 20(8)).` },
      urge_missing: { title: (d) => `${NF.format(d.n)} rows acted on with no urging`, text: (d) => `“${d.sample || "—"}” — where no report was made, the person is first urged with a set period; a public notice replaces it only when urging is impossible (art. 20(2)–(3)).` },
      urge_skipped: { title: (d) => `${NF.format(d.n)} rows that went straight to a public notice`, text: (d) => `“${d.sample || "—"}” — record why urging was impossible (art. 20(3)).` },
      urge_way_missing: { title: (d) => `${NF.format(d.n)} rows without an urging method`, text: () => `Urging uses Form 21 and a public notice Form 22 (Decree art. 28(1)–(2)).` },
      urge_way_weak: { title: (d) => `${NF.format(d.n)} rows whose urging is not on a form`, text: (d) => `“${d.sample || "—"}” — recorded as “${d.value}”. Note whether it went by form, text message or post.` },
      grace_missing: { title: (d) => `${NF.format(d.n)} rows without a grace period`, text: () => `Urging and public notice must allow at least 7 days (Decree art. 28(5)).` },
      grace_short: { title: (d) => `${NF.format(d.n)} rows with less than 7 days' grace`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)} days. At least 7 must pass before acting (Decree art. 28(5)).` },
      exc_missing: { title: (d) => `${NF.format(d.n)} rows without the action taken`, text: (d) => `“${d.sample || "—"}” — write whether it was a correction, removal or unknown-residence entry.` },
      exc_date_missing: { title: (d) => `${NF.format(d.n)} rows without an action date`, text: (d) => `“${d.sample || "—"}” — without it the 14-day notice cannot be counted.` },
      exc_without_basis: { title: (d) => `${NF.format(d.n)} actions without a basis`, text: (d) => `“${d.sample || "—"}” — record whether it rested on a fact check, the official register or the village head (art. 20(5)).` },
      notify_missing: { title: (d) => `${NF.format(d.n)} actions never notified`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)} days have passed. The person is told within 14 days (art. 20(7)).` },
      notify_late: { title: (d) => `${NF.format(d.n)} notices after 14 days`, text: (d) => `“${d.sample || "—"}” — notified after ${NF.format(d.days)} days.` },
      notify_before: { title: (d) => `${NF.format(d.n)} rows notified before the action`, text: () => `An action cannot be notified before it is taken. Check both dates.` },
      notify_way_missing: { title: (d) => `${NF.format(d.n)} rows without a notice method`, text: () => `Notice uses Form 23 and a public notice Form 24 (Decree art. 31).` },
      decision_missing: { title: (d) => `${NF.format(d.n)} objections undecided`, text: (d) => `“${d.sample || "—"}” — an objection is examined and decided within 10 days (art. 21(2)).` },
      decision_late: { title: (d) => `${NF.format(d.n)} decisions after 10 days`, text: (d) => `“${d.sample || "—"}” — decided after ${NF.format(d.days)} days.` },
      objection_late: { title: (d) => `${NF.format(d.n)} objections after 30 days`, text: (d) => `“${d.sample || "—"}” — filed ${NF.format(d.days)} days after the action, notice or publication (art. 21(1)).` },
      guide_missing: { title: (d) => `${NF.format(d.n)} rows without appeal guidance`, text: (d) => `“${d.sample || "—"}” — a dismissal or rejection must say that an administrative appeal or suit is available (art. 21(3)).` },
      retention_missing: { title: (d) => `${NF.format(d.n)} rows without a retention period`, text: () => `Move-in reports 10 years; fact checks, actions and objections 5 years (Decree art. 60).` },
      retention_zero: { title: (d) => `${NF.format(d.n)} rows with zero retention`, text: (d) => `“${d.sample || "—"}” — recorded as ${NF.format(d.value)} years. Action and objection records are the evidence.` },
    },
    fixLost: (v) => `−${d1(v)} pts`,
    fixEmpty: "No points were lost. What remains is the month-end tidy-up and next month's fact-check plan.",
    fixNote: (n) => `${pn(n)} to check`,
    next: {
      intake: "Give a receipt and check the reporter's standing and any proxy; only a spouse or lineal relative empowered by the head may stand in.",
      deadline: "Record the event date first and take a move-in report within 14 days. For a late report, note how it arrived.",
      confirm: "Send the check sheet to the village head within 15 days of the report, get the reply within 15 days and record the checker.",
      inspect: "Check the facts before acting, and record that the officer showed credentials.",
      urge: "Urge on Form 21 with at least 7 days' grace; a public notice replaces urging only when urging is impossible.",
      action: "Record the action date and its basis (fact check, register, village head) and, for unknown residence, the administrative address.",
      notify: "Notify on Form 23 within 14 days of the action; if notice cannot reach the person, publish Form 24.",
      object: "Take an objection within 30 days and decide within 10; add appeal guidance on a dismissal and fill the retention period.",
    },
    report: (r) => [
      `${pc(r.stats.rows)} were set against eight signals — intake, the 14-day report, the 15-day village check, the fact check, urging with 7 days' grace, the ex officio action, the 14-day notice and objections and retention (reference ${r.ruleDate}).`,
      `By type: ${NF.format(r.stats.moved)} move-in, ${NF.format(r.stats.corrected)} correction, ${NF.format(r.stats.removed)} removal and ${NF.format(r.stats.unknown)} unknown residence. ${NF.format(r.stats.late)} reports were late and ${NF.format(r.stats.checkLate)} rows have a village-check problem.`,
      `${NF.format(r.stats.findings)} findings (high ${NF.format(r.stats.highCount)}, medium ${NF.format(r.stats.medCount)}, low ${NF.format(r.stats.lowCount)}). The average row scores ${d1(r.stats.avgRow)}; the lowest is ${r.stats.worst ? `row ${r.stats.worst.i} “${r.stats.worst.title}” at ${d1(r.stats.worst.score)}` : "—"}. The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `${NF.format(r.stats.notified)} actions were notified and ${NF.format(r.stats.notifyOpen)} were not; ${NF.format(r.stats.retentionMissing)} rows leave retention blank. The tool counts the 14-day report (art. 11, 16), the 15-day village check (Decree art. 15), urging with 7 days' grace (Decree art. 28(5)), the 14-day notice (art. 20(7)) and objections within 30 days decided in 10 (art. 21).`,
      `The tool only counts the dates and marks written in the register. It does not judge whether an action was lawful or a decision justified; the officer and the institution decide. This page is not an audit or an evaluation.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Please select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedTxt: "Text saved.",
    savedJson: "JSON saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `${NF.format(n)} rows read.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} rows`,
    stageNote: (full) => `${NF.format(full)} / ${NF.format(state ? state.stats.rows : 0)} complete all eight stages`,
    dueNote: (n) => `${NF.format(n)} rows · today 2026-12-10`,
    dueLegend: "Event→report is the number of days from the event to the report; action→notice from the action to the notice. A red cell marks a report after 14 days, grace under 7 days, a notice missing or after 14 days, or a blank retention period.",
    dueEmpty: "No rows could be read.",
    identNote: (n) => `${NF.format(n)} rows`,
    identHint: (n) => (n ? `Showing ${NF.format(n)}. “Deadline” covers reports after 14 days or a missing date; “Check” a missing or late village check; “Urge” an urging problem; “Notice” a missing or late notice; “Records” an objection or retention problem.` : "—"),
    band: {
      ready: "A register with reporting, checks, urging and notice in place — what remains is the month-end tidy-up.",
      partial: "The entries exist, but the village check and notice records are thin.",
      poor: "Not yet a register — start with the event date and the village check.",
      blocked: "A report after 14 days or an action with no urging — look at that row first.",
    },
    verdict: { intake: "Intake", deadline: "Deadline", confirm: "Check", inspect: "Fact check", urge: "Urge", action: "Action", notify: "Notice", object: "Records", clear: "Clear" },
    countCell: (n) => NF.format(n),
    gapCell: (d) => (d === null || d === undefined ? "—" : `${NF.format(d)} d`),
    notifyCell: (row) => {
      if (row.cells.excDate === null) return "—";
      if (row.cells.notify === null) return "not yet";
      if (row.cells.notifyGap === null) return "—";
      return `${NF.format(row.cells.notifyGap)} d`;
    },
    keepCell: (row) => (row.cells.retention === null ? "—" : `${NF.format(row.cells.retention)} yr`),
    graceCell: (row) => (row.cells.grace === null ? "—" : `${NF.format(row.cells.grace)} d`),
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  state = null;
  $("#score").textContent = "—";
  $("#grade").textContent = "—";
  $("#score-note").textContent = "—";
  $("#axes-note").textContent = "—";
  $("#gate").textContent = "—";
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low"]) $(id).textContent = "0";
  $("#axis-bars").innerHTML = "";
  $("#findings").innerHTML = "";
  $("#row-chart").innerHTML = "";
  $("#due-table tbody").innerHTML = "";
  $("#stage-grid").innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#fix-cards").innerHTML = "";
  $("#fix-list").innerHTML = "";
  $("#report-body").innerHTML = "";
  for (const id of ["#k-rows", "#k-late", "#k-check", "#k-open", "#k-keep"]) $(id).textContent = "—";
  $("#map-note").textContent = "—";
  $("#due-note").textContent = "—";
  $("#stage-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#fix-note").textContent = "—";
  $("#input-status").textContent = t.empty;
}

function run() {
  const text = $("#doc-text").value;
  if (!text.trim()) { renderEmpty(); return; }
  const r = analyze(text);
  if (!r.ok) {
    renderEmpty();
    $("#input-status").textContent = r.error === "header" ? t.badHeader : r.error === "empty" ? t.emptyTable : t.noDoc;
    return;
  }
  state = r;
  render();
}

function render() {
  const r = state;
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max - 0.05).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderDue(r);
  renderStages(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max - 0.05 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rows) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title} — ${row.score}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-late").textContent = t.countCell(r.stats.late);
  $("#k-check").textContent = t.countCell(r.stats.checkLate);
  $("#k-open").textContent = t.countCell(r.stats.notifyOpen);
  $("#k-keep").textContent = t.countCell(r.stats.retentionMissing);
}

function renderDue(r) {
  const tb = $("#due-table tbody");
  tb.innerHTML = "";
  $("#due-note").textContent = r.rows.length ? t.dueNote(r.rows.length) : t.dueEmpty;
  $("#due-legend").textContent = t.dueLegend;
  for (const row of r.rows) {
    const tr = document.createElement("tr");
    const off = row.flags.deadline || row.flags.confirm || row.flags.urge || row.flags.notify || row.flags.object;
    if (off) tr.dataset.k = "over";
    const cells = [
      [clip(row.title, 26), ""],
      [kindLabel(row.kind), row.flags.intake ? "over" : ""],
      [t.gapCell(row.cells.reportGap), row.flags.deadline ? "over" : ""],
      [t.notifyCell(row), row.flags.notify ? "over" : ""],
      [t.graceCell(row), row.flags.urge ? "over" : ""],
      [t.keepCell(row), row.flags.object ? "over" : ""],
    ];
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls === "over") td.dataset.k = "over";
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function verdictOf(row) {
  for (const a of AXES) if (row.flags[a.key]) return a.key;
  return "clear";
}

function renderStages(r) {
  const box = $("#stage-grid");
  box.innerHTML = "";

  const head = document.createElement("div");
  head.className = "qhead";
  const h0 = document.createElement("span");
  h0.textContent = EN ? "Person" : "대상자";
  head.appendChild(h0);
  for (const st of STAGES) {
    const s = document.createElement("span");
    s.textContent = EN ? st.en : st.ko;
    head.appendChild(s);
  }
  const hVal = document.createElement("span");
  hVal.textContent = EN ? "Verdict" : "판정";
  head.appendChild(hVal);
  box.appendChild(head);

  let full = 0;
  for (const row of r.rows) {
    const filled = AXES.filter((a) => !row.flags[a.key]).length;
    if (filled === 8) full++;
    const verdict = verdictOf(row);
    const el = document.createElement("div");
    el.className = "qrow";
    el.dataset.k = filled === 8 ? "ok" : "short";
    el.title = `${row.title} — ${t.verdict[verdict] || verdict}`;
    const name = document.createElement("span");
    name.className = "qrow__name";
    name.textContent = clip(row.title, 18);
    el.appendChild(name);
    for (const stage of STAGES) {
      const cell = document.createElement("span");
      cell.className = "cell";
      const bad = row.flags[stage.key];
      cell.dataset.k = bad ? "late" : "stage";
      cell.dataset.on = bad ? "0" : "1";
      cell.style.margin = "0 auto";
      el.appendChild(cell);
    }
    const val = document.createElement("span");
    val.className = "qrow__val";
    val.textContent = t.verdict[verdict] || verdict;
    el.appendChild(val);
    box.appendChild(el);
  }
  $("#stage-note").textContent = t.stageNote(full);
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : row.flags[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 6;
    td.textContent = EN ? "No row matches this filter." : "조건에 맞는 행이 없습니다.";
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const verdict = verdictOf(row);
    const cells = [
      [clip(row.title, 26), ""],
      [kindLabel(row.kind), row.flags.intake ? "bad" : ""],
      [t.gapCell(row.cells.reportGap), row.flags.deadline ? "bad" : ""],
      [t.notifyCell(row), row.flags.notify ? "bad" : ""],
      [t.keepCell(row), row.flags.object ? "bad" : ""],
      [t.verdict[verdict] || verdict, verdict === "clear" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    const n = t.next[s.key];
    next.textContent = typeof n === "function" ? n(r) : n;
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#scorecard").scrollIntoView({ behavior: "smooth", block: "start" });
}

function findingsJson(r) {
  return JSON.stringify({
    tool: "domicile",
    version: r.version,
    ruleDate: r.ruleDate,
    score: r.score,
    grade: r.grade,
    band: r.band,
    axes: r.axes,
    stats: r.stats,
    findings: r.findings,
    rows: r.rows,
  }, null, 2);
}

function findingsMd(r) {
  const lines = [
    EN ? `# Resident register report — ${r.score.toFixed(1)} ${r.grade}` : `# 주민등록 대장 판정 — ${r.score.toFixed(1)} ${r.grade}`,
    "",
    ...t.report(r).map((l, i) => `${i + 1}. ${l}`),
    "",
    EN ? "## Findings" : "## 지적",
    "",
    ...r.findings.map((f) => {
      const { title, text } = findingText(f);
      return `- **${t.sev[f.severity]}** ${title} — ${text}`;
    }),
    "",
    EN ? "## Per row" : "## 행별",
    "",
    `| ${EN ? "No." : "행"} | ${EN ? "Person" : "대상자"} | ${EN ? "Type" : "유형"} | ${EN ? "Score" : "점수"} |`,
    "|---|---|---|---|",
    ...r.rows.map((row) => `| ${row.i} | ${row.title} | ${kindLabel(row.kind)} | ${d1(row.score)} |`),
  ];
  return lines.join("\n") + "\n";
}

function wire() {
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    renderEmpty();
  });
  $("#run-btn").addEventListener("click", run);
  $("#doc-text").addEventListener("input", () => {
    clearTimeout(wire._t);
    wire._t = setTimeout(run, 350);
  });
  $("#file-input").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { $("#input-status").textContent = t.fileBig; return; }
    try {
      $("#doc-text").value = await file.text();
      run();
      $("#input-status").textContent = t.fileOk(state ? state.stats.rows : 0);
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });
  for (const b of $$("#sample-bad, #sample-bad-2")) b.addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));
  for (const b of $$(".seg")) {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      for (const x of $$(".seg")) x.setAttribute("aria-pressed", x === b ? "true" : "false");
      if (state) renderFindings(state);
    });
  }
  for (const b of $$(".seg2")) {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      for (const x of $$(".seg2")) x.setAttribute("aria-pressed", x === b ? "true" : "false");
      if (state) renderIdentTable(state);
    });
  }
  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-txt").addEventListener("click", () => { if (state) { download("domicile-report.txt", reportText(), "text/plain;charset=utf-8"); $("#report-status").textContent = t.savedTxt; } });
  $("#export-json").addEventListener("click", () => { if (state) { download("domicile-report.json", findingsJson(state), "application/json;charset=utf-8"); $("#report-status").textContent = t.savedJson; } });
  $("#export-md").addEventListener("click", () => { if (state) { download("domicile-report.md", findingsMd(state), "text/markdown;charset=utf-8"); $("#report-status").textContent = t.savedMd; } });
  $("#export-csv").addEventListener("click", () => { if (state) { download("domicile-rows.csv", toCsv(state), "text/csv;charset=utf-8"); $("#report-status").textContent = t.savedCsv; } });
  $("#print-report").addEventListener("click", () => window.print());
  useSample("bad", false);
}

wire();
