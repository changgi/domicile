import test from "node:test";
import assert from "node:assert/strict";
import {
  analyze, classifyRow, stageOf, rowVerdict, parseTable, parseCsvLine, parseDate, fmtDate,
  daysBetween, typeOf, capacityOf, toCsv, gradeOf, bandOf, AXES, LIMITS, VERSION,
} from "../assets/domicile.js";
import { SAMPLE_BAD_KO, SAMPLE_CLEAN_KO, SAMPLE_BAD_EN, SAMPLE_CLEAN_EN, SAMPLE_META, sample } from "../data/samples.js";

const row = (o = {}) => ({
  i: 1,
  noRaw: "2026-1", headRaw: "김세대", personRaw: "김민수", addrRaw: "성남시 판교로 12", staffRaw: "이주무",
  typeRaw: "전입", eventRaw: "2026-11-01", reportRaw: "2026-11-05", reporterRaw: "김민수", capacityRaw: "본인",
  delegationRaw: "아니오", receiptRaw: "예", checkSendRaw: "2026-11-10", checkBackRaw: "2026-11-18", checkerRaw: "박이장",
  badgeRaw: "예", inspectRaw: "", inspectorRaw: "", basisRaw: "", urgeRaw: "", urgeWayRaw: "", graceRaw: "",
  noticeRaw: "", excDateRaw: "", excWhatRaw: "", notifyRaw: "", notifyWayRaw: "", objectionRaw: "", decisionRaw: "",
  guideRaw: "", retentionRaw: "10", noteRaw: "",
  ...o,
});

const actionRow = (o = {}) => row({
  typeRaw: "정정", eventRaw: "2026-11-05", reportRaw: "2026-11-08", inspectRaw: "2026-11-10",
  inspectorRaw: "홍길동", basisRaw: "공부", urgeRaw: "2026-11-12", urgeWayRaw: "별지 제21호서식",
  graceRaw: "7", excDateRaw: "2026-11-20", excWhatRaw: "정정", notifyRaw: "2026-11-25",
  notifyWayRaw: "별지 제23호서식", retentionRaw: "5", ...o,
});

test("버전과 여덟 축의 합", () => {
  assert.equal(VERSION, "1.0.0");
  assert.equal(AXES.reduce((s, a) => s + a.max, 0), 100);
  assert.equal(AXES.length, 8);
  assert.equal(LIMITS.reportDays, 14);
  assert.equal(LIMITS.grace, 7);
});

test("날짜와 숫자", () => {
  assert.equal(parseDate("2026-09-10"), Date.UTC(2026, 8, 10));
  assert.equal(parseDate("2026.9.10"), Date.UTC(2026, 8, 10));
  assert.equal(parseDate("2026년 9월 10일"), Date.UTC(2026, 8, 10));
  assert.equal(parseDate("20260910"), Date.UTC(2026, 8, 10));
  assert.equal(parseDate(""), null);
  assert.equal(parseDate("없음"), null);
  assert.equal(fmtDate(Date.UTC(2026, 8, 10)), "2026-09-10");
  assert.equal(daysBetween(Date.UTC(2026, 8, 10), Date.UTC(2026, 8, 17)), 7);
  assert.equal(daysBetween(Date.UTC(2026, 8, 17), Date.UTC(2026, 8, 10)), -7);
});

test("표 읽기", () => {
  const tab = parseTable("접수번호\t대상자\n2026-1\t김\n");
  assert.equal(tab.ok, true);
  assert.equal(tab.rows.length, 1);
  assert.equal(tab.rows[0].personRaw, "김");
  assert.deepEqual(parseCsvLine('a,"b,c",d', ","), ["a", "b,c", "d"]);
  assert.equal(parseTable("가,나\n1,2").ok, false);
  assert.equal(parseTable("접수번호,대상자\n").ok, false);
  const en = parseTable("Case no,Person,Event date,Report date,Retention\nC-1,A,2026-09-01,2026-09-05,10");
  assert.equal(en.map.no, 0);
  assert.equal(en.map.event, 2);
  assert.equal(en.map.retention, 4);
});

