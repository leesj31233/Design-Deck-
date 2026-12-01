import type { Question } from "../../core/types";

/** One practice question for a preposition pattern: id "pt-<pattern>-<n>", sentence mode. */
const drill = (pattern: string, n: number, q: Omit<Question, "id" | "mode" | "pattern">): Question => ({ id: `pt-${pattern}-${n}`, mode: "sentence", pattern, ...q });

/** Practice for the "prep" sentence patterns (engflow/content/patterns/data/prep.ts); each question's `pattern` names its pattern. */
export const PATTERN_PREP_DRILLS: Question[] = [
  /* ───────── of ───────── */
  drill("prep-of", 1, {
    category: "collab", topic: "Ordering Coffee", topicKo: "커피 주문", level: "A2", difficulty: 2, skills: ["degree"],
    contextKo: "출장지 호텔 카페에서 주문합니다.",
    promptKo: "커피 한 잔 주시겠어요?",
    segments: ["주시겠어요", "커피 한 잔"],
    reference: "Can I get a cup of coffee, please?",
    accepted: ["Could I get a cup of coffee, please?", "Can I have a cup of coffee, please?", "Can I get a cup of coffee?"],
    meaning: [
      { id: "get", en: "can I get", ko: "주시겠어요", any: ["get|have|=like"], critical: true },
      { id: "cup-of", en: "a cup of coffee", ko: "커피 한 잔", any: ["cup of coffee"], critical: true },
    ],
    pitfalls: [
      { id: "coffee-cup", pattern: "coffee cup", category: "meaning-shift", severity: "major", fix: "cup of coffee", messageKo: "a coffee cup은 '커피 컵(빈 잔)'입니다. 커피 한 잔은 a cup of coffee입니다.", skill: "degree" },
    ],
    hints: { pattern: "a cup of + 음료", skeleton: "Can I get a ____ ____ coffee, please?", partial: "Can I get a cup …" },
    explanationKo: "양을 말할 때는 '단위 + of + 물건' 순서입니다: a cup of coffee, a bottle of water. 순서를 바꾸면 '커피 컵'이라는 다른 물건이 됩니다.",
    probes: [
      { answer: "Could I have a cup of coffee, please?", expect: "pass" },
      { answer: "Can I get a coffee cup, please?", expect: "fail" },
    ],
  }),
  drill("prep-of", 2, {
    category: "operation", topic: "Pump Down", topicKo: "펌프 고장", level: "B1", difficulty: 3, skills: ["agreement"],
    contextKo: "아침 운전 회의에서 설비 상태를 보고합니다.",
    promptKo: "펌프 중 하나가 작동을 안 해요.",
    segments: ["펌프 중 하나가", "작동하지 않아요"],
    reference: "One of the pumps is not working.",
    accepted: ["One of the pumps isn't working.", "One of the pumps is not running.", "One of our pumps is not working."],
    meaning: [
      { id: "one-of", en: "one of the pumps", ko: "펌프 중 하나", any: ["one of ... pump"], critical: true },
      { id: "not-working", en: "is not working", ko: "작동하지 않는다", any: ["not work|run|=working|=running", "broken|down|stop"], critical: true },
    ],
    pitfalls: [
      { id: "one-of-single", pattern: "one of the|our =pump", category: "countability", severity: "major", fix: "one of the pumps", messageKo: "one of 뒤에는 복수 명사가 옵니다: one of the pumps.", skill: "countability" },
      { id: "pumps-are", pattern: "=pumps =are", category: "agreement", severity: "major", fix: "pumps is", messageKo: "주어는 one(하나)이라서 동사는 is입니다: One of the pumps is …", skill: "agreement" },
    ],
    hints: { pattern: "One of the + 복수 명사 + is …", skeleton: "One of the ____ is not working.", partial: "One of the pumps …" },
    explanationKo: "'여럿 중 하나'는 one of the + 복수 명사입니다. 주어는 one이라서 동사는 단수(is)입니다.",
    probes: [
      { answer: "One of the pumps has stopped working.", expect: "pass" },
      { answer: "One of the pump is not working.", expect: "fail" },
    ],
  }),
  drill("prep-of", 3, {
    category: "business", topic: "Report Deadline", topicKo: "보고서 마감", level: "B1", difficulty: 4, skills: ["degree"],
    contextKo: "고객이 최종 보고서는 언제 나오냐고 묻습니다.",
    promptKo: "월말까지 보고서를 끝낼게요.",
    segments: ["보고서를 끝낼게요", "월말까지"],
    reference: "We'll finish the report by the end of the month.",
    accepted: ["We will finish the report by the end of the month.", "We'll complete the report by the end of the month.", "We'll finish the report before the end of the month."],
    meaning: [
      { id: "finish", en: "finish", ko: "끝내다", any: ["finish|complete"], critical: true },
      { id: "report", en: "the report", ko: "보고서", any: ["report"] },
      { id: "end-of", en: "the end of the month", ko: "월말", any: ["end of the? month"], critical: true },
    ],
    pitfalls: [
      { id: "in-the-end", pattern: "in the end of", category: "preposition", severity: "major", fix: "by the end of", messageKo: "in the end는 '결국'이라는 뜻입니다. 마감은 by the end of the month입니다.", skill: "verb-prep" },
    ],
    hints: { pattern: "by the end of + 기간", skeleton: "We'll finish the report by the ____ ____ the month.", partial: "We'll finish the report by …" },
    explanationKo: "'월말'은 the end of the month(그 달의 끝)입니다. 마감이라서 by를 붙이고, in the end는 '결국'이라는 다른 뜻입니다.",
    probes: [
      { answer: "We should finish the report by the end of this month.", expect: "pass" },
      { answer: "We'll finish the report in the end of the month.", expect: "fail" },
    ],
  }),
  drill("prep-of", 4, {
    category: "business", topic: "Contract Copy", topicKo: "계약서 사본", level: "B1", difficulty: 4, skills: ["degree", "polite-request"],
    contextKo: "구매팀 담당자에게 메신저로 부탁합니다.",
    promptKo: "계약서 사본 한 부 보내 주실래요?",
    segments: ["보내 주실래요", "계약서 사본 한 부를"],
    reference: "Can you send me a copy of the contract?",
    accepted: ["Could you send me a copy of the contract?", "Can you send a copy of the contract to me?", "Could you please send me a copy of the contract?"],
    meaning: [
      { id: "send", en: "send me", ko: "보내 주다", any: ["send|email|share|forward"], critical: true },
      { id: "copy-of", en: "a copy of the contract", ko: "계약서 사본", any: ["copy of ... contract"], critical: true },
    ],
    pitfalls: [
      { id: "order", pattern: "contract of copy", category: "word-order", severity: "major", fix: "copy of the contract", messageKo: "'계약서의 사본'은 a copy of the contract입니다. A of B에서 B가 '~의' 쪽입니다.", skill: "word-order" },
    ],
    hints: { pattern: "a copy of + 문서", skeleton: "Can you send me a ____ ____ the contract?", partial: "Can you send me a copy …" },
    explanationKo: "한국어 'B의 A'는 영어로 'A of B'입니다: a copy of the contract(계약서의 사본).",
    probes: [
      { answer: "Can you email me a copy of the contract?", expect: "pass" },
      { answer: "Can you send me the contract of copy?", expect: "fail" },
    ],
  }),
  drill("prep-of", 5, {
    category: "operation", topic: "Tank Leak", topicKo: "탱크 누출 발견", level: "B2", difficulty: 6, skills: ["agreement", "verb-prep"],
    contextKo: "안전 회의에서 오늘 아침 발견한 문제를 보고합니다.",
    promptKo: "오늘 아침 운전원 한 명이 탱크 바닥에서 작은 누출을 찾았어요.",
    segments: ["운전원 한 명이 작은 누출을 찾았어요", "탱크 바닥에서", "오늘 아침"],
    reference: "One of the operators found a small leak at the bottom of the tank this morning.",
    accepted: [
      "This morning, one of the operators found a small leak at the bottom of the tank.",
      "One of the operators found a small leak on the bottom of the tank this morning.",
      "One of our operators found a small leak at the bottom of the tank this morning.",
    ],
    meaning: [
      { id: "one-of", en: "one of the operators", ko: "운전원 한 명", any: ["one of ... operator"], critical: true },
      { id: "found", en: "found a small leak", ko: "작은 누출을 찾았다", any: ["=found|find|=saw|see|notice ... leak"], critical: true },
      { id: "bottom-of", en: "at the bottom of the tank", ko: "탱크 바닥에서", any: ["bottom of ... tank"], critical: true },
      { id: "morning", en: "this morning", ko: "오늘 아침", any: ["morning"] },
    ],
    pitfalls: [
      { id: "one-of-single", pattern: "one of the|our =operator", category: "countability", severity: "major", fix: "one of the operators", messageKo: "one of 뒤에는 복수 명사가 옵니다: one of the operators.", skill: "countability" },
      { id: "tank-bottom-of", pattern: "tank of bottom", category: "word-order", severity: "major", fix: "bottom of the tank", messageKo: "'탱크의 바닥'은 the bottom of the tank입니다.", skill: "word-order" },
    ],
    hints: { pattern: "One of the + 복수 명사 … at the bottom of + 명사", skeleton: "One of the ____ found a small leak at the ____ of the tank this morning.", partial: "One of the operators found a small leak …" },
    explanationKo: "of가 두 번 나옵니다: one of the operators(여럿 중 하나), the bottom of the tank(탱크의 바닥). 둘 다 'A of B' 순서입니다.",
    probes: [
      { answer: "One of the operators found a small leak at the bottom of the tank early this morning.", expect: "pass" },
      { answer: "One of the operator found a small leak at the bottom of the tank this morning.", expect: "fail" },
    ],
  }),

  /* ───────── for ───────── */
  drill("prep-for", 1, {
    category: "collab", topic: "Small Gift", topicKo: "작은 선물", level: "A2", difficulty: 2, skills: ["verb-prep"],
    contextKo: "현지 파트너를 만나 한국에서 가져온 선물을 건넵니다.",
    promptKo: "이 작은 선물은 당신 거예요.",
    segments: ["이 작은 선물은", "당신을 위한 거예요"],
    reference: "This small gift is for you.",
    accepted: ["This is a small gift for you.", "This little gift is for you.", "Here's a small gift for you."],
    meaning: [
      { id: "gift", en: "small gift", ko: "작은 선물", any: ["gift|present"], critical: true },
      { id: "for-you", en: "for you", ko: "당신을 위한", any: ["for you"], critical: true },
    ],
    pitfalls: [
      { id: "to-you", pattern: "is to you", category: "preposition", severity: "major", fix: "is for you", messageKo: "'당신 것(당신을 위한 것)'은 for you입니다.", skill: "verb-prep" },
    ],
    hints: { pattern: "주어 + is + for + 사람", skeleton: "This small gift is ____ you.", partial: "This small gift is …" },
    explanationKo: "받는 사람·혜택을 말할 때는 for를 씁니다: This is for you.",
    probes: [
      { answer: "This small present is for you.", expect: "pass" },
      { answer: "This small gift is to you.", expect: "fail" },
    ],
  }),
  drill("prep-for", 2, {
    category: "collab", topic: "Long Wait", topicKo: "공항에서 대기", level: "B1", difficulty: 3, skills: ["verb-prep"],
    contextKo: "출장에서 돌아와 동료에게 비행기가 늦었던 이야기를 합니다.",
    promptKo: "공항에서 두 시간 동안 기다렸어요.",
    segments: ["두 시간 동안 기다렸어요", "공항에서"],
    reference: "We waited for two hours at the airport.",
    accepted: ["We waited at the airport for two hours.", "We had to wait for two hours at the airport.", "We waited two hours at the airport."],
    meaning: [
      { id: "wait", en: "waited", ko: "기다렸다", any: ["wait"], critical: true },
      { id: "two-hours", en: "for two hours", ko: "두 시간 동안", any: ["two|2 hour"], critical: true },
      { id: "airport", en: "at the airport", ko: "공항에서", any: ["airport"] },
    ],
    pitfalls: [
      { id: "during-number", pattern: "during two|2|about", category: "preposition", severity: "major", fix: "for two", messageKo: "숫자로 된 기간은 for입니다: for two hours. during 뒤에는 행사·기간 이름이 옵니다.", skill: "verb-prep" },
    ],
    hints: { pattern: "동사 + for + 기간", skeleton: "We waited ____ two hours at the airport.", partial: "We waited for …" },
    explanationKo: "'두 시간 동안'처럼 길이를 말할 때는 for입니다. during two hours는 틀립니다.",
    probes: [
      { answer: "We waited for about two hours at the airport.", expect: "pass" },
      { answer: "We waited during two hours at the airport.", expect: "fail" },
    ],
  }),
  drill("prep-for", 3, {
    category: "meeting", topic: "Data for the Meeting", topicKo: "회의 자료 준비", level: "B1", difficulty: 4, skills: ["verb-prep"],
    contextKo: "현장 엔지니어에게 최신 데이터를 보내 달라고 하면서 이유를 말합니다.",
    promptKo: "내일 회의 때문에 수정된 데이터가 필요해요.",
    segments: ["수정된 데이터가 필요해요", "내일 회의를 위해"],
    reference: "I need the updated data for the meeting tomorrow.",
    accepted: ["I need the updated data for tomorrow's meeting.", "For the meeting tomorrow, I need the updated data.", "I need the new data for the meeting tomorrow."],
    meaning: [
      { id: "need", en: "I need", ko: "필요하다", any: ["need|want"], critical: true },
      { id: "data", en: "the updated data", ko: "수정된 데이터", any: ["data|number"], critical: true },
      { id: "for-meeting", en: "for the meeting", ko: "회의를 위해", any: ["for ... meeting"], critical: true },
      { id: "tomorrow", en: "tomorrow", ko: "내일", any: ["tomorrow"] },
    ],
    pitfalls: [
      { id: "to-meeting", pattern: "data to the? meeting", category: "preposition", severity: "major", fix: "data for the meeting", messageKo: "'회의를 위해'는 for the meeting입니다. to the meeting은 '회의 장소로'라는 방향입니다.", skill: "verb-prep" },
    ],
    hints: { pattern: "need + 명사 + for + 행사", skeleton: "I need the updated data ____ the meeting tomorrow.", partial: "I need the updated data …" },
    explanationKo: "목적이 명사(the meeting)일 때는 for입니다. 동사라면 to prepare for the meeting처럼 to를 씁니다.",
    probes: [
      { answer: "I need the latest data for the meeting tomorrow.", expect: "pass" },
      { answer: "I need the updated data to the meeting tomorrow.", expect: "fail" },
    ],
  }),
  drill("prep-for", 4, {
    category: "collab", topic: "Dinner Booking", topicKo: "저녁 예약", level: "B1", difficulty: 4, skills: ["verb-prep"],
    contextKo: "손님 접대 저녁 준비 상황을 팀장에게 알립니다.",
    promptKo: "7시에 4명 자리를 예약했어요.",
    segments: ["테이블을 예약했어요", "7시에 4명"],
    reference: "I booked a table for four people at seven.",
    accepted: ["I booked a table for four at seven.", "I reserved a table for four people at seven.", "I booked a table for four people at 7."],
    meaning: [
      { id: "booked", en: "booked", ko: "예약했다", any: ["book|reserve"], critical: true },
      { id: "table", en: "a table", ko: "자리", any: ["table|seat"] },
      { id: "for-four", en: "for four people", ko: "4명", any: ["for four|4"], critical: true },
      { id: "seven", en: "at seven", ko: "7시에", any: ["seven|7"] },
    ],
    pitfalls: [
      { id: "people-table", pattern: "four|4 people table|seat", category: "word-order", severity: "major", fix: "table for four people", messageKo: "'4명 자리'는 a table for four (people)입니다. 숫자를 명사 앞에 붙이지 않습니다.", skill: "verb-prep" },
    ],
    hints: { pattern: "a table + for + 인원 + at + 시각", skeleton: "I booked a table ____ four people ____ seven.", partial: "I booked a table for …" },
    explanationKo: "누구를 위한 자리인지는 for + 인원입니다: a table for four. 시각은 at seven입니다.",
    probes: [
      { answer: "I booked a table for four people at seven o'clock.", expect: "pass" },
      { answer: "I booked a four people table at seven.", expect: "fail" },
    ],
  }),
  drill("prep-for", 5, {
    category: "collab", topic: "First Trip", topicKo: "첫 말레이시아 출장", level: "B2", difficulty: 6, skills: ["verb-prep", "present-perfect"],
    contextKo: "말레이시아 고객과 저녁 식사 중에 자기소개를 합니다.",
    promptKo: "여기서 5년 일했는데, 말레이시아 출장은 이번이 처음이에요.",
    segments: ["이 회사에서 5년 동안 일했어요", "그리고 이번이 첫 말레이시아 출장이에요"],
    reference: "I've worked here for five years, and this is my first trip to Malaysia.",
    accepted: [
      "I have worked here for five years, and this is my first trip to Malaysia.",
      "I've worked here for five years. This is my first trip to Malaysia.",
      "I've been working here for five years, and this is my first trip to Malaysia.",
    ],
    meaning: [
      { id: "worked", en: "I've worked here", ko: "여기서 일했다", any: ["work"], critical: true },
      { id: "five-years", en: "for five years", ko: "5년 동안", any: ["for five|5 year"], critical: true },
      { id: "first-trip", en: "my first trip", ko: "첫 출장", any: ["first ... trip|visit|time"], critical: true },
      { id: "malaysia", en: "to Malaysia", ko: "말레이시아", any: ["malaysia"] },
    ],
    pitfalls: [
      { id: "since-years", pattern: "since five|5", category: "preposition", severity: "major", fix: "for five", messageKo: "기간(five years)은 for, 시작 시점(2020)은 since입니다.", skill: "present-perfect" },
      { id: "during-years", pattern: "during five|5", category: "preposition", severity: "major", fix: "for five", messageKo: "숫자로 된 기간은 for입니다.", skill: "verb-prep" },
    ],
    hints: { pattern: "have + p.p. + for + 기간, and …", skeleton: "I've worked here ____ five years, and this is my first trip ____ Malaysia.", partial: "I've worked here for five years, …" },
    explanationKo: "지금까지 계속된 기간은 have worked + for + 기간입니다. trip to Malaysia의 to는 방향입니다.",
    probes: [
      { answer: "I've worked here for 5 years, and this is my first business trip to Malaysia.", expect: "pass" },
      { answer: "I've worked here since five years, and this is my first trip to Malaysia.", expect: "fail" },
    ],
  }),

  /* ───────── with ───────── */
  drill("prep-with", 1, {
    category: "collab", topic: "Lunch Together", topicKo: "함께 점심", level: "A2", difficulty: 2, skills: ["verb-prep"],
    contextKo: "오후에 동료가 점심은 누구랑 먹었냐고 묻습니다.",
    promptKo: "오늘 부디랑 점심 먹었어요.",
    segments: ["점심 먹었어요", "오늘 부디랑"],
    reference: "I had lunch with Budi today.",
    accepted: ["Today I had lunch with Budi.", "I ate lunch with Budi today.", "I had lunch together with Budi today."],
    meaning: [
      { id: "lunch", en: "had lunch", ko: "점심 먹었다", any: ["lunch"], critical: true },
      { id: "with-budi", en: "with Budi", ko: "부디랑", any: ["with budi"], critical: true },
      { id: "today", en: "today", ko: "오늘", any: ["today"] },
    ],
    pitfalls: [
      { id: "together-no-with", pattern: "together budi", category: "preposition", severity: "major", fix: "with Budi", messageKo: "'~와 함께'는 with + 사람입니다. together만으로는 사람을 붙일 수 없습니다.", skill: "verb-prep" },
    ],
    hints: { pattern: "동사 + with + 사람", skeleton: "I had lunch ____ Budi today.", partial: "I had lunch …" },
    explanationKo: "누구와 함께 했는지는 with + 사람으로 붙입니다. together를 쓰려면 together with Budi입니다.",
    probes: [
      { answer: "Today, I ate lunch with Budi.", expect: "pass" },
      { answer: "I had lunch together Budi today.", expect: "fail" },
    ],
  }),
  drill("prep-with", 2, {
    category: "collab", topic: "Help with a Report", topicKo: "보고서 도움 요청", level: "B1", difficulty: 3, skills: ["verb-prep", "polite-request"],
    contextKo: "마감이 급한 보고서가 있어 옆자리 동료에게 부탁합니다.",
    promptKo: "이 보고서 좀 도와줄래요?",
    segments: ["좀 도와줄래요", "이 보고서를"],
    reference: "Can you help me with this report?",
    accepted: ["Could you help me with this report?", "Can you help me with the report?", "Could you please help me with this report?"],
    meaning: [
      { id: "help", en: "help me", ko: "도와주다", any: ["help|hand"], critical: true },
      { id: "with-report", en: "with this report", ko: "이 보고서를", any: ["with ... report"], critical: true },
    ],
    pitfalls: [
      { id: "help-thing", pattern: "help this|the|my report", category: "sentence-structure", severity: "major", fix: "help me with this report", messageKo: "help 바로 뒤에는 사람이 오고, 일은 with로 붙입니다: help me with this report.", skill: "verb-object" },
    ],
    hints: { pattern: "help + 사람 + with + 일", skeleton: "Can you help me ____ this report?", partial: "Can you help me …" },
    explanationKo: "'이 보고서를 도와줘'는 help me with this report입니다. help는 사람을 돕는 것이고, 어떤 일인지는 with로 말합니다.",
    probes: [
      { answer: "Can you give me a hand with this report?", expect: "pass" },
      { answer: "Can you help this report?", expect: "fail" },
    ],
  }),
  drill("prep-with", 3, {
    category: "operation", topic: "Flow Check", topicKo: "유량 확인", level: "B1", difficulty: 4, skills: ["verb-prep"],
    contextKo: "유량계 값이 이상해서 직접 측정한 방법을 설명합니다.",
    promptKo: "휴대용 계측기로 유량을 확인했어요.",
    segments: ["유량을 확인했어요", "휴대용 계측기로"],
    reference: "I checked the flow with a portable meter.",
    accepted: ["I checked the flow rate with a portable meter.", "I measured the flow with a portable meter.", "I checked the flow with a handheld meter."],
    meaning: [
      { id: "check", en: "checked", ko: "확인했다", any: ["check|measure"], critical: true },
      { id: "flow", en: "the flow", ko: "유량", any: ["flow"], term: true },
      { id: "with-meter", en: "with a portable meter", ko: "휴대용 계측기로", any: ["with ... meter|gauge|flowmeter|device"], critical: true },
    ],
    pitfalls: [
      { id: "by-tool", pattern: "by a|the? portable|handheld", category: "preposition", severity: "major", fix: "with a portable", messageKo: "손에 들고 쓰는 도구는 with입니다. by는 교통·방법(by car, by email)에 씁니다.", skill: "verb-prep" },
    ],
    hints: { pattern: "동사 + 목적어 + with + 도구", skeleton: "I checked the flow ____ a portable meter.", partial: "I checked the flow …" },
    explanationKo: "도구는 with로 붙입니다: with a portable meter. 한국어 '~로'를 by로 옮기기 쉬운데, 손에 드는 도구는 with입니다.",
    probes: [
      { answer: "I checked the flow rate with a small portable meter.", expect: "pass" },
      { answer: "I checked the flow by a portable meter.", expect: "fail" },
    ],
  }),
  drill("prep-with", 4, {
    category: "operation", topic: "Pump Problem", topicKo: "펌프 문제 확인", level: "B1", difficulty: 4, skills: ["verb-prep", "question-form"],
    contextKo: "현장 운전원이 펌프 근처에서 심각한 얼굴을 하고 있습니다.",
    promptKo: "펌프에 문제가 있나요?",
    segments: ["문제가 있나요", "펌프에"],
    reference: "Is there a problem with the pump?",
    accepted: ["Is there any problem with the pump?", "Is there something wrong with the pump?", "Is there an issue with the pump?"],
    meaning: [
      { id: "problem", en: "a problem", ko: "문제", any: ["problem|issue|wrong|trouble"], critical: true },
      { id: "with-pump", en: "with the pump", ko: "펌프에", any: ["with ... pump"], critical: true },
    ],
    pitfalls: [
      { id: "problem-in", pattern: "problem|issue in|of|at the? pump", category: "preposition", severity: "major", fix: "problem with the pump", messageKo: "'~에 문제가 있다'는 a problem with + 명사입니다.", skill: "verb-prep" },
    ],
    hints: { pattern: "Is there a problem + with + 명사?", skeleton: "Is there a problem ____ the pump?", partial: "Is there a problem …" },
    explanationKo: "'~에 문제가 있다'는 a problem with …, '~이 이상하다'는 something wrong with …입니다. 둘 다 with입니다.",
    probes: [
      { answer: "Is there a problem with the feed pump?", expect: "pass" },
      { answer: "Is there a problem in the pump?", expect: "fail" },
    ],
  }),
  drill("prep-with", 5, {
    category: "meeting", topic: "Layout Review", topicKo: "배치 검토", level: "B2", difficulty: 6, skills: ["verb-prep", "verb-object"],
    contextKo: "고객이 수정 도면은 언제 받을 수 있냐고 묻습니다.",
    promptKo: "인도네시아 팀과 배치를 논의하고 나서 새 도면을 보내 드릴게요.",
    segments: ["인도네시아 팀과 배치를 논의할게요", "그다음 새 도면을 보내 드릴게요"],
    reference: "I'll discuss the layout with the Indonesian team, and then I'll send you the new drawing.",
    accepted: [
      "I'll discuss the layout with the Indonesian team. Then I'll send you the new drawing.",
      "I will discuss the layout with the Indonesian team, and then I will send you the new drawing.",
      "I'll talk about the layout with the Indonesian team and then send you the new drawing.",
    ],
    meaning: [
      { id: "discuss", en: "discuss the layout", ko: "배치를 논의하다", any: ["discuss|talk|review|check|go"], critical: true },
      { id: "layout", en: "the layout", ko: "배치", any: ["layout|plot"], term: true },
      { id: "with-team", en: "with the Indonesian team", ko: "인도네시아 팀과", any: ["with ... indonesian|team"], critical: true },
      { id: "send", en: "send you the new drawing", ko: "새 도면을 보내다", any: ["send|share|email ... drawing|layout|plan"], critical: true },
      { id: "then", en: "then", ko: "그다음", any: ["then|after"] },
    ],
    pitfalls: [
      { id: "discuss-about", pattern: "discuss about", category: "preposition", severity: "major", fix: "discuss", messageKo: "discuss는 about 없이 바로 목적어를 받습니다: discuss the layout with the team.", skill: "verb-object" },
    ],
    hints: { pattern: "discuss + 내용 + with + 사람, and then …", skeleton: "I'll discuss the layout ____ the Indonesian team, and then I'll send you the new drawing.", partial: "I'll discuss the layout with the Indonesian team, …" },
    explanationKo: "'~와 논의하다'는 discuss + 내용 + with + 사람입니다. discuss 뒤에 about을 붙이지 않고, 함께하는 사람은 with로 붙입니다.",
    probes: [
      { answer: "I'll go over the layout with the Indonesian team, and then I'll send you the new drawing.", expect: "pass" },
      { answer: "I'll discuss about the layout with the Indonesian team, and then I'll send you the new drawing.", expect: "fail" },
    ],
  }),

  /* ───────── about ───────── */
  drill("prep-about", 1, {
    category: "meeting", topic: "Schedule Talk", topicKo: "일정 이야기", level: "A2", difficulty: 2, skills: ["verb-prep", "verb-object"],
    contextKo: "주간 회의에서 다음 안건으로 넘어갑니다.",
    promptKo: "일정에 대해 이야기해요.",
    segments: ["이야기해요", "일정에 대해"],
    reference: "Let's talk about the schedule.",
    accepted: ["Let us talk about the schedule.", "Let's discuss the schedule.", "Let's talk about the timeline."],
    meaning: [
      { id: "talk", en: "let's talk", ko: "이야기하자", any: ["talk|discuss|speak|go"], critical: true },
      { id: "schedule", en: "the schedule", ko: "일정", any: ["schedule|timeline|plan"], critical: true },
    ],
    pitfalls: [
      { id: "discuss-about", pattern: "discuss about", category: "preposition", severity: "major", fix: "discuss", messageKo: "discuss는 about 없이 씁니다: discuss the schedule. talk about은 됩니다.", skill: "verb-object" },
    ],
    hints: { pattern: "Let's talk about + 주제", skeleton: "Let's talk ____ the schedule.", partial: "Let's talk …" },
    explanationKo: "talk는 about과 함께, discuss는 about 없이 씁니다: talk about the schedule / discuss the schedule.",
    probes: [
      { answer: "Let's talk about the schedule first.", expect: "pass" },
      { answer: "Let's discuss about the schedule.", expect: "fail" },
    ],
  }),
  drill("prep-about", 2, {
    category: "collab", topic: "Don't Worry", topicKo: "비용 걱정 말기", level: "A2", difficulty: 2, skills: ["verb-prep"],
    contextKo: "식사 자리에서 손님이 계산을 신경 쓰자 안심시킵니다.",
    promptKo: "비용은 걱정하지 마세요.",
    segments: ["걱정하지 마세요", "비용에 대해"],
    reference: "Don't worry about the cost.",
    accepted: ["Don't worry about the costs.", "Please don't worry about the cost.", "Do not worry about the cost."],
    meaning: [
      { id: "not-worry", en: "don't worry", ko: "걱정하지 마세요", any: ["not worry"], critical: true },
      { id: "about-cost", en: "about the cost", ko: "비용에 대해", any: ["about ... cost|price|money|bill"], critical: true },
    ],
    pitfalls: [
      { id: "worry-no-about", pattern: "worry the|for", category: "preposition", severity: "major", fix: "worry about the", messageKo: "worry 뒤에 걱정하는 대상을 붙일 때는 about이 필요합니다: worry about the cost.", skill: "verb-prep" },
    ],
    hints: { pattern: "Don't worry + about + 명사", skeleton: "Don't worry ____ the cost.", partial: "Don't worry …" },
    explanationKo: "worry는 about과 짝입니다: worry about the cost. 대상 없이 Don't worry.만 말해도 됩니다.",
    probes: [
      { answer: "Don't worry about the cost at all.", expect: "pass" },
      { answer: "Don't worry the cost.", expect: "fail" },
    ],
  }),
  drill("prep-about", 3, {
    category: "business", topic: "Price Question", topicKo: "가격 질문", level: "B1", difficulty: 3, skills: ["verb-prep"],
    contextKo: "업체 발표가 끝나고 질문 시간이 되었습니다.",
    promptKo: "가격에 대해 질문이 있어요.",
    segments: ["질문이 있어요", "가격에 대해"],
    reference: "I have a question about the price.",
    accepted: ["I've got a question about the price.", "I have one question about the price.", "I have a quick question about the price."],
    meaning: [
      { id: "question", en: "a question", ko: "질문", any: ["question"], critical: true },
      { id: "about-price", en: "about the price", ko: "가격에 대해", any: ["about ... price|cost"], critical: true },
    ],
    pitfalls: [
      { id: "question-of", pattern: "question of|for the? price|cost", category: "preposition", severity: "major", fix: "question about the price", messageKo: "'~에 대한 질문'은 a question about …입니다.", skill: "verb-prep" },
    ],
    hints: { pattern: "a question + about + 주제", skeleton: "I have a question ____ the price.", partial: "I have a question …" },
    explanationKo: "질문·이야기·걱정의 주제는 about으로 붙입니다: a question about the price.",
    probes: [
      { answer: "I have a small question about the price.", expect: "pass" },
      { answer: "I have a question of the price.", expect: "fail" },
    ],
  }),
  drill("prep-about", 4, {
    category: "business", topic: "Vendor Email", topicKo: "업체 메일 내용", level: "B1", difficulty: 4, skills: ["verb-object"],
    contextKo: "팀장이 업체 메일에 납기 얘기가 있었냐고 묻습니다.",
    promptKo: "그가 메일에서 지연에 대해 언급했어요.",
    segments: ["그가 지연을 언급했어요", "메일에서"],
    reference: "He mentioned the delay in his email.",
    accepted: ["He talked about the delay in his email.", "He mentioned the delay in the email.", "In his email, he mentioned the delay."],
    meaning: [
      { id: "mention", en: "mentioned", ko: "언급했다", any: ["mention|talk|write|=wrote|say|=said"], critical: true },
      { id: "delay", en: "the delay", ko: "지연", any: ["delay"], critical: true },
      { id: "email", en: "in his email", ko: "메일에서", any: ["email|mail|message"] },
    ],
    pitfalls: [
      { id: "mention-about", pattern: "mention about", category: "preposition", severity: "major", fix: "mentioned", messageKo: "mention은 about 없이 바로 목적어를 받습니다: mentioned the delay.", skill: "verb-object" },
    ],
    hints: { pattern: "mention + 명사 (about 없이)", skeleton: "He ____ the delay in his email.", partial: "He mentioned …" },
    explanationKo: "mention, discuss는 '~에 대해'가 이미 들어 있어서 about을 붙이지 않습니다. talk about, write about은 about이 필요합니다.",
    probes: [
      { answer: "He wrote about the delay in his email.", expect: "pass" },
      { answer: "He mentioned about the delay in his email.", expect: "fail" },
    ],
  }),
  drill("prep-about", 5, {
    category: "process", topic: "Steam Supply", topicKo: "스팀 공급 우려", level: "B2", difficulty: 6, skills: ["verb-prep", "be-adj"],
    contextKo: "증설 검토 회의에서 유틸리티 쪽 걱정을 말합니다.",
    promptKo: "보일러가 이미 최대 부하라서, 스팀 공급이 좀 걱정돼요.",
    segments: ["스팀 공급이 좀 걱정돼요", "보일러가 이미 최대 부하라서"],
    reference: "I'm a little worried about the steam supply, because the boiler is already at full load.",
    accepted: [
      "I'm a little worried about the steam supply. The boiler is already at full load.",
      "I am a bit worried about the steam supply because the boiler is already at full load.",
      "I'm a little concerned about the steam supply, because the boiler is already at full load.",
    ],
    meaning: [
      { id: "worried", en: "worried", ko: "걱정된다", any: ["=worried|concerned|=worry"], critical: true },
      { id: "about-steam", en: "about the steam supply", ko: "스팀 공급에 대해", any: ["about ... steam"], critical: true },
      { id: "boiler", en: "the boiler", ko: "보일러", any: ["boiler"], term: true },
      { id: "full-load", en: "already at full load", ko: "이미 최대 부하", any: ["full|max|maximum load|capacity", "full"], critical: true },
    ],
    pitfalls: [
      { id: "be-worry", pattern: "is =worry", category: "verb-form", severity: "major", fix: "am worried", messageKo: "be동사 뒤에는 형용사 worried를 씁니다: I'm worried about …", skill: "be-adj" },
    ],
    hints: { pattern: "I'm worried + about + 명사, because …", skeleton: "I'm a little ____ about the steam supply, because the boiler is already ____ full load.", partial: "I'm a little worried about the steam supply, …" },
    explanationKo: "걱정의 대상은 worried about + 명사입니다. I'm worry는 틀리고, I'm worried 또는 I worry입니다.",
    probes: [
      { answer: "I'm a bit worried about the steam supply since the boiler is already at full load.", expect: "pass" },
      { answer: "I'm worry about the steam supply, because the boiler is already at full load.", expect: "fail" },
    ],
  }),

  /* ───────── at / on / in: time ───────── */
  drill("prep-time", 1, {
    category: "meeting", topic: "Meeting Time", topicKo: "회의 시각", level: "A2", difficulty: 2, skills: ["verb-prep"],
    contextKo: "동료가 오늘 회의가 몇 시냐고 묻습니다.",
    promptKo: "회의는 오늘 3시에 시작해요.",
    segments: ["회의는 시작해요", "오늘 3시에"],
    reference: "The meeting starts at 3 today.",
    accepted: ["The meeting starts at 3 o'clock today.", "Today the meeting starts at 3.", "The meeting begins at 3 today."],
    meaning: [
      { id: "meeting", en: "the meeting", ko: "회의", any: ["meeting"], critical: true },
      { id: "start", en: "starts", ko: "시작한다", any: ["start|begin|is"] },
      { id: "at-3", en: "at 3", ko: "3시에", any: ["at 3|three"], critical: true },
    ],
    pitfalls: [
      { id: "in-on-time", pattern: "in|on 3|three", category: "preposition", severity: "major", fix: "at 3", messageKo: "시각은 at입니다: at 3. in 3는 '3시간(분) 뒤'라는 다른 뜻입니다.", skill: "verb-prep" },
    ],
    hints: { pattern: "at + 시각", skeleton: "The meeting starts ____ 3 today.", partial: "The meeting starts …" },
    explanationKo: "점처럼 짧은 시각 앞에는 at을 씁니다: at 3, at noon, at night.",
    probes: [
      { answer: "The meeting starts at three today.", expect: "pass" },
      { answer: "The meeting starts in 3 today.", expect: "fail" },
    ],
  }),
  drill("prep-time", 2, {
    category: "collab", topic: "Calling Back", topicKo: "다시 연락", level: "B1", difficulty: 3, skills: ["verb-prep"],
    contextKo: "금요일 오후 통화를 마치며 다음 연락 시점을 말합니다.",
    promptKo: "월요일 아침에 전화할게요.",
    segments: ["전화할게요", "월요일 아침에"],
    reference: "I'll call you on Monday morning.",
    accepted: ["I will call you on Monday morning.", "I'll give you a call on Monday morning.", "I'll phone you on Monday morning."],
    meaning: [
      { id: "call", en: "call you", ko: "전화하다", any: ["call|phone|ring"], critical: true },
      { id: "on-monday", en: "on Monday", ko: "월요일에", any: ["on monday"], critical: true },
      { id: "morning", en: "morning", ko: "아침", any: ["morning"] },
    ],
    pitfalls: [
      { id: "in-at-day", pattern: "in|at monday", category: "preposition", severity: "major", fix: "on Monday", messageKo: "요일 앞은 on입니다: on Monday (morning).", skill: "verb-prep" },
    ],
    hints: { pattern: "on + 요일 (+ morning)", skeleton: "I'll call you ____ Monday morning.", partial: "I'll call you …" },
    explanationKo: "요일과 날짜는 on입니다. '월요일 아침'처럼 요일이 붙으면 in the morning이 아니라 on Monday morning입니다.",
    probes: [
      { answer: "I'll call you first thing on Monday morning.", expect: "pass" },
      { answer: "I'll call you in Monday morning.", expect: "fail" },
    ],
  }),
  drill("prep-time", 3, {
    category: "pilot", topic: "Test Start", topicKo: "테스트 시작일", level: "B1", difficulty: 4, skills: ["verb-prep", "future-plan"],
    contextKo: "고객이 파일럿 테스트를 언제 시작하냐고 묻습니다.",
    promptKo: "다음 주 월요일에 테스트를 시작해요.",
    segments: ["테스트를 시작해요", "다음 주 월요일에"],
    reference: "We'll start the test next Monday.",
    accepted: ["We will start the test next Monday.", "We'll begin the test next Monday.", "Next Monday, we'll start the test."],
    meaning: [
      { id: "start", en: "start", ko: "시작하다", any: ["start|begin"], critical: true },
      { id: "test", en: "the test", ko: "테스트", any: ["test|trial|run"] },
      { id: "next-monday", en: "next Monday", ko: "다음 주 월요일", any: ["next monday"], critical: true },
    ],
    pitfalls: [
      { id: "prep-next", pattern: "on|in|at next", category: "preposition", severity: "major", fix: "next", messageKo: "next / this / last 앞에는 전치사를 쓰지 않습니다: next Monday.", skill: "verb-prep" },
    ],
    hints: { pattern: "next + 요일 (전치사 없이)", skeleton: "We'll start the test ____ Monday.", partial: "We'll start the test …" },
    explanationKo: "Monday 앞에는 on을 쓰지만, next·this·last가 붙으면 전치사를 빼야 합니다: next Monday.",
    probes: [
      { answer: "We're going to start the test next Monday.", expect: "pass" },
      { answer: "We'll start the test on next Monday.", expect: "fail" },
    ],
  }),
  drill("prep-time", 4, {
    category: "collab", topic: "Evening Routine", topicKo: "저녁 일과", level: "B1", difficulty: 4, skills: ["verb-prep"],
    contextKo: "점심시간에 동료가 퇴근하고 뭐 하냐고 묻습니다.",
    promptKo: "저는 보통 저녁에 헬스장에 가요.",
    segments: ["보통 헬스장에 가요", "저녁에"],
    reference: "I usually go to the gym in the evening.",
    accepted: ["I usually go to the gym in the evenings.", "In the evening, I usually go to the gym.", "I usually work out at the gym in the evening."],
    meaning: [
      { id: "gym", en: "go to the gym", ko: "헬스장에 가다", any: ["gym"], critical: true },
      { id: "in-evening", en: "in the evening", ko: "저녁에", any: ["in the? evening"], critical: true },
      { id: "usually", en: "usually", ko: "보통", any: ["usually|normally|often"] },
    ],
    pitfalls: [
      { id: "at-on-evening", pattern: "at|on the evening", category: "preposition", severity: "major", fix: "in the evening", messageKo: "아침·오후·저녁은 in the morning / afternoon / evening입니다. 밤만 at night입니다.", skill: "verb-prep" },
    ],
    hints: { pattern: "in the + morning/afternoon/evening", skeleton: "I usually go to the gym ____ the evening.", partial: "I usually go to the gym …" },
    explanationKo: "하루의 일부(아침·오후·저녁)는 in the …입니다. 예외로 '밤에'는 at night입니다.",
    probes: [
      { answer: "I normally go to the gym in the evening.", expect: "pass" },
      { answer: "I usually go to the gym at the evening.", expect: "fail" },
    ],
  }),
  drill("prep-time", 5, {
    category: "collab", topic: "Early Flight", topicKo: "이른 비행기", level: "B2", difficulty: 6, skills: ["verb-prep", "cause-effect"],
    contextKo: "팀장에게 출장 전날 일찍 퇴근해도 되는지 이야기합니다.",
    promptKo: "금요일 아침 7시 비행기라서, 목요일에 일찍 퇴근할게요.",
    segments: ["제 비행기는 금요일 아침 7시예요", "그래서 목요일에 일찍 퇴근할게요"],
    reference: "My flight leaves at 7 in the morning on Friday, so I'll leave the office early on Thursday.",
    accepted: [
      "My flight leaves at 7 in the morning on Friday. So I'll leave the office early on Thursday.",
      "My flight is at 7 in the morning on Friday, so I'll leave the office early on Thursday.",
      "My flight leaves on Friday at 7 in the morning, so I'll leave the office early on Thursday.",
    ],
    meaning: [
      { id: "flight", en: "my flight", ko: "내 비행기", any: ["flight|plane"], critical: true },
      { id: "at-7", en: "at 7", ko: "7시에", any: ["at 7|seven"], critical: true },
      { id: "on-friday", en: "on Friday", ko: "금요일에", any: ["on friday"], critical: true },
      { id: "morning", en: "in the morning", ko: "아침", any: ["morning|=a.m.|am"] },
      { id: "early-thursday", en: "leave early on Thursday", ko: "목요일에 일찍 퇴근", any: ["early ... thursday", "thursday"], critical: true },
    ],
    pitfalls: [
      { id: "in-friday", pattern: "in|at friday", category: "preposition", severity: "major", fix: "on Friday", messageKo: "요일 앞은 on입니다: on Friday.", skill: "verb-prep" },
      { id: "in-thursday", pattern: "in|at thursday", category: "preposition", severity: "major", fix: "on Thursday", messageKo: "요일 앞은 on입니다: on Thursday.", skill: "verb-prep" },
    ],
    hints: { pattern: "at + 시각 + in the morning + on + 요일, so …", skeleton: "My flight leaves ____ 7 in the morning ____ Friday, so I'll leave the office early ____ Thursday.", partial: "My flight leaves at 7 in the morning on Friday, …" },
    explanationKo: "작은 시간부터 큰 시간 순으로 at 7 → in the morning → on Friday를 붙입니다. 시각은 at, 하루의 일부는 in, 요일은 on입니다.",
    probes: [
      { answer: "My flight leaves at 7 a.m. on Friday, so I'll leave the office early on Thursday.", expect: "pass" },
      { answer: "My flight leaves at 7 in the morning in Friday, so I'll leave the office early on Thursday.", expect: "fail" },
    ],
  }),

  /* ───────── at / in / on: place ───────── */
  drill("prep-place", 1, {
    category: "collab", topic: "Office Floor", topicKo: "사무실 층", level: "A2", difficulty: 2, skills: ["verb-prep"],
    contextKo: "처음 방문하는 업체 직원에게 사무실 위치를 알려 줍니다.",
    promptKo: "제 사무실은 3층에 있어요.",
    segments: ["제 사무실은", "3층에 있어요"],
    reference: "My office is on the third floor.",
    accepted: ["My office is on the 3rd floor.", "Our office is on the third floor.", "My office is on floor three."],
    meaning: [
      { id: "office", en: "my office", ko: "제 사무실", any: ["office"], critical: true },
      { id: "on-floor", en: "on the third floor", ko: "3층에", any: ["on the? third|3rd ... floor", "on floor three|3"], critical: true },
    ],
    pitfalls: [
      { id: "in-floor", pattern: "in|at the third|3rd floor", category: "preposition", severity: "major", fix: "on the third floor", messageKo: "층은 on입니다: on the third floor.", skill: "verb-prep" },
    ],
    hints: { pattern: "on + the + 서수 + floor", skeleton: "My office is ____ the third floor.", partial: "My office is …" },
    explanationKo: "층은 바닥 '위'에 있다고 생각해서 on을 씁니다: on the third floor.",
    probes: [
      { answer: "My office is on the third floor of this building.", expect: "pass" },
      { answer: "My office is in the third floor.", expect: "fail" },
    ],
  }),
  drill("prep-place", 2, {
    category: "collab", topic: "Meeting Point", topicKo: "만날 장소", level: "B1", difficulty: 3, skills: ["verb-prep", "offer-suggest"],
    contextKo: "현장 방문 당일 만날 장소를 정합니다.",
    promptKo: "9시에 정문에서 만나요.",
    segments: ["정문에서 만나요", "9시에"],
    reference: "Let's meet at the main gate at nine.",
    accepted: ["Let's meet at the main gate at 9.", "Let us meet at the main gate at nine.", "Let's meet at nine at the main gate."],
    meaning: [
      { id: "meet", en: "let's meet", ko: "만나자", any: ["meet|see"], critical: true },
      { id: "at-gate", en: "at the main gate", ko: "정문에서", any: ["at the? main? gate|entrance"], critical: true },
      { id: "nine", en: "at nine", ko: "9시에", any: ["nine|9"] },
    ],
    pitfalls: [
      { id: "in-gate", pattern: "in|on the? main gate", category: "preposition", severity: "major", fix: "at the main gate", messageKo: "만나는 지점은 at입니다: at the main gate.", skill: "verb-prep" },
    ],
    hints: { pattern: "meet + at + 지점 + at + 시각", skeleton: "Let's meet ____ the main gate ____ nine.", partial: "Let's meet at …" },
    explanationKo: "지도 위의 한 점(정문, 역, 로비)은 at입니다. 시각도 at이라 at이 두 번 나옵니다.",
    probes: [
      { answer: "Let's meet at the front gate at nine.", expect: "pass" },
      { answer: "Let's meet in the main gate at nine.", expect: "fail" },
    ],
  }),
  drill("prep-place", 3, {
    category: "operation", topic: "Tank Check", topicKo: "탱크 점검", level: "B1", difficulty: 4, skills: ["verb-prep"],
    contextKo: "정비 전 탱크를 비웠냐는 질문에 답합니다.",
    promptKo: "탱크 안에 아직 물이 좀 있어요.",
    segments: ["아직 물이 좀 있어요", "탱크 안에"],
    reference: "There's still some water in the tank.",
    accepted: ["There is still some water in the tank.", "There's still a little water in the tank.", "Some water is still in the tank."],
    meaning: [
      { id: "water", en: "some water", ko: "물", any: ["water|liquid"], critical: true },
      { id: "in-tank", en: "in the tank", ko: "탱크 안에", any: ["in|inside the? tank"], critical: true },
      { id: "still", en: "still", ko: "아직", any: ["still"] },
    ],
    pitfalls: [
      { id: "at-tank", pattern: "at|on the tank", category: "preposition", severity: "major", fix: "in the tank", messageKo: "무언가의 '안'은 in입니다: in the tank.", skill: "verb-prep" },
    ],
    hints: { pattern: "There's + 명사 + in + 장소", skeleton: "There's still some water ____ the tank.", partial: "There's still some water …" },
    explanationKo: "탱크·방·상자처럼 '안'에 있으면 in입니다. at the tank는 '탱크 근처(지점)'처럼 들립니다.",
    probes: [
      { answer: "There's still some water inside the tank.", expect: "pass" },
      { answer: "There's still some water at the tank.", expect: "fail" },
    ],
  }),
  drill("prep-place", 4, {
    category: "collab", topic: "Where He Lives", topicKo: "사는 곳", level: "B1", difficulty: 4, skills: ["verb-prep"],
    contextKo: "말레이시아 고객 담당자에 대해 동료에게 이야기합니다.",
    promptKo: "그는 가족과 함께 쿠알라룸푸르에 살아요.",
    segments: ["그는 살아요", "가족과 쿠알라룸푸르에"],
    reference: "He lives in Kuala Lumpur with his family.",
    accepted: ["He lives with his family in Kuala Lumpur.", "He and his family live in Kuala Lumpur.", "He lives in KL with his family."],
    meaning: [
      { id: "live", en: "lives", ko: "산다", any: ["live"], critical: true },
      { id: "in-city", en: "in Kuala Lumpur", ko: "쿠알라룸푸르에", any: ["in kuala|kl"], critical: true },
      { id: "family", en: "with his family", ko: "가족과", any: ["family|wife|kid|child"] },
    ],
    pitfalls: [
      { id: "at-city", pattern: "at kuala|kl", category: "preposition", severity: "major", fix: "in Kuala", messageKo: "도시·나라 안에 사는 것은 in입니다: in Kuala Lumpur.", skill: "verb-prep" },
    ],
    hints: { pattern: "live + in + 도시/나라", skeleton: "He lives ____ Kuala Lumpur with his family.", partial: "He lives in …" },
    explanationKo: "도시·나라처럼 넓은 곳은 in입니다. at은 건물이나 한 지점(at the hotel)에 씁니다.",
    probes: [
      { answer: "He lives in Kuala Lumpur with his wife and kids.", expect: "pass" },
      { answer: "He lives at Kuala Lumpur with his family.", expect: "fail" },
    ],
  }),
  drill("prep-place", 5, {
    category: "pilot", topic: "Sample Bags", topicKo: "샘플 위치 안내", level: "B2", difficulty: 6, skills: ["verb-prep"],
    contextKo: "파일럿 샘플을 가지러 온 고객 측 엔지니어에게 위치를 설명합니다.",
    promptKo: "샘플 봉투는 창고 안, 문 옆 선반 위에 있어요.",
    segments: ["샘플 봉투는 창고 안에 있어요", "문 옆 선반 위에"],
    reference: "The sample bags are in the warehouse, on the shelf next to the door.",
    accepted: [
      "The sample bags are in the warehouse on the shelf next to the door.",
      "The sample bags are on the shelf next to the door in the warehouse.",
      "The sample bags are in the warehouse. They're on the shelf next to the door.",
    ],
    meaning: [
      { id: "bags", en: "the sample bags", ko: "샘플 봉투", any: ["sample|bag"], critical: true },
      { id: "in-warehouse", en: "in the warehouse", ko: "창고 안에", any: ["in the? warehouse|store|storage"], critical: true },
      { id: "on-shelf", en: "on the shelf", ko: "선반 위에", any: ["on the? shelf"], critical: true },
      { id: "door", en: "next to the door", ko: "문 옆", any: ["next to|beside|by|near ... door", "door"] },
    ],
    pitfalls: [
      { id: "in-shelf", pattern: "in|at the? shelf", category: "preposition", severity: "major", fix: "on the shelf", messageKo: "선반·책상처럼 표면 위에 있으면 on입니다: on the shelf.", skill: "verb-prep" },
    ],
    hints: { pattern: "in + 건물, on + 표면, next to + 기준", skeleton: "The sample bags are ____ the warehouse, ____ the shelf next ____ the door.", partial: "The sample bags are in the warehouse, …" },
    explanationKo: "큰 곳에서 작은 곳 순서로 말합니다: in the warehouse(안) → on the shelf(표면 위) → next to the door(옆).",
    probes: [
      { answer: "The sample bags are in the warehouse, on the shelf beside the door.", expect: "pass" },
      { answer: "The sample bags are in the warehouse, in the shelf next to the door.", expect: "fail" },
    ],
  }),

  /* ───────── by vs until ───────── */
  drill("prep-by-until", 1, {
    category: "business", topic: "Report Deadline", topicKo: "보고서 마감 요청", level: "A2", difficulty: 3, skills: ["verb-prep"],
    contextKo: "업체 담당자에게 시험 보고서 마감을 알려 줍니다.",
    promptKo: "금요일까지 보고서를 보내 주세요.",
    segments: ["보고서를 보내 주세요", "금요일까지"],
    reference: "Please send the report by Friday.",
    accepted: ["Please send me the report by Friday.", "Could you send the report by Friday?", "Can you please send the report by Friday?"],
    meaning: [
      { id: "send", en: "send", ko: "보내다", any: ["send|email|submit"], critical: true },
      { id: "report", en: "the report", ko: "보고서", any: ["report"] },
      { id: "by-friday", en: "by Friday", ko: "금요일까지", any: ["by friday"], critical: true },
    ],
    pitfalls: [
      { id: "until-deadline", pattern: "until|till friday", category: "preposition", severity: "major", fix: "by Friday", messageKo: "마감(그 전에 한 번 하면 끝)은 by입니다. until은 '그때까지 계속'이라는 뜻입니다.", skill: "verb-prep" },
    ],
    hints: { pattern: "by + 마감 시간", skeleton: "Please send the report ____ Friday.", partial: "Please send the report …" },
    explanationKo: "'금요일까지 보내 주세요'는 마감이라서 by Friday입니다. until Friday는 금요일까지 계속 보내라는 이상한 뜻이 됩니다.",
    probes: [
      { answer: "Please send the report to me by Friday.", expect: "pass" },
      { answer: "Please send the report until Friday.", expect: "fail" },
    ],
  }),
  drill("prep-by-until", 2, {
    category: "collab", topic: "In the Office", topicKo: "사무실 대기", level: "B1", difficulty: 3, skills: ["verb-prep"],
    contextKo: "동료가 서명 받으러 언제 오면 되냐고 묻습니다.",
    promptKo: "오늘 6시까지 사무실에 있을 거예요.",
    segments: ["사무실에 있을 거예요", "오늘 6시까지"],
    reference: "I'll be in the office until 6 today.",
    accepted: ["I will be in the office until 6 today.", "Today I'll be in the office until 6.", "I'll be at the office until six today."],
    meaning: [
      { id: "office", en: "in the office", ko: "사무실에", any: ["office"], critical: true },
      { id: "until-6", en: "until 6", ko: "6시까지", any: ["until|till 6|six"], critical: true },
      { id: "today", en: "today", ko: "오늘", any: ["today"] },
    ],
    pitfalls: [
      { id: "by-state", pattern: "by 6|six", category: "meaning-shift", severity: "major", fix: "until 6", messageKo: "그 시간까지 계속 있는 것은 until입니다. by 6는 '6시까지 도착한다'는 뜻이 됩니다.", skill: "verb-prep" },
    ],
    hints: { pattern: "be + 장소 + until + 시간", skeleton: "I'll be in the office ____ 6 today.", partial: "I'll be in the office …" },
    explanationKo: "상태가 그 시간까지 계속되면 until입니다. by는 마감이라서 '6시까지는 사무실에 도착해 있겠다'로 들립니다.",
    probes: [
      { answer: "I'll stay in the office until 6 today.", expect: "pass" },
      { answer: "I'll be in the office by 6 today.", expect: "fail" },
    ],
  }),
  drill("prep-by-until", 3, {
    category: "business", topic: "Quote Deadline", topicKo: "견적 마감", level: "B1", difficulty: 4, skills: ["verb-prep"],
    contextKo: "업체와의 통화에서 견적 일정을 말합니다.",
    promptKo: "이번 주 말까지 견적이 필요해요.",
    segments: ["견적이 필요해요", "이번 주 말까지"],
    reference: "We need the quote by the end of the week.",
    accepted: ["We need the quotation by the end of the week.", "We need the quote by the end of this week.", "We need to get the quote by the end of the week."],
    meaning: [
      { id: "need", en: "we need", ko: "필요하다", any: ["need"], critical: true },
      { id: "quote", en: "the quote", ko: "견적", any: ["quote|quotation|price|offer"], term: true },
      { id: "by-end", en: "by the end of the week", ko: "주말까지", any: ["by the? end"], critical: true },
      { id: "week", en: "the week", ko: "이번 주", any: ["week"] },
    ],
    pitfalls: [
      { id: "until-end", pattern: "until|till the? end", category: "preposition", severity: "major", fix: "by the end", messageKo: "마감은 by입니다: by the end of the week.", skill: "verb-prep" },
    ],
    hints: { pattern: "need + 명사 + by + 마감", skeleton: "We need the quote ____ the end of the week.", partial: "We need the quote …" },
    explanationKo: "받아야 할 마감은 by입니다. by the end of the week는 '주말 전 언제든 한 번'이라는 뜻입니다.",
    probes: [
      { answer: "We need the price quote by the end of the week.", expect: "pass" },
      { answer: "We need the quote until the end of the week.", expect: "fail" },
    ],
  }),
  drill("prep-by-until", 4, {
    category: "pilot", topic: "Wait for Lab", topicKo: "실험 결과 대기", level: "B1", difficulty: 5, skills: ["time-clause", "verb-prep"],
    contextKo: "파일럿 조건을 바로 바꾸자는 의견에 대해 제안합니다.",
    promptKo: "실험 결과가 나올 때까지 기다려요.",
    segments: ["기다려요", "실험 결과가 나올 때까지"],
    reference: "Let's wait until the lab results come back.",
    accepted: ["Let us wait until the lab results come back.", "Let's wait until we get the lab results.", "Let's wait until the lab results come in."],
    meaning: [
      { id: "wait", en: "let's wait", ko: "기다리자", any: ["wait"], critical: true },
      { id: "until", en: "until", ko: "~할 때까지", any: ["until|till"], critical: true },
      { id: "results", en: "the lab results", ko: "실험 결과", any: ["result"], critical: true },
    ],
    pitfalls: [
      { id: "wait-by", pattern: "wait by", category: "preposition", severity: "major", fix: "wait until", messageKo: "기다리는 것은 그때까지 계속되는 일이라 until입니다.", skill: "verb-prep" },
      { id: "will-in-until", pattern: "result will", category: "tense", severity: "major", fix: "results", messageKo: "until 뒤의 절은 미래 일이어도 현재시제입니다: until the results come back.", skill: "time-clause" },
    ],
    hints: { pattern: "wait until + 주어 + 현재동사", skeleton: "Let's wait ____ the lab results ____ back.", partial: "Let's wait until …" },
    explanationKo: "until 뒤에 문장이 오면 미래 일이라도 현재시제(come back)를 씁니다. 기다림은 계속되는 일이라 by가 아니라 until입니다.",
    probes: [
      { answer: "Let's just wait until the lab results come back.", expect: "pass" },
      { answer: "Let's wait until the lab results will come back.", expect: "fail" },
    ],
  }),
  drill("prep-by-until", 5, {
    category: "operation", topic: "Today's Plan", topicKo: "오늘 운전 계획", level: "B2", difficulty: 6, skills: ["verb-prep", "modal-necessity"],
    contextKo: "아침 회의에서 오늘 할 일을 정리합니다.",
    promptKo: "건조기는 정오까지 돌리고, 보고서는 5시까지 보내야 해요.",
    segments: ["건조기는 정오까지 돌 거예요", "그리고 보고서는 5시까지 보내야 해요"],
    reference: "The dryer will run until noon, and we have to send the report by 5.",
    accepted: [
      "The dryer will run until noon. We have to send the report by 5.",
      "The dryer will run until noon, and we need to send the report by 5.",
      "The dryer will keep running until noon, and we have to send the report by five.",
    ],
    meaning: [
      { id: "dryer", en: "the dryer will run", ko: "건조기가 돈다", any: ["dryer|drier"], critical: true },
      { id: "until-noon", en: "until noon", ko: "정오까지", any: ["until|till noon|12"], critical: true },
      { id: "send", en: "send the report", ko: "보고서를 보내다", any: ["send|submit ... report"], critical: true },
      { id: "by-5", en: "by 5", ko: "5시까지", any: ["by 5|five"], critical: true },
    ],
    pitfalls: [
      { id: "until-deadline", pattern: "report until|till", category: "preposition", severity: "major", fix: "report by", messageKo: "보고서를 보내는 것은 마감이라 by 5입니다.", skill: "verb-prep" },
      { id: "by-continue", pattern: "run|=running by noon", category: "preposition", severity: "major", fix: "run until noon", messageKo: "정오까지 계속 도는 것은 until noon입니다.", skill: "verb-prep" },
    ],
    hints: { pattern: "until + 시간 (계속) / by + 시간 (마감)", skeleton: "The dryer will run ____ noon, and we have to send the report ____ 5.", partial: "The dryer will run until noon, …" },
    explanationKo: "한 문장 안에 '~까지'가 두 번 나와도 뜻이 다릅니다. 계속 도는 것은 until noon, 한 번 보내면 끝나는 마감은 by 5입니다.",
    probes: [
      { answer: "The dryer will run until noon, and we must send the report by 5.", expect: "pass" },
      { answer: "The dryer will run until noon, and we have to send the report until 5.", expect: "fail" },
    ],
  }),

  /* ───────── during vs for ───────── */
  drill("prep-during-for", 1, {
    category: "meeting", topic: "Phone in a Meeting", topicKo: "회의 중 전화", level: "B1", difficulty: 3, skills: ["verb-prep"],
    contextKo: "회의 후 상사에게 아까 전화가 울린 일을 사과합니다.",
    promptKo: "회의 중에 전화가 울렸어요.",
    segments: ["전화가 울렸어요", "회의 중에"],
    reference: "My phone rang during the meeting.",
    accepted: ["My phone rang in the middle of the meeting.", "During the meeting, my phone rang.", "My cell phone rang during the meeting."],
    meaning: [
      { id: "phone", en: "my phone", ko: "내 전화", any: ["phone|mobile"], critical: true },
      { id: "rang", en: "rang", ko: "울렸다", any: ["=rang|ring|go"], critical: true },
      { id: "during", en: "during the meeting", ko: "회의 중에", any: ["during ... meeting", "middle of ... meeting"], critical: true },
    ],
    pitfalls: [
      { id: "while-noun", pattern: "while the meeting", category: "preposition", severity: "major", fix: "during the meeting", messageKo: "while 뒤에는 '주어 + 동사'가 옵니다. 명사(the meeting) 앞에는 during을 씁니다.", skill: "verb-prep" },
      { id: "for-event", pattern: "rang for the meeting", category: "preposition", severity: "major", fix: "rang during the meeting", messageKo: "행사 '중에'는 during입니다.", skill: "verb-prep" },
    ],
    hints: { pattern: "during + 행사 이름", skeleton: "My phone rang ____ the meeting.", partial: "My phone rang …" },
    explanationKo: "회의·방문·셧다운처럼 행사 이름 앞의 '~ 중에'는 during입니다. while은 뒤에 문장(while I was talking)이 와야 합니다.",
    probes: [
      { answer: "My phone rang during the morning meeting.", expect: "pass" },
      { answer: "My phone rang while the meeting.", expect: "fail" },
    ],
  }),
  drill("prep-during-for", 2, {
    category: "operation", topic: "Pump Run", topicKo: "펌프 연속 운전", level: "B1", difficulty: 3, skills: ["verb-prep"],
    contextKo: "교체한 펌프의 시운전 결과를 보고합니다.",
    promptKo: "펌프가 문제없이 10시간 동안 돌았어요.",
    segments: ["펌프가 10시간 동안 돌았어요", "문제없이"],
    reference: "The pump ran for ten hours without a problem.",
    accepted: ["The pump ran for 10 hours without a problem.", "The pump ran for ten hours without any problems.", "The pump worked for ten hours with no problems."],
    meaning: [
      { id: "pump", en: "the pump", ko: "펌프", any: ["pump"], critical: true },
      { id: "ran", en: "ran", ko: "돌았다", any: ["=ran|run|work|operate"] },
      { id: "for-ten", en: "for ten hours", ko: "10시간 동안", any: ["for ten|10 hour"], critical: true },
      { id: "no-problem", en: "without a problem", ko: "문제없이", any: ["without|no ... problem|issue|trouble"] },
    ],
    pitfalls: [
      { id: "during-number", pattern: "during ten|10", category: "preposition", severity: "major", fix: "for ten", messageKo: "숫자로 된 기간은 for입니다: for ten hours.", skill: "verb-prep" },
    ],
    hints: { pattern: "for + 숫자 기간", skeleton: "The pump ran ____ ten hours without a problem.", partial: "The pump ran …" },
    explanationKo: "'10시간 동안'처럼 길이를 숫자로 말하면 for입니다.",
    probes: [
      { answer: "The pump ran for ten hours with no issues.", expect: "pass" },
      { answer: "The pump ran during ten hours without a problem.", expect: "fail" },
    ],
  }),
  drill("prep-during-for", 3, {
    category: "collab", topic: "Trip to Vietnam", topicKo: "베트남 출장", level: "B1", difficulty: 4, skills: ["verb-prep"],
    contextKo: "오랜만에 만난 동료가 요즘 왜 안 보였냐고 묻습니다.",
    promptKo: "지난달에 베트남에 2주 동안 있었어요.",
    segments: ["베트남에 있었어요", "지난달에 2주 동안"],
    reference: "I was in Vietnam for two weeks last month.",
    accepted: ["Last month, I was in Vietnam for two weeks.", "I stayed in Vietnam for two weeks last month.", "I was in Vietnam for 2 weeks last month."],
    meaning: [
      { id: "vietnam", en: "in Vietnam", ko: "베트남에", any: ["vietnam"], critical: true },
      { id: "two-weeks", en: "for two weeks", ko: "2주 동안", any: ["two|2 week"], critical: true },
      { id: "last-month", en: "last month", ko: "지난달", any: ["last month"] },
    ],
    pitfalls: [
      { id: "during-number", pattern: "during two|2", category: "preposition", severity: "major", fix: "for two", messageKo: "숫자로 된 기간은 for입니다: for two weeks.", skill: "verb-prep" },
    ],
    hints: { pattern: "be in + 장소 + for + 기간", skeleton: "I was in Vietnam ____ two weeks last month.", partial: "I was in Vietnam …" },
    explanationKo: "'2주 동안'은 for two weeks입니다. during은 during my trip처럼 기간의 이름 앞에 씁니다.",
    probes: [
      { answer: "I spent two weeks in Vietnam last month.", expect: "pass" },
      { answer: "I was in Vietnam during two weeks last month.", expect: "fail" },
    ],
  }),
  drill("prep-during-for", 4, {
    category: "collab", topic: "Reading on the Train", topicKo: "기차에서 보고서", level: "B1", difficulty: 5, skills: ["time-clause", "verb-prep"],
    contextKo: "회의 전에 동료가 보고서 읽을 시간이 있었냐고 묻습니다.",
    promptKo: "기차 타고 오는 동안 보고서를 읽었어요.",
    segments: ["보고서를 읽었어요", "기차 타고 오는 동안"],
    reference: "I read the report while I was on the train.",
    accepted: ["I read the report during the train ride.", "I read the report on the train.", "While I was on the train, I read the report."],
    meaning: [
      { id: "read", en: "read the report", ko: "보고서를 읽었다", any: ["read|check|=went ... report"], critical: true },
      { id: "train", en: "while I was on the train", ko: "기차 타고 오는 동안", any: ["while|during|on ... train"], critical: true },
    ],
    pitfalls: [
      { id: "during-clause", pattern: "during i|we =was|=were", category: "sentence-structure", severity: "major", fix: "while I was", messageKo: "during 뒤에는 명사만 옵니다. '주어 + 동사'가 오면 while입니다.", skill: "time-clause" },
    ],
    hints: { pattern: "while + 주어 + 동사 / during + 명사", skeleton: "I read the report ____ I was on the train.", partial: "I read the report …" },
    explanationKo: "뒤에 문장(I was on the train)이 오면 while, 명사(the train ride)가 오면 during입니다.",
    probes: [
      { answer: "I read the whole report while I was on the train.", expect: "pass" },
      { answer: "I read the report during I was on the train.", expect: "fail" },
    ],
  }),
  drill("prep-during-for", 5, {
    category: "pilot", topic: "Temperature Spike", topicKo: "테스트 중 온도 상승", level: "B2", difficulty: 6, skills: ["verb-prep"],
    contextKo: "파일럿 테스트 결과 보고에서 이상 상황을 설명합니다.",
    promptKo: "테스트 중에 온도가 10분 정도 올라갔지만, 그다음엔 안정적이었어요.",
    segments: ["테스트 중에 온도가 올라갔어요", "10분 정도", "하지만 그다음엔 안정적이었어요"],
    reference: "During the test, the temperature went up for about ten minutes, but then it was stable.",
    accepted: [
      "During the test, the temperature went up for about ten minutes. Then it was stable.",
      "The temperature went up for about ten minutes during the test, but then it was stable.",
      "During the test, the temperature rose for about 10 minutes, but then it stayed stable.",
    ],
    meaning: [
      { id: "during-test", en: "during the test", ko: "테스트 중에", any: ["during ... test|run|trial"], critical: true },
      { id: "temp-up", en: "the temperature went up", ko: "온도가 올라갔다", any: ["temperature ... up|rise|=rose|increase|jump"], critical: true },
      { id: "for-ten", en: "for about ten minutes", ko: "10분 정도", any: ["for ... ten|10 minute"], critical: true },
      { id: "stable", en: "then it was stable", ko: "그다음엔 안정적이었다", any: ["stable|steady|normal"], critical: true },
    ],
    pitfalls: [
      { id: "during-number", pattern: "during about|ten|10", category: "preposition", severity: "major", fix: "for about", messageKo: "숫자로 된 기간(about ten minutes)은 for입니다.", skill: "verb-prep" },
    ],
    hints: { pattern: "During + 행사, … for + 기간, but …", skeleton: "____ the test, the temperature went up ____ about ten minutes, but then it was stable.", partial: "During the test, the temperature went up …" },
    explanationKo: "같은 문장에 '동안'이 두 번 나옵니다. 행사 이름(the test)은 during, 숫자 길이(ten minutes)는 for입니다.",
    probes: [
      { answer: "During the test, the temperature increased for about ten minutes, but then it stayed stable.", expect: "pass" },
      { answer: "During the test, the temperature went up during about ten minutes, but then it was stable.", expect: "fail" },
    ],
  }),

  /* ───────── from vs since ───────── */
  drill("prep-from-since", 1, {
    category: "collab", topic: "Living Here", topicKo: "거주 기간", level: "B1", difficulty: 3, skills: ["present-perfect", "verb-prep"],
    contextKo: "새로 온 동료가 이 도시에 언제부터 살았냐고 묻습니다.",
    promptKo: "저는 2020년부터 여기 살고 있어요.",
    segments: ["여기 살고 있어요", "2020년부터"],
    reference: "I've lived here since 2020.",
    accepted: ["I have lived here since 2020.", "I've been living here since 2020.", "I've lived in this city since 2020."],
    meaning: [
      { id: "live", en: "I've lived", ko: "살고 있다", any: ["live"], critical: true },
      { id: "since", en: "since 2020", ko: "2020년부터", any: ["since 2020"], critical: true },
    ],
    pitfalls: [
      { id: "present-since", pattern: "re:^i (live|lived) (here|in this city) since", category: "tense", severity: "major", fix: "I've lived here since", messageKo: "since(그때부터 지금까지)는 현재완료와 함께 씁니다: I've lived here since 2020.", skill: "present-perfect" },
      { id: "from-past", pattern: "from 2020", category: "preposition", severity: "major", fix: "since 2020", messageKo: "과거부터 지금까지 계속이면 since입니다: since 2020.", skill: "present-perfect" },
    ],
    hints: { pattern: "have + p.p. + since + 과거 시점", skeleton: "I've ____ here ____ 2020.", partial: "I've lived here …" },
    explanationKo: "since는 '과거 그때부터 지금까지'라서 현재완료(have lived)와 짝입니다. I live here since는 틀립니다.",
    probes: [
      { answer: "I have been living here since 2020.", expect: "pass" },
      { answer: "I live here since 2020.", expect: "fail" },
    ],
  }),
  drill("prep-from-since", 2, {
    category: "collab", topic: "New Form", topicKo: "새 양식 사용", level: "B1", difficulty: 4, skills: ["verb-prep"],
    contextKo: "팀 공지에서 새 작업 양식을 안내합니다.",
    promptKo: "내일부터 새 양식을 써 주세요.",
    segments: ["새 양식을 써 주세요", "내일부터"],
    reference: "Please use the new form from tomorrow.",
    accepted: ["From tomorrow, please use the new form.", "Please start using the new form from tomorrow.", "Please use the new form starting tomorrow."],
    meaning: [
      { id: "use", en: "use", ko: "쓰다", any: ["use|=using"], critical: true },
      { id: "form", en: "the new form", ko: "새 양식", any: ["form|template|sheet"], critical: true },
      { id: "from-tomorrow", en: "from tomorrow", ko: "내일부터", any: ["from|starting tomorrow"], critical: true },
    ],
    pitfalls: [
      { id: "since-future", pattern: "since tomorrow", category: "preposition", severity: "major", fix: "from tomorrow", messageKo: "앞으로의 시작점은 since가 아니라 from입니다: from tomorrow.", skill: "verb-prep" },
    ],
    hints: { pattern: "from + 미래 시작점", skeleton: "Please use the new form ____ tomorrow.", partial: "Please use the new form …" },
    explanationKo: "미래의 시작점은 from입니다. since는 과거부터 지금까지 계속될 때만 씁니다.",
    probes: [
      { answer: "Please use the new form from tomorrow on.", expect: "pass" },
      { answer: "Please use the new form since tomorrow.", expect: "fail" },
    ],
  }),
  drill("prep-from-since", 3, {
    category: "operation", topic: "Noisy Pump", topicKo: "펌프 소음", level: "B1", difficulty: 4, skills: ["present-perfect", "verb-prep"],
    contextKo: "정비팀에 펌프 상태를 알립니다.",
    promptKo: "펌프가 월요일부터 계속 시끄러워요.",
    segments: ["펌프가 계속 시끄러워요", "월요일부터"],
    reference: "The pump has been noisy since Monday.",
    accepted: ["The pump has been making noise since Monday.", "Since Monday, the pump has been noisy.", "The pump has been very noisy since Monday."],
    meaning: [
      { id: "pump", en: "the pump", ko: "펌프", any: ["pump"], critical: true },
      { id: "noisy", en: "noisy", ko: "시끄럽다", any: ["noisy|noise|loud"], critical: true },
      { id: "since", en: "since Monday", ko: "월요일부터", any: ["since monday"], critical: true },
    ],
    pitfalls: [
      { id: "is-from", pattern: "=is noisy|loud from|since", category: "tense", severity: "major", fix: "has been noisy since", messageKo: "지금까지 계속되는 상태는 현재완료입니다: has been noisy since Monday.", skill: "present-perfect" },
    ],
    hints: { pattern: "has been + 형용사 + since + 시점", skeleton: "The pump ____ ____ noisy since Monday.", partial: "The pump has been …" },
    explanationKo: "월요일부터 지금까지 계속이면 has been + since입니다. is noisy from Monday는 틀립니다.",
    probes: [
      { answer: "The pump has been really noisy since Monday.", expect: "pass" },
      { answer: "The pump is noisy from Monday.", expect: "fail" },
    ],
  }),
  drill("prep-from-since", 4, {
    category: "business", topic: "New Supplier", topicKo: "공급업체 변경", level: "B1", difficulty: 5, skills: ["verb-prep", "future-plan"],
    contextKo: "구매 회의에서 다음 달 변경 사항을 공유합니다.",
    promptKo: "다음 달부터 새 공급업체를 쓸 거예요.",
    segments: ["새 공급업체를 쓸 거예요", "다음 달부터"],
    reference: "We'll use the new supplier from next month.",
    accepted: ["From next month, we'll use the new supplier.", "We will use the new supplier from next month.", "We'll start using the new supplier next month."],
    meaning: [
      { id: "use", en: "use", ko: "쓰다", any: ["use|=using|=switch|=change|work"], critical: true },
      { id: "supplier", en: "the new supplier", ko: "새 공급업체", any: ["supplier|vendor"], critical: true },
      { id: "next-month", en: "from next month", ko: "다음 달부터", any: ["next month"], critical: true },
    ],
    pitfalls: [
      { id: "since-future", pattern: "since next", category: "preposition", severity: "major", fix: "from next", messageKo: "미래의 시작점은 from입니다: from next month.", skill: "verb-prep" },
    ],
    hints: { pattern: "will + 동사 + from + 미래 시점", skeleton: "We'll use the new supplier ____ next month.", partial: "We'll use the new supplier …" },
    explanationKo: "'다음 달부터'는 from next month(또는 starting next month)입니다. since는 과거 시점에만 씁니다.",
    probes: [
      { answer: "We're going to use the new supplier from next month.", expect: "pass" },
      { answer: "We'll use the new supplier since next month.", expect: "fail" },
    ],
  }),
  drill("prep-from-since", 5, {
    category: "business", topic: "No Word from Vendor", topicKo: "업체 무응답", level: "B2", difficulty: 6, skills: ["present-perfect", "verb-prep"],
    contextKo: "주간 회의에서 장비 업체와의 연락 상황을 보고합니다.",
    promptKo: "지난 금요일부터 업체 연락이 없어서, 오늘 오후에 전화해 볼게요.",
    segments: ["업체에서 연락이 없어요", "지난 금요일부터", "그래서 오늘 오후에 전화할게요"],
    reference: "We haven't heard from the vendor since last Friday, so I'll call them this afternoon.",
    accepted: [
      "We haven't heard from the vendor since last Friday. I'll call them this afternoon.",
      "We have not heard from the vendor since last Friday, so I will call them this afternoon.",
      "We haven't heard anything from the vendor since last Friday, so I'll call them this afternoon.",
    ],
    meaning: [
      { id: "not-heard", en: "haven't heard from", ko: "연락이 없다", any: ["not ... =heard|hear", "no ... news|reply|answer"], critical: true },
      { id: "vendor", en: "the vendor", ko: "업체", any: ["vendor|supplier"] },
      { id: "since", en: "since last Friday", ko: "지난 금요일부터", any: ["since ... friday"], critical: true },
      { id: "call", en: "I'll call them this afternoon", ko: "오늘 오후에 전화하겠다", any: ["call|phone|contact ... afternoon", "afternoon"], critical: true },
    ],
    pitfalls: [
      { id: "from-past", pattern: "from last friday", category: "preposition", severity: "major", fix: "since last Friday", messageKo: "과거부터 지금까지 계속이면 since입니다: since last Friday.", skill: "present-perfect" },
    ],
    hints: { pattern: "haven't + p.p. + since + 과거 시점, so …", skeleton: "We haven't heard from the vendor ____ last Friday, so I'll call them this afternoon.", partial: "We haven't heard from the vendor since …" },
    explanationKo: "지난 금요일부터 지금까지 소식이 없는 상태는 haven't heard + since입니다. 이어서 so로 할 일을 붙입니다.",
    probes: [
      { answer: "We haven't heard back from the vendor since last Friday, so I'll call them this afternoon.", expect: "pass" },
      { answer: "We didn't hear from the vendor from last Friday, so I'll call them this afternoon.", expect: "fail" },
    ],
  }),

  /* ───────── verb + preposition sets ───────── */
  drill("prep-verb-sets", 1, {
    category: "business", topic: "It Depends", topicKo: "가격에 달림", level: "A2", difficulty: 2, skills: ["verb-prep"],
    contextKo: "고객이 업그레이드를 할 거냐고 묻습니다.",
    promptKo: "그건 가격에 달려 있어요.",
    segments: ["달려 있어요", "가격에"],
    reference: "It depends on the price.",
    accepted: ["That depends on the price.", "It depends on the cost.", "It all depends on the price."],
    meaning: [
      { id: "depend", en: "depends", ko: "달려 있다", any: ["depend"], critical: true },
      { id: "on-price", en: "on the price", ko: "가격에", any: ["on ... price|cost"], critical: true },
    ],
    pitfalls: [
      { id: "depend-of", pattern: "depend of|from|to|at|in", category: "preposition", severity: "major", fix: "depends on", messageKo: "depend는 on과 짝입니다: depends on the price.", skill: "verb-prep" },
    ],
    hints: { pattern: "depend + on + 명사", skeleton: "It depends ____ the price.", partial: "It depends …" },
    explanationKo: "depend on은 한 덩어리로 외웁니다. 한국어 '~에'를 그대로 옮겨 depend of/in으로 말하지 않습니다.",
    probes: [
      { answer: "Well, it depends on the price.", expect: "pass" },
      { answer: "It depends of the price.", expect: "fail" },
    ],
  }),
  drill("prep-verb-sets", 2, {
    category: "process", topic: "Site Data", topicKo: "현장 데이터 대기", level: "B1", difficulty: 3, skills: ["verb-prep", "progressive"],
    contextKo: "고객이 HMB가 왜 아직 안 끝났냐고 묻습니다.",
    promptKo: "아직 현장 데이터를 기다리고 있어요.",
    segments: ["아직 기다리고 있어요", "현장 데이터를"],
    reference: "We're still waiting for the data from the site.",
    accepted: ["We are still waiting for the data from the site.", "We're still waiting for the site data.", "We're still waiting for data from the site."],
    meaning: [
      { id: "wait", en: "still waiting", ko: "아직 기다리고 있다", any: ["wait"], critical: true },
      { id: "wait-for", en: "waiting for", ko: "~을 기다리다", any: ["wait for"], critical: true },
      { id: "data", en: "the data", ko: "데이터", any: ["data"], critical: true },
      { id: "site", en: "from the site", ko: "현장", any: ["site|plant"] },
    ],
    pitfalls: [
      { id: "wait-no-for", pattern: "=waiting the|data", category: "preposition", severity: "major", fix: "waiting for the", messageKo: "wait 뒤에 기다리는 대상이 오면 for가 필요합니다: waiting for the data.", skill: "verb-prep" },
    ],
    hints: { pattern: "be waiting + for + 명사", skeleton: "We're still waiting ____ the data from the site.", partial: "We're still waiting …" },
    explanationKo: "wait for는 한 덩어리입니다. '데이터를 기다린다'의 '를'을 생각해서 for를 빼면 틀립니다.",
    probes: [
      { answer: "We're still waiting for the data from the plant.", expect: "pass" },
      { answer: "We're still waiting the data from the site.", expect: "fail" },
    ],
  }),
  drill("prep-verb-sets", 3, {
    category: "meeting", topic: "Agreeing", topicKo: "동의 표현", level: "B1", difficulty: 4, skills: ["verb-prep", "opinion"],
    contextKo: "회의에서 사리가 테스트를 한 번 더 하자고 제안했습니다.",
    promptKo: "이 부분은 사리 말에 동의해요.",
    segments: ["사리 말에 동의해요", "이 부분은"],
    reference: "I agree with Sari on this point.",
    accepted: ["On this point, I agree with Sari.", "I agree with Sari about this point.", "I agree with what Sari said on this point."],
    meaning: [
      { id: "agree", en: "I agree", ko: "동의한다", any: ["agree"], critical: true },
      { id: "with-sari", en: "with Sari", ko: "사리에게", any: ["with ... sari"], critical: true },
      { id: "point", en: "on this point", ko: "이 부분", any: ["point|issue|this"] },
    ],
    pitfalls: [
      { id: "agree-no-with", pattern: "agree to? sari", category: "preposition", severity: "major", fix: "agree with Sari", messageKo: "사람·의견에 동의할 때는 agree with입니다: agree with Sari.", skill: "verb-prep" },
    ],
    hints: { pattern: "agree + with + 사람 + on + 안건", skeleton: "I agree ____ Sari ____ this point.", partial: "I agree with Sari …" },
    explanationKo: "사람이나 의견에는 agree with, 안건·조건에 합의하면 agree on입니다.",
    probes: [
      { answer: "I totally agree with Sari on this point.", expect: "pass" },
      { answer: "I agree Sari on this point.", expect: "fail" },
    ],
  }),
  drill("prep-verb-sets", 4, {
    category: "collab", topic: "Reply Today", topicKo: "메일 답장 부탁", level: "B1", difficulty: 4, skills: ["verb-prep", "polite-request"],
    contextKo: "고객 메일에 답이 늦어지고 있어 동료에게 부탁합니다.",
    promptKo: "오늘 그분 메일에 답장해 줄래요?",
    segments: ["답장해 줄래요", "오늘 그분 메일에"],
    reference: "Can you reply to his email today?",
    accepted: ["Could you reply to his email today?", "Can you answer his email today?", "Can you please reply to his email today?"],
    meaning: [
      { id: "reply", en: "reply to", ko: "답장하다", any: ["reply|answer|respond"], critical: true },
      { id: "email", en: "his email", ko: "그의 메일", any: ["email|mail|message"], critical: true },
      { id: "today", en: "today", ko: "오늘", any: ["today"] },
    ],
    pitfalls: [
      { id: "reply-no-to", pattern: "reply|respond his|the|her", category: "preposition", severity: "major", fix: "reply to his", messageKo: "reply, respond 뒤에 대상이 오면 to가 필요합니다: reply to his email. answer는 to 없이 씁니다.", skill: "verb-prep" },
    ],
    hints: { pattern: "reply + to + 명사", skeleton: "Can you reply ____ his email today?", partial: "Can you reply …" },
    explanationKo: "reply와 respond는 to와 짝이고, answer는 바로 목적어를 받습니다: reply to his email / answer his email.",
    probes: [
      { answer: "Could you respond to his email today?", expect: "pass" },
      { answer: "Can you reply his email today?", expect: "fail" },
    ],
  }),
  drill("prep-verb-sets", 5, {
    category: "process", topic: "Dryer Sizing", topicKo: "건조기 사이징 조건", level: "B2", difficulty: 6, skills: ["verb-prep", "cause-effect"],
    contextKo: "Pre-FEED 회의에서 건조기 사이징이 왜 늦어지는지 설명합니다.",
    promptKo: "건조기 크기는 투입량에 달려 있어서, 고객한테 최종 숫자를 받아야 해요.",
    segments: ["건조기 크기는 투입량에 달려 있어요", "그래서 고객한테 최종 숫자를 받아야 해요"],
    reference: "The dryer size depends on the feed rate, so we need the final number from the client.",
    accepted: [
      "The dryer size depends on the feed rate. So we need the final number from the client.",
      "The size of the dryer depends on the feed rate, so we need the final number from the client.",
      "The dryer size depends on the feed rate, so we need to get the final number from the client.",
    ],
    meaning: [
      { id: "size", en: "the dryer size", ko: "건조기 크기", any: ["dryer|drier ... size", "size ... dryer|drier"], critical: true },
      { id: "depends-on", en: "depends on", ko: "달려 있다", any: ["depend on"], critical: true },
      { id: "feed-rate", en: "the feed rate", ko: "투입량", any: ["feed|capacity|throughput"], term: true },
      { id: "need-number", en: "need the final number", ko: "최종 숫자가 필요하다", any: ["need ... number|figure|value|data"], critical: true },
      { id: "client", en: "from the client", ko: "고객한테", any: ["client|customer"] },
    ],
    pitfalls: [
      { id: "depend-of", pattern: "depend of|from|to|at|in", category: "preposition", severity: "major", fix: "depends on", messageKo: "depend는 on과 짝입니다: depends on the feed rate.", skill: "verb-prep" },
    ],
    hints: { pattern: "A depends on B, so we need …", skeleton: "The dryer size depends ____ the feed rate, so we need the final number ____ the client.", partial: "The dryer size depends on the feed rate, …" },
    explanationKo: "depend on으로 조건을 먼저 말하고, so로 필요한 것을 이어 붙입니다. 받는 출처는 from the client입니다.",
    probes: [
      { answer: "The dryer size depends on the feed rate, so we need the final figure from the client.", expect: "pass" },
      { answer: "The dryer size depends of the feed rate, so we need the final number from the client.", expect: "fail" },
    ],
  }),
];
