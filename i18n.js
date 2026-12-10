/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = {
"정리 대장 넣기로 바로 가기": "Skip to the register",
"Domicile 홈": "Domicile home",
"주민등록 신고·직권조치 대장": "Resident registration and ex officio register",
"주요 섹션": "Main sections",
"정리 대장": "Register",
"판정": "Verdict",
"행별": "By row",
"할 일": "To do",
"보고서": "Report",
"기준": "Rules",
"신고는 열나흘 안에,": "Report within fourteen days,",
"통지는 조치한 날부터 열나흘 안에": "notice within fourteen days of the action",
"신고는 열나흘 안에, 통지는 조치한 날부터 열나흘 안에": "Report within fourteen days, notice within fourteen days of the action",
"주민등록은 신고하는 순간보다 그 뒤의 확인과 통지에서 무너집니다. 전입한 날부터 14일 안의 신고, 신고일부터 15일 안의 사후확인, 사실조사와 증표, 7일 이상 기다린 최고와 공고, 조치한 날부터 14일 안의 통지, 30일 안에 받아 10일 안에 결정하는 이의 — 어느 하나가 비면 정리는 사실이 아니라 추정이 됩니다. 이 도구는 기관의 정리 대장 한 장을 여덟 신호에 견주어, 기한을 넘긴 신고, 사후확인이 끊긴 행, 최고 없이 이뤄진 직권조치, 통지하지 않은 처분을 행 번호로 먼저 짚습니다. 대장은 저장되지도 전송되지도 않습니다.": "A resident register fails in the checks and notices after the entry rather than in the entry itself. A report within 14 days of the move, a village check within 15 days of the report, a fact check with credentials shown, urging and publication with at least 7 days' grace, a notice within 14 days of the action, an objection taken within 30 days and decided within 10 — leave one out and the register records an assumption rather than a fact. This tool sets one register against eight signals and points, row by row, to the report that ran past 14 days, the broken village check, the action taken with no urging and the decision never notified. The register is neither stored nor sent.",
"바로 판정하기": "Try the sample",
"내 정리 대장 넣기": "Check my own register",
"판정 기준": "How it judges",
"표본 행": "sample rows",
"판정 신호": "signals",
"대장 항목": "register fields",
"전송": "network",
"표본 정리 대장 판정 요약": "Sample register verdict summary",
"표본 · 가상 정리 대장 10건": "Sample · 10 fictional entries",
"10행 · 32열": "10 rows · 32 columns",
"지적 14건": "14 findings",
"행별 판정 분포 — 정상 1 · 기한 2 · 사후확인 3 · 최고·조치 2 · 통지 2": "Verdict mix by row — clear 1 · deadline 2 · village check 3 · urging or action 2 · notice 2",
"정상 1": "Clear 1",
"기한 2": "Deadline 2",
"사후확인 3": "Village check 3",
"최고·조치 2": "Urging or action 2",
"통지 2": "Notice 2",
"대상자": "Person",
"어긋난 자리": "Where it slips",
"김민수": "Kim Minsu",
"이정희": "Lee Jeonghui",
"최영자": "Choi Yeongja",
"사유일부터 19일 만에 신고": "Reported 19 days after the move",
"유예 3일 뒤 직권 정정": "Corrected after only 3 days' grace",
"조치 61일 뒤에도 통지 없음": "No notice 61 days after the action",
"14일 초과 3건": "3 reports after 14 days",
"통지 미완 2건": "2 unnotified",
"최고 없음 1건": "1 action without urging",
"01 — 정리 대장": "01 — Register",
"정리 한 건에 한 줄이면 됩니다": "One line per entry is enough",
"머리글 한 줄과 정리 건당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 신고사유일은 전입·정정·말소 사유가 생긴 날, 신고일은 접수한 날입니다. 사후확인 송부일·결과일은 이장에게 보낸 날과 결과가 돌아온 날, 유예기간은 최고일부터 직권조치일까지 기다린 날수입니다. 직권조치가 없는 순수 신고 행은 조사·최고·통지 칸을 비워 두면 그 신호에서 빠집니다. 판정 기준일은 2026-12-10입니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per entry. Commas and tabs are both read, and a table pasted from a spreadsheet works. The event date is the day the move, correction or removal happened; the report date is the day it was accepted. The village sent and reply dates are when the check sheet went to the village head and when the answer came back; grace days are the days allowed between urging and the action. A plain report with no ex officio action leaves the check, urging and notice columns blank and drops out of those signals. The reference date is 2026-12-10. The register is read only inside the browser.",
"대장 파일 고르기": "Choose a register file",
"표본 — 어긋난 대장": "Sample — a register that slips",
"표본 — 바로 선 대장": "Sample — a register in order",
"판정하기": "Judge",
"비우기": "Clear",
"머리글 예 — 접수번호, 세대주, 대상자, 주소, 담당, 신고유형, 신고사유일, 신고일, 신고인, 신고인자격, 위임, 접수증, 사후확인송부일, 사후확인결과일, 확인자, 증표, 사실조사일, 조사자, 조사근거, 최고일, 최고방법, 유예기간, 공고일, 직권조치일, 조치내용, 통지일, 통지방법, 이의신청일, 이의결정일, 불복안내, 보존기간, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — case no, household head, person, address, staff, report type, event date, report date, reporter, standing, delegation, receipt, village sent, village reply, checker, ID shown, fact check, inspector, basis, urge date, urge method, grace days, public notice, action date, action, notice date, notice method, objection, decision, appeal guide, retention, note. Slightly different column names are recognised, and missing columns are skipped.",
"02 — 판정": "02 — Verdict",
"이 대장은 정리한 사실을 증명하는가": "Does this register prove what was done",
"여덟 신호는 각각 다른 자리를 봅니다. 접수·신고인은 번호·주소·신고인 자격·위임·접수증이 있는가, 14일 신고는 사유일부터 14일 안에 접수했는가, 사후확인은 15일 안에 보내고 15일 안에 받았는가, 사실조사는 조사일·조사자·증표가 있는가, 최고·공고는 7일 이상 유예했는가, 직권조치는 조치일과 근거가 있는가, 통지는 14일 안에 했는가, 이의·보존은 30일 접수·10일 결정·불복 안내와 보존기간이 있는가입니다. 각 신호는 그 신호에 걸린 행의 비율만큼 점수를 잃습니다.": "Each of the eight signals looks somewhere else. Intake: number, address, the reporter's standing, any proxy and a receipt. The 14-day report: accepted within 14 days of the event. The village check: sent and answered within 15 days each. The fact check: date, inspector and credentials. Urging: at least 7 days' grace. The action: a date and a basis. The notice: within 14 days. Objections and retention: taken within 30 days, decided within 10, with appeal guidance and a retention period. Each signal loses points in proportion to the rows it catches.",
"대장 점수": "Register score",
"높음": "High",
"보통": "Medium",
"낮음": "Low",
"여덟 신호": "Eight signals",
"발견한 것": "What it found",
"전체": "All",
"심각도 필터": "Severity filter",
"03 — 행별": "03 — By row",
"어느 건부터 확인할까": "Which entry to look at first",
"막대 하나가 정리 한 건이고, 길이는 그 행에 접수·신고·확인·조사·최고·조치·통지·기록이 얼마나 붙었는지입니다. 그 아래 표가 이 도구의 중심입니다 — 사유일에서 신고일까지 며칠이었는지, 조치한 날부터 며칠 만에 통지했는지, 최고 뒤 얼마나 기다렸는지, 보존기간이 얼마인지 나란히 놓고 확인이 필요한 칸을 붉게 표시합니다. 마지막 단계 판은 행마다 여덟 단계를 놓고 대장에 기록이 있는 단계를 채웁니다.": "One bar is one entry, and its length is how much of intake, report, check, fact check, urging, action, notice and records the row carries. The table below is the centre of the tool: days from the event to the report, days from the action to the notice, how long was allowed after urging and what retention period applies, side by side, with the cells to check in red. The last panel lays out eight stages per row and fills the stages the register records.",
"행별 완성도": "Completeness by row",
"90점 이상": "90 and above",
"75–90점": "75–90",
"75점 미만": "below 75",
"행": "Rows",
"14일 초과": "After 14 days",
"사후확인 문제": "Check problem",
"통지 미완": "Unnotified",
"보존기간 없음": "No retention",
"행별 신고·통지·최고·보존": "Report, notice, urging and retention by row",
"유형": "Type",
"사유→신고": "Event→report",
"조치→통지": "Action→notice",
"최고 유예": "Grace",
"보존": "Retention",
"단계 판 — 접수에서 기록까지": "Stage board — intake to records",
"기록 있음": "Recorded",
"기록 없음": "Missing",
"어긋남·기한 지남": "Off or overdue",
"대상자·신고·통지·판정": "Person, report, notice and verdict",
"문제 유형 필터": "Problem filter",
"접수": "Intake",
"확인": "Check",
"기록": "Records",
"04 — 할 일": "04 — To do",
"이번 주에 볼 세 가지": "Three things this week",
"점수를 가장 많이 잃은 신호부터 정합니다. 신고가 14일을 넘겼다면 사유일을 먼저 적고 접수 경위를 남기세요. 사후확인이 끊겼다면 신고일부터 15일 안에 이장에게 보내고 15일 안에 결과를 받습니다. 최고 없이 직권조치했다면 조치를 되돌리는 것이 아니라, 다음 건부터 별지 제21호서식으로 7일 이상 유예합니다. 통지하지 않았다면 조치일을 확인해 14일 안에 별지 제23호서식으로 보내고, 알릴 수 없으면 별지 제24호서식으로 공고합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most points. If a report ran past 14 days, record the event date first and note how the report arrived. If the village check broke, send the sheet within 15 days of the report and get the reply within 15. If an action was taken with no urging, do not undo it — from the next case, urge on Form 21 with at least 7 days' grace. If a decision was never notified, check the action date and send Form 23 within 14 days; where notice cannot reach the person, publish Form 24. After fixing, run the same register again and note how the score and finding count moved.",
"확인 목록": "Checklist",
"05 — 보고서": "05 — Report",
"숫자에 조건을 붙여": "Numbers with their conditions",
"몇 건 가운데 몇 건인지, 어떤 기한과 기준일로 셈했는지를 함께 적습니다. 이 보고서는 직권조치가 적법했는지를 새로 판단하지 않고, 월말 정리 전에 다시 볼 자리를 정리할 뿐입니다.": "It records how many out of how many, and which deadlines and reference date were used. The report does not judge whether an action was lawful; it lists what to look at again before the month-end close.",
"문장 복사": "Copy the text",
"Markdown 저장": "Save Markdown",
"TXT 저장": "Save TXT",
"JSON 저장": "Save JSON",
"CSV 저장": "Save CSV",
"인쇄 · PDF": "Print · PDF",
"06 — 기준": "06 — Rules",
"무엇을 세고, 무엇은 세지 않는가": "What it counts, and what it leaves alone",
"신고는 사유가 생긴 날부터 14일": "A report is due within 14 days of the event",
"「주민등록법」 제11조제1항은 세대주가 신고사유가 발생한 날부터 14일 이내에 신고하도록 하고, 제16조제1항은 전입한 날부터 14일 이내에 신거주지에 전입신고하도록 합니다. 같은 기간이 숙소 관리자(제12조제1항)와 정정신고(제13조제1항)에도 적용됩니다. 이 도구는 신고일이 사유일보다 앞서거나 14일을 넘긴 행을 짚고, 사후확인은 신고일부터 15일 안에 이장에게 보내고(시행령 제15조제1항) 이장이 받은 날부터 15일 안에 결과를 알리는 것(같은 조 제2항)을 함께 봅니다. 임대차 확정일자나 계약서로 확인해 사후확인을 생략한 행은 비고에 그 사실이 적혀 있으면 예외로 봅니다.": "Article 11(1) of the Resident Registration Act requires the household head to report within 14 days of the event, and article 16(1) requires a move-in report within 14 days of moving. The same period applies to the manager of shared housing (art. 12(1)) and to a correction (art. 13(1)). The tool flags reports dated before the event or more than 14 days after it, and reads the village check as the sheet sent within 15 days of the report (Decree art. 15(1)) and the reply within 15 days of receipt (art. 15(2)). A row whose note records that the check was waived by a confirmed lease date or a contract is treated as an exception.",
"최고는 7일 이상 기다린 뒤, 조치에는 근거가": "Seven days' grace before acting, and a basis for the action",
"신고가 없으면 시장·군수·구청장은 기간을 정해 최고하고(법 제20조제2항), 최고할 수 없으면 공고해야 합니다(제3항). 시행령 제28조제5항은 최고와 공고에 7일 이상의 유예기간을 두도록 합니다. 직권조치는 사실조사, 공부상 근거, 통장·이장의 확인 가운데 무엇에 따랐는지가 남아야 하며(제20조제5항), 조사하는 공무원은 증표를 내보여야 합니다(제8항). 이 도구는 최고도 공고도 없이 조치한 행, 유예가 7일에 못 미친 행, 조치 근거가 비어 있는 행을 짚습니다.": "Where no report was made, the mayor, county head or district head sets a period and urges the person (art. 20(2)); where urging is impossible, a public notice is given instead (art. 20(3)). Article 28(5) of the Enforcement Decree requires at least seven days' grace in both. An ex officio action must record whether it rested on a fact check, the official register or the village head (art. 20(5)), and the officer checking must show credentials (art. 20(8)). The tool flags rows acted on with neither urging nor notice, rows with under seven days' grace, and rows with no basis.",
"통지는 14일, 이의는 30일·10일": "Notice in 14 days, objection in 30 and decided in 10",
"직권조치를 하면 14일 이내에 그 사실을 알리고, 알릴 수 없으면 공고합니다(법 제20조제7항). 통지는 별지 제23호서식, 공고는 별지 제24호서식입니다(시행령 제31조). 처분에 이의가 있으면 처분일·통지일·공고일부터 30일 안에 신청할 수 있고(제21조제1항), 기관은 받은 날부터 10일 안에 심사·결정해야 하며(제2항), 각하·기각이면 행정심판·행정소송을 제기할 수 있다는 취지를 함께 알려야 합니다(제3항). 보존기간은 전입신고서 10년, 사실조사·직권조치·이의신청 5년입니다(시행령 제60조).": "An ex officio action is notified within 14 days, and published where notice cannot reach the person (art. 20(7)). Notice uses Form 23 and publication Form 24 (Decree art. 31). An objection may be filed within 30 days of the action, notice or publication (art. 21(1)); the agency examines and decides within 10 days (art. 21(2)); and a dismissal or rejection must say that an administrative appeal or suit is available (art. 21(3)). Retention is 10 years for move-in reports and 5 years for fact checks, actions and objections (Decree art. 60).",
"낮은 점수는 “이 대장으로는 신고받은 사실과 조치·통지한 사실이 확인되지 않는다”는 뜻입니다. 직권조치가 적법했는지, 처분이 정당한지를 새로 판정하는 것이 아니며, 담당 공무원과 기관의 판단이 우선합니다. 접수증·통지서·사실조사 조서 원본이 대장보다 앞섭니다. 이 페이지는 감사나 평가가 아닙니다.": "A low score means the register does not establish what was reported and what was done and notified. It does not judge whether an action was lawful or a decision justified; the officer and the institution decide. The receipts, notices and fact-check records come before the register. This page is not an audit or an evaluation.",
"주민등록 정리 대장의 접수·14일 신고·사후확인·사실조사·최고·직권조치·통지·보존을 여덟 신호와 견주어, 확인이 필요한 행과 지난 기한을 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that sets a resident register against eight signals — intake, the 14-day report, the village check, the fact check, urging, the ex officio action, notice and records — and points row by row to what needs checking and which deadline has passed. It neither stores the register nor sends it anywhere.",
"바닥글 링크": "Footer links",
"GitHub 저장소": "GitHub repository",
"사용 안내": "How to use",
"MIT 라이선스": "MIT licence",
"만든 사람": "Made by",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Changgi · MIT Licence · no personal data processed",
"버전": "Version",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
  "지적 19건": "19 findings",
  "기한 3": "Deadline 3",
  "조사 3": "Fact check 3",
  "사후확인 2": "Village check 2",
  "접수 1": "Intake 1",
  "기록 1": "Records 1",
  "박철수": "Park Cheolsu",
  "통지 미완 3건": "3 unnotified",
  "최고 없음 2건": "2 actions without urging",
  "행별 판정 분포 — 기한 3 · 조사 3 · 사후확인 2 · 접수 1 · 기록 1": "Verdict mix by row — deadline 3 · fact check 3 · village check 2 · intake 1 · records 1",
  "기한": "Deadline",
  "최고": "Urging",
  "통지": "Notice",
  "조사": "Fact check",
  "정상": "Clear",
  "최고·조사 없이 직권 말소": "Removed with no urging or fact check"
  };
  var RULES = [];
  var TITLE_EN = "Domicile — report within fourteen days, notice within fourteen days of the action";
  var META_EN = {"og:locale": "en_US", "og:title": "Report within fourteen days, notice within fourteen days of the action", "og:description": "A 14-day report, a 15-day village check, seven days' grace before acting, a 14-day notice and a 30-day objection. A resident register judged by eight signals.", "twitter:title": "Domicile — report within fourteen days, notice within fourteen days of the action", "twitter:description": "Report deadline, village check, urging, ex officio action, notice, objection and retention, checked from one resident register.", "og:image:alt": "Domicile screen — eight signals on a resident registration register"};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