test("유형과 자격", () => {
  assert.equal(typeOf("전입신고"), "전입");
  assert.equal(typeOf("거주불명 등록"), "거주불명");
  assert.equal(typeOf("정정"), "정정");
  assert.equal(typeOf("Move-in"), "전입");
  assert.equal(typeOf("알 수 없음"), null);
  assert.equal(capacityOf("세대주"), "세대주");
  assert.equal(capacityOf("본인"), "본인");
  assert.equal(capacityOf("위임"), "위임");
  assert.equal(capacityOf("Proxy"), "위임");
});

test("14일 신고 경계", () => {
  const ok = classifyRow(row({ eventRaw: "2026-11-01", reportRaw: "2026-11-15" }));
  assert.equal(ok.reportGap, 14);
  assert.equal(ok.late, false);
  const late = classifyRow(row({ eventRaw: "2026-11-01", reportRaw: "2026-11-16" }));
  assert.equal(late.late, true);
  const before = classifyRow(row({ eventRaw: "2026-12-01", reportRaw: "2026-11-30" }));
  assert.equal(before.before, true);
});

test("사후확인 15일 경계", () => {
  const ok = classifyRow(row({ reportRaw: "2026-11-05", checkSendRaw: "2026-11-20", checkBackRaw: "2026-12-05" }));
  assert.equal(ok.sendGap, 15);
  assert.equal(ok.sendLate, false);
  assert.equal(ok.backGap, 15);
  assert.equal(ok.backLate, false);
  const late = classifyRow(row({ reportRaw: "2026-11-05", checkSendRaw: "2026-11-21" }));
  assert.equal(late.sendLate, true);
  const waived = classifyRow(row({ checkSendRaw: "", checkBackRaw: "", noteRaw: "임대차 확정일자로 사후확인 생략" }));
  assert.equal(waived.skipCheck, true);
});

test("최고·공고 유예 7일", () => {
  assert.equal(classifyRow(actionRow({ graceRaw: "7" })).graceShort, false);
  assert.equal(classifyRow(actionRow({ graceRaw: "6" })).graceShort, true);
  assert.equal(classifyRow(actionRow({ graceRaw: "" })).graceMissing, true);
});

test("직권조치와 통지 14일", () => {
  const ok = classifyRow(actionRow({ excDateRaw: "2026-11-20", notifyRaw: "2026-12-04" }));
  assert.equal(ok.notifyGap, 14);
  assert.equal(ok.notifyLate, false);
  const late = classifyRow(actionRow({ excDateRaw: "2026-11-20", notifyRaw: "2026-12-05" }));
  assert.equal(late.notifyLate, true);
  const open = classifyRow(actionRow({ excDateRaw: "2026-11-20", notifyRaw: "" }));
  assert.equal(open.notifyMissing, true);
  const before = classifyRow(actionRow({ excDateRaw: "2026-11-20", notifyRaw: "2026-11-19" }));
  assert.equal(before.notifyBefore, true);
});

test("이의 30일·결정 10일", () => {
  const ok = classifyRow(actionRow({ objectionRaw: "2026-11-30", decisionRaw: "2026-12-10", guideRaw: "예" }));
  assert.equal(ok.decideGap, 10);
  assert.equal(ok.decisionLate, false);
  assert.equal(ok.objectionLate, false);
  const late = classifyRow(actionRow({ objectionRaw: "2026-11-30", decisionRaw: "2026-12-11", guideRaw: "예" }));
  assert.equal(late.decisionLate, true);
  const missing = classifyRow(actionRow({ objectionRaw: "2026-11-30", decisionRaw: "" }));
  assert.equal(missing.decisionMissing, true);
  const tooLate = classifyRow(actionRow({ objectionRaw: "2027-01-05", decisionRaw: "2027-01-08", guideRaw: "예" }));
  assert.equal(tooLate.objectionLate, true);
});

test("단계와 판정", () => {
  assert.deepEqual(Object.values(stageOf(row())).every(Boolean), true);
  assert.equal(rowVerdict(row()), "clear");
  assert.equal(rowVerdict(row({ eventRaw: "2026-11-01", reportRaw: "2026-11-20" })), "deadline");
  const a = actionRow({ graceRaw: "3" });
  assert.equal(stageOf(a).urge, false);
  assert.equal(rowVerdict(a), "urge");
});

test("등급과 막힘", () => {
  assert.equal(gradeOf(100), "A+");
  assert.equal(gradeOf(95), "A+");
  assert.equal(gradeOf(85), "A");
  assert.equal(gradeOf(75), "B");
  assert.equal(gradeOf(62), "C");
  assert.equal(gradeOf(40), "D");
  assert.equal(bandOf(88, true), "blocked");
  assert.equal(bandOf(90), "ready");
  assert.equal(bandOf(72), "partial");
  assert.equal(bandOf(50), "poor");
});

test("어긋난 표본", () => {
  const r = analyze(SAMPLE_BAD_KO);
  assert.equal(r.ok, true);
  assert.equal(r.score, 74.4);
  assert.equal(r.grade, "C");
  assert.equal(r.band, "blocked");
  assert.equal(r.findings.length, 19);
  assert.equal(r.stats.rows, 10);
  assert.equal(r.stats.highCount, 8);
  assert.equal(r.stats.medCount, 8);
  assert.equal(r.stats.lowCount, 3);
  assert.deepEqual(r.stats.axisRows, { intake: 1, deadline: 3, confirm: 3, inspect: 3, urge: 3, action: 1, notify: 4, object: 2 });
  assert.equal(r.stats.late, 3);
  assert.equal(r.stats.notifyOpen, 3);
});

test("바로 선 표본", () => {
  const r = analyze(SAMPLE_CLEAN_KO);
  assert.equal(r.score, 100);
  assert.equal(r.grade, "A+");
  assert.equal(r.band, "ready");
  assert.equal(r.findings.length, 0);
  assert.equal(r.stats.worstRows, 0);
});

test("영문 표본이 같은 수치", () => {
  const ko = analyze(SAMPLE_BAD_KO);
  const en = analyze(SAMPLE_BAD_EN);
  assert.equal(en.score, ko.score);
  assert.equal(en.findings.length, ko.findings.length);
  assert.equal(analyze(SAMPLE_CLEAN_EN).score, 100);
  assert.equal(sample("clean", "en"), SAMPLE_CLEAN_EN);
  assert.equal(sample("bad", "ko"), SAMPLE_BAD_KO);
});

test("표본 머리글", () => {
  assert.deepEqual(SAMPLE_META, { items: 10, fields: 32 });
  assert.equal(SAMPLE_BAD_KO.split("\n")[0].split(",").length, 32);
  assert.equal(SAMPLE_BAD_KO.trim().split("\n").length, 11);
});

test("핵심 지적", () => {
  const codes = analyze(SAMPLE_BAD_KO).findings.map((f) => f.code);
  for (const c of ["report_late", "urge_missing", "notify_missing", "grace_short", "check_back_missing", "decision_missing"]) {
    assert.ok(codes.includes(c), c);
  }
});

test("잘못된 입력", () => {
  assert.equal(analyze("가,나\n1,2").ok, false);
  assert.equal(analyze("").ok, false);
});

test("CSV 내보내기", () => {
  const r = analyze(SAMPLE_BAD_KO);
  const csv = toCsv(r);
  assert.ok(csv.split("\n")[0].includes("접수번호"));
  assert.equal(csv.trim().split("\n").length, 11);
});
