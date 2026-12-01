import type { Question } from "../../core/types";

/** One practice question for an article pattern: id "pt-<pattern>-<n>", sentence mode. */
const drill = (pattern: string, n: number, q: Omit<Question, "id" | "mode" | "pattern">): Question => ({ id: `pt-${pattern}-${n}`, mode: "sentence", pattern, ...q });

/** Practice for the "article" sentence patterns (engflow/content/patterns/data/article.ts); each question's `pattern` names its pattern. */
export const PATTERN_ARTICLE_DRILLS: Question[] = [
  /* ───────── a vs an ───────── */
  drill("art-a-an", 1, {
    category: "pilot", topic: "Test Duration", topicKo: "테스트 소요 시간", level: "A2", difficulty: 2, skills: ["articles"],
    contextKo: "고객이 테스트가 얼마나 걸리냐고 묻습니다.",
    promptKo: "테스트는 한 시간 정도 걸려요.",
    segments: ["테스트는 걸려요", "한 시간 정도"],
    reference: "The test takes about an hour.",
    accepted: ["The test takes around an hour.", "It takes about an hour to do the test.", "The test will take about an hour."],
    meaning: [
      { id: "test", en: "the test", ko: "테스트", any: ["test|trial|run"] },
      { id: "take", en: "takes", ko: "걸린다", any: ["take|=took|last"], critical: true },
      { id: "an-hour", en: "an hour", ko: "한 시간", any: ["an|one hour"], critical: true },
    ],
    pitfalls: [
      { id: "a-hour", pattern: "=a hour", category: "article", severity: "major", fix: "an hour", messageKo: "hour의 h는 소리가 나지 않아 '아워'로 시작합니다. 모음 소리 앞이라 an hour입니다.", skill: "articles" },
    ],
    hints: { pattern: "an + 모음 소리 단어", skeleton: "The test takes about ____ hour.", partial: "The test takes about …" },
    explanationKo: "a/an은 글자가 아니라 소리로 고릅니다. hour는 '아워'로 시작하는 모음 소리라서 an hour입니다.",
    probes: [
      { answer: "The test takes about one hour.", expect: "pass" },
      { answer: "The test takes about a hour.", expect: "fail" },
    ],
  }),
  drill("art-a-an", 2, {
    category: "collab", topic: "Introducing a Colleague", topicKo: "동료 소개", level: "A2", difficulty: 3, skills: ["articles"],
    contextKo: "새로 온 사람을 팀원에게 소개합니다.",
    promptKo: "그는 말레이시아에서 온 엔지니어예요.",
    segments: ["그는 엔지니어예요", "말레이시아에서 온"],
    reference: "He's an engineer from Malaysia.",
    accepted: ["He is an engineer from Malaysia.", "He's an engineer who comes from Malaysia.", "He's a Malaysian engineer."],
    meaning: [
      { id: "engineer", en: "an engineer", ko: "엔지니어", any: ["engineer"], critical: true },
      { id: "malaysia", en: "from Malaysia", ko: "말레이시아에서 온", any: ["malaysia|malaysian"], critical: true },
    ],
    pitfalls: [
      { id: "a-engineer", pattern: "=a engineer", category: "article", severity: "major", fix: "an engineer", messageKo: "engineer는 '엔' 모음 소리로 시작해서 an engineer입니다.", skill: "articles" },
      { id: "no-article", pattern: "is engineer", category: "article", severity: "major", fix: "is an engineer", messageKo: "직업 앞에는 a/an이 필요합니다: He's an engineer.", skill: "articles" },
    ],
    hints: { pattern: "He's + an + 모음 소리 직업", skeleton: "He's ____ engineer from Malaysia.", partial: "He's an …" },
    explanationKo: "직업 앞에는 a/an을 붙이고, engineer처럼 모음 소리로 시작하면 an입니다.",
    probes: [
      { answer: "He's an engineer from Kuala Lumpur, Malaysia.", expect: "pass" },
      { answer: "He's a engineer from Malaysia.", expect: "fail" },
    ],
  }),
  drill("art-a-an", 3, {
    category: "collab", topic: "Family Talk", topicKo: "가족 이야기", level: "B1", difficulty: 3, skills: ["articles"],
    contextKo: "저녁 식사 자리에서 고객이 가족에 대해 묻습니다.",
    promptKo: "제 딸은 대학생이에요.",
    segments: ["제 딸은", "대학생이에요"],
    reference: "My daughter is a university student.",
    accepted: ["My daughter is a college student.", "My daughter is a student at university.", "My daughter is in university."],
    meaning: [
      { id: "daughter", en: "my daughter", ko: "제 딸", any: ["daughter"], critical: true },
      { id: "student", en: "a university student", ko: "대학생", any: ["university|college|student"], critical: true },
    ],
    pitfalls: [
      { id: "an-university", pattern: "=an university", category: "article", severity: "major", fix: "a university", messageKo: "university는 글자는 u지만 '유' 소리로 시작해서 a university입니다.", skill: "articles" },
    ],
    hints: { pattern: "a + '유' 소리 단어 (university, user)", skeleton: "My daughter is ____ university student.", partial: "My daughter is a …" },
    explanationKo: "university, user, European처럼 '유' 소리로 시작하는 단어는 자음 소리라 a를 씁니다.",
    probes: [
      { answer: "My daughter is a university student in Seoul.", expect: "pass" },
      { answer: "My daughter is an university student.", expect: "fail" },
    ],
  }),
  drill("art-a-an", 4, {
    category: "process", topic: "Chemical Data Sheet", topicKo: "MSDS 요청", level: "B1", difficulty: 4, skills: ["articles", "polite-request"],
    contextKo: "세척용 약품을 검토하면서 업체에 자료를 요청합니다.",
    promptKo: "이 약품 MSDS 하나 보내 줄래요?",
    segments: ["보내 줄래요", "이 약품 MSDS 하나를"],
    reference: "Can you send me an MSDS for this chemical?",
    accepted: ["Could you send me an MSDS for this chemical?", "Can you send me the MSDS for this chemical?", "Can you send an MSDS for this chemical to me?"],
    meaning: [
      { id: "send", en: "send me", ko: "보내 주다", any: ["send|email|share"], critical: true },
      { id: "msds", en: "an MSDS", ko: "MSDS", any: ["msds|sds"], term: true, critical: true },
      { id: "chemical", en: "this chemical", ko: "이 약품", any: ["chemical|product"] },
    ],
    pitfalls: [
      { id: "a-msds", pattern: "=a msds", category: "article", severity: "major", fix: "an MSDS", messageKo: "약어는 읽는 소리로 고릅니다. MSDS는 '엠'으로 시작하는 모음 소리라서 an MSDS입니다.", skill: "articles" },
    ],
    hints: { pattern: "an + 모음 소리로 읽는 약어 (an MSDS, an FAT)", skeleton: "Can you send me ____ MSDS for this chemical?", partial: "Can you send me an …" },
    explanationKo: "약어는 글자를 읽는 소리로 a/an을 정합니다. M은 '엠'이라 an MSDS, P는 '피'라 a PFD입니다.",
    probes: [
      { answer: "Could you please send me an MSDS for this chemical?", expect: "pass" },
      { answer: "Can you send me a MSDS for this chemical?", expect: "fail" },
    ],
  }),
  drill("art-a-an", 5, {
    category: "operation", topic: "Strange Noise", topicKo: "이상한 소리", level: "B2", difficulty: 6, skills: ["articles", "cause-effect"],
    contextKo: "아침 회의에서 어제 건조기를 세운 이유를 설명합니다.",
    promptKo: "건조기에서 이상한 소리가 나서 한 시간 동안 세웠어요.",
    segments: ["건조기에서 이상한 소리가 났어요", "그래서 한 시간 동안 세웠어요"],
    reference: "We heard an unusual noise in the dryer, so we stopped it for an hour.",
    accepted: [
      "We heard an unusual noise in the dryer. So we stopped it for an hour.",
      "We heard a strange noise in the dryer, so we stopped it for an hour.",
      "There was an unusual noise in the dryer, so we stopped it for an hour.",
    ],
    meaning: [
      { id: "noise", en: "an unusual noise", ko: "이상한 소리", any: ["noise|sound"], critical: true },
      { id: "dryer", en: "in the dryer", ko: "건조기에서", any: ["dryer|drier"], term: true },
      { id: "stopped", en: "stopped it", ko: "세웠다", any: ["stop|shut"], critical: true },
      { id: "an-hour", en: "for an hour", ko: "한 시간 동안", any: ["an|one hour"], critical: true },
    ],
    pitfalls: [
      { id: "a-unusual", pattern: "=a unusual", category: "article", severity: "major", fix: "an unusual", messageKo: "unusual은 '언' 모음 소리로 시작해서 an unusual입니다.", skill: "articles" },
      { id: "a-hour", pattern: "=a hour", category: "article", severity: "major", fix: "an hour", messageKo: "hour는 '아워' 모음 소리라서 an hour입니다.", skill: "articles" },
    ],
    hints: { pattern: "an + 모음 소리 … so … for an hour", skeleton: "We heard ____ unusual noise in the dryer, so we stopped it for ____ hour.", partial: "We heard an unusual noise in the dryer, …" },
    explanationKo: "형용사가 명사 앞에 오면 그 형용사의 첫 소리로 a/an을 고릅니다: an unusual noise, a strange noise.",
    probes: [
      { answer: "We heard an unusual noise in the dryer, so we shut it down for an hour.", expect: "pass" },
      { answer: "We heard a unusual noise in the dryer, so we stopped it for a hour.", expect: "fail" },
    ],
  }),

  /* ───────── a first, then the ───────── */
  drill("art-first-the", 1, {
    category: "operation", topic: "Small Leak", topicKo: "작은 누출", level: "A2", difficulty: 3, skills: ["articles"],
    contextKo: "점검 결과를 동료에게 짧게 말합니다.",
    promptKo: "작은 누출을 봤는데, 그 누출은 멈췄어요.",
    segments: ["작은 누출을 봤어요", "하지만 그 누출은 멈췄어요"],
    reference: "I saw a small leak, but the leak stopped.",
    accepted: ["I saw a small leak, but it stopped.", "I saw a small leak. But the leak stopped.", "I found a small leak, but the leak stopped."],
    meaning: [
      { id: "saw", en: "I saw", ko: "봤다", any: ["=saw|see|=found|find|notice"], critical: true },
      { id: "a-leak", en: "a small leak", ko: "작은 누출", any: ["a small? leak"], critical: true },
      { id: "stopped", en: "stopped", ko: "멈췄다", any: ["stop"], critical: true },
    ],
    pitfalls: [
      { id: "no-a", pattern: "=saw|=found|=noticed small leak", category: "article", severity: "major", fix: "saw a small leak", messageKo: "처음 말하는 셀 수 있는 명사에는 a가 필요합니다: a small leak.", skill: "articles" },
    ],
    hints: { pattern: "처음: a + 명사 → 다시: the + 명사", skeleton: "I saw ____ small leak, but ____ leak stopped.", partial: "I saw a small leak, …" },
    explanationKo: "처음 꺼내는 것은 a small leak, 같은 것을 다시 가리키면 the leak(또는 it)입니다.",
    probes: [
      { answer: "I noticed a small leak, but the leak stopped.", expect: "pass" },
      { answer: "I saw small leak, but the leak stopped.", expect: "fail" },
    ],
  }),
  drill("art-first-the", 2, {
    category: "operation", topic: "Pump Seal", topicKo: "펌프 씰 문제", level: "B1", difficulty: 4, skills: ["articles"],
    contextKo: "정비 담당자에게 펌프 상태를 설명합니다.",
    promptKo: "펌프에 문제가 있는데, 문제는 씰이에요.",
    segments: ["펌프에 문제가 있어요", "문제는 씰이에요"],
    reference: "There's a problem with the pump. The problem is the seal.",
    accepted: ["There is a problem with the pump. The problem is the seal.", "There's a problem with the pump, and the problem is the seal.", "There's a problem with the pump. It's the seal."],
    meaning: [
      { id: "a-problem", en: "a problem", ko: "문제가 있다", any: ["a problem|issue", "an issue"], critical: true },
      { id: "pump", en: "with the pump", ko: "펌프에", any: ["pump"] },
      { id: "seal", en: "the seal", ko: "씰", any: ["seal"], critical: true },
    ],
    pitfalls: [
      { id: "there-is-the", pattern: "is the problem|issue with", category: "article", severity: "major", fix: "is a problem with", messageKo: "처음 꺼내는 문제는 a problem입니다. There is 뒤에는 보통 a/an이 옵니다.", skill: "articles" },
      { id: "no-article", pattern: "is problem with", category: "article", severity: "major", fix: "is a problem with", messageKo: "problem은 셀 수 있는 명사라서 a가 필요합니다.", skill: "articles" },
    ],
    hints: { pattern: "There's a + 명사. The + 명사 is …", skeleton: "There's ____ problem with the pump. ____ problem is the seal.", partial: "There's a problem with the pump. …" },
    explanationKo: "처음 말할 때는 a problem, 바로 다음 문장에서 같은 문제를 가리키면 the problem입니다.",
    probes: [
      { answer: "There's an issue with the pump. The problem is the seal.", expect: "pass" },
      { answer: "There is the problem with the pump. The problem is the seal.", expect: "fail" },
    ],
  }),
  drill("art-first-the", 3, {
    category: "pilot", topic: "Vendor Sample", topicKo: "업체 샘플 테스트", level: "B1", difficulty: 4, skills: ["articles"],
    contextKo: "업체 샘플을 어떻게 처리했는지 팀장에게 보고합니다.",
    promptKo: "그쪽에서 샘플을 보내 줘서 어제 그 샘플을 테스트했어요.",
    segments: ["그쪽에서 샘플을 보내 줬어요", "그리고 어제 그 샘플을 테스트했어요"],
    reference: "They sent us a sample, and we tested the sample yesterday.",
    accepted: ["They sent us a sample. We tested the sample yesterday.", "They sent us a sample, and we tested it yesterday.", "They sent a sample to us, and we tested the sample yesterday."],
    meaning: [
      { id: "sent", en: "sent us", ko: "보내 줬다", any: ["=sent|send|=gave"], critical: true },
      { id: "a-sample", en: "a sample", ko: "샘플", any: ["a ... sample"], critical: true },
      { id: "tested", en: "we tested", ko: "테스트했다", any: ["test|check|analyze|analyse"], critical: true },
      { id: "yesterday", en: "yesterday", ko: "어제", any: ["yesterday"] },
    ],
    pitfalls: [
      { id: "no-a", pattern: "us sample", category: "article", severity: "major", fix: "us a sample", messageKo: "처음 말하는 sample에는 a가 필요합니다: sent us a sample.", skill: "articles" },
      { id: "a-again", pattern: "tested a sample", category: "article", severity: "major", fix: "tested the sample", messageKo: "이미 말한 그 샘플은 the sample(또는 it)입니다. a sample은 다른 샘플처럼 들립니다.", skill: "articles" },
    ],
    hints: { pattern: "a + 명사 (처음) …, the + 명사 (다시)", skeleton: "They sent us ____ sample, and we tested ____ sample yesterday.", partial: "They sent us a sample, …" },
    explanationKo: "처음은 a sample, 다시 말할 때는 the sample입니다. 두 번째도 a를 쓰면 '다른 샘플 하나'로 들립니다.",
    probes: [
      { answer: "They sent us a small sample, and we tested the sample yesterday.", expect: "pass" },
      { answer: "They sent us sample, and we tested a sample yesterday.", expect: "fail" },
    ],
  }),
  drill("art-first-the", 4, {
    category: "business", topic: "Meeting with Mr. Tan", topicKo: "탄 씨와의 회의", level: "B1", difficulty: 5, skills: ["articles"],
    contextKo: "출장에서 돌아와 팀장에게 결과를 보고합니다.",
    promptKo: "탄 씨와 회의를 했는데, 그 회의는 잘 됐어요.",
    segments: ["탄 씨와 회의를 했어요", "그리고 회의는 잘 됐어요"],
    reference: "I had a meeting with Mr. Tan, and the meeting went well.",
    accepted: ["I had a meeting with Mr. Tan. The meeting went well.", "I had a meeting with Mr. Tan, and it went well.", "I had a meeting with Mr. Tan, and the meeting went really well."],
    meaning: [
      { id: "a-meeting", en: "a meeting", ko: "회의를 했다", any: ["a meeting"], critical: true },
      { id: "tan", en: "with Mr. Tan", ko: "탄 씨와", any: ["tan"] },
      { id: "went-well", en: "went well", ko: "잘 됐다", any: ["=went|=was ... well|good|great|fine"], critical: true },
    ],
    pitfalls: [
      { id: "no-a", pattern: "had meeting", category: "article", severity: "major", fix: "had a meeting", messageKo: "meeting은 셀 수 있는 명사라서 처음 말할 때 a가 필요합니다: had a meeting.", skill: "articles" },
      { id: "no-the", pattern: "and meeting", category: "article", severity: "major", fix: "and the meeting", messageKo: "다시 말하는 그 회의는 the meeting입니다.", skill: "articles" },
    ],
    hints: { pattern: "had a + 명사 …, and the + 명사 …", skeleton: "I had ____ meeting with Mr. Tan, and ____ meeting went well.", partial: "I had a meeting with Mr. Tan, …" },
    explanationKo: "처음 말하는 회의는 a meeting, 다시 가리키면 the meeting 또는 it입니다. 한국어처럼 관사를 빼면 틀린 문장이 됩니다.",
    probes: [
      { answer: "I had a meeting with Mr. Tan, and the meeting was good.", expect: "pass" },
      { answer: "I had meeting with Mr. Tan, and meeting went well.", expect: "fail" },
    ],
  }),
  drill("art-first-the", 5, {
    category: "process", topic: "New Design", topicKo: "업체 신규 설계", level: "B2", difficulty: 6, skills: ["articles", "comparative"],
    contextKo: "배치 검토 회의에서 업체 제안의 문제점을 말합니다.",
    promptKo: "업체가 새 설계를 제안했는데, 그 설계는 우리가 가진 것보다 공간이 더 필요해요.",
    segments: ["업체가 새 설계를 제안했어요", "하지만 그 설계는 공간이 더 필요해요", "우리가 가진 것보다"],
    reference: "The vendor proposed a new design, but the design needs more space than we have.",
    accepted: [
      "The vendor proposed a new design. But the design needs more space than we have.",
      "The vendor suggested a new design, but the design needs more space than we have.",
      "The vendor proposed a new design, but it needs more space than we have.",
    ],
    meaning: [
      { id: "proposed", en: "proposed", ko: "제안했다", any: ["propose|suggest|offer|=sent"], critical: true },
      { id: "a-design", en: "a new design", ko: "새 설계", any: ["a new design"], critical: true },
      { id: "space", en: "needs more space", ko: "공간이 더 필요하다", any: ["more space|room", "bigger|larger ... space|area"], critical: true },
      { id: "than", en: "than we have", ko: "우리가 가진 것보다", any: ["than|we have"] },
    ],
    pitfalls: [
      { id: "no-a", pattern: "=proposed|=suggested new design", category: "article", severity: "major", fix: "proposed a new design", messageKo: "처음 말하는 design에는 a가 필요합니다: a new design.", skill: "articles" },
      { id: "a-again", pattern: "but a design", category: "article", severity: "major", fix: "but the design", messageKo: "앞에서 말한 그 설계는 the design입니다.", skill: "articles" },
    ],
    hints: { pattern: "a + 명사 …, but the + 명사 …", skeleton: "The vendor proposed ____ new design, but ____ design needs more space than we have.", partial: "The vendor proposed a new design, …" },
    explanationKo: "처음 소개하는 설계는 a new design, but 뒤에서 그 설계를 다시 말하면 the design입니다.",
    probes: [
      { answer: "The vendor proposed a new design, but the design needs more room than we have.", expect: "pass" },
      { answer: "The vendor proposed new design, but a design needs more space than we have.", expect: "fail" },
    ],
  }),

  /* ───────── the: shared / unique ───────── */
  drill("art-the-shared", 1, {
    category: "meeting", topic: "The Report", topicKo: "그 보고서", level: "A2", difficulty: 2, skills: ["articles"],
    contextKo: "회의 전에 같은 팀 동료에게 묻습니다.",
    promptKo: "그 보고서 읽었어요?",
    segments: ["읽었어요", "그 보고서를"],
    reference: "Did you read the report?",
    accepted: ["Have you read the report?", "Did you read the report yet?", "Have you read the report yet?"],
    meaning: [
      { id: "read", en: "read", ko: "읽었다", any: ["read|check|see"], critical: true },
      { id: "the-report", en: "the report", ko: "그 보고서", any: ["the report"], critical: true },
    ],
    pitfalls: [
      { id: "no-the", pattern: "read report", category: "article", severity: "major", fix: "read the report", messageKo: "서로 아는 그 보고서는 the report입니다. 셀 수 있는 단수 명사는 관사 없이 쓰지 않습니다.", skill: "articles" },
    ],
    hints: { pattern: "the + 서로 아는 명사", skeleton: "Did you read ____ report?", partial: "Did you read …" },
    explanationKo: "듣는 사람이 어떤 보고서인지 아는 경우 처음 말해도 the report입니다.",
    probes: [
      { answer: "Did you already read the report?", expect: "pass" },
      { answer: "Did you read report?", expect: "fail" },
    ],
  }),
  drill("art-the-shared", 2, {
    category: "business", topic: "Client Request", topicKo: "고객 요청", level: "B1", difficulty: 3, skills: ["articles"],
    contextKo: "팀 메신저에서 고객 요청을 공유합니다.",
    promptKo: "고객이 금요일까지 데이터를 원해요.",
    segments: ["고객이 데이터를 원해요", "금요일까지"],
    reference: "The client wants the data by Friday.",
    accepted: ["The client needs the data by Friday.", "The client wants to get the data by Friday.", "The client wants the data by this Friday."],
    meaning: [
      { id: "client", en: "the client", ko: "고객", any: ["the client|customer"], critical: true },
      { id: "want", en: "wants", ko: "원한다", any: ["want|need"], critical: true },
      { id: "data", en: "the data", ko: "데이터", any: ["data"], critical: true },
      { id: "friday", en: "by Friday", ko: "금요일까지", any: ["by ... friday"], critical: true },
    ],
    pitfalls: [
      { id: "no-the", pattern: "re:^client\\b", category: "article", severity: "major", fix: "The client", messageKo: "우리 팀이 아는 그 고객은 the client입니다. 단수 명사로 문장을 시작할 때 관사를 빼지 않습니다.", skill: "articles" },
    ],
    hints: { pattern: "The + 명사 + wants the + 명사 …", skeleton: "____ client wants ____ data by Friday.", partial: "The client wants …" },
    explanationKo: "우리 고객, 그 데이터처럼 서로 아는 대상은 the를 붙입니다.",
    probes: [
      { answer: "The client wants the data by Friday at the latest.", expect: "pass" },
      { answer: "Client wants data by Friday.", expect: "fail" },
    ],
  }),
  drill("art-the-shared", 3, {
    category: "operation", topic: "Control Room", topicKo: "컨트롤룸 근무", level: "B1", difficulty: 4, skills: ["articles"],
    contextKo: "오전에 어디 있을 거냐는 질문에 답합니다.",
    promptKo: "오전 내내 컨트롤룸에 있을게요.",
    segments: ["컨트롤룸에 있을게요", "오전 내내"],
    reference: "I'll be in the control room all morning.",
    accepted: ["I will be in the control room all morning.", "I'll be in the control room the whole morning.", "I'll stay in the control room all morning."],
    meaning: [
      { id: "control-room", en: "in the control room", ko: "컨트롤룸에", any: ["the control room"], critical: true },
      { id: "morning", en: "all morning", ko: "오전 내내", any: ["morning"], critical: true },
    ],
    pitfalls: [
      { id: "no-the", pattern: "in|at control room", category: "article", severity: "major", fix: "in the control room", messageKo: "공장 안에 하나뿐인 컨트롤룸은 the control room입니다.", skill: "articles" },
    ],
    hints: { pattern: "in the + 하나뿐인 장소", skeleton: "I'll be in ____ control room all morning.", partial: "I'll be in …" },
    explanationKo: "공장에 하나뿐이라 모두 아는 장소(the control room, the boiler house)는 the를 붙입니다.",
    probes: [
      { answer: "I'll be in the control room for the whole morning.", expect: "pass" },
      { answer: "I'll be in control room all morning.", expect: "fail" },
    ],
  }),
  drill("art-the-shared", 4, {
    category: "collab", topic: "Slow Internet", topicKo: "느린 인터넷", level: "B1", difficulty: 4, skills: ["articles"],
    contextKo: "화상회의 중 화면이 자꾸 멈춰 상대에게 양해를 구합니다.",
    promptKo: "오늘 인터넷이 너무 느려요.",
    segments: ["인터넷이 너무 느려요", "오늘"],
    reference: "The internet is really slow today.",
    accepted: ["The internet is very slow today.", "Today the internet is really slow.", "The internet is so slow today."],
    meaning: [
      { id: "internet", en: "the internet", ko: "인터넷", any: ["the internet|wifi|connection"], critical: true },
      { id: "slow", en: "really slow", ko: "너무 느리다", any: ["slow|bad"], critical: true },
      { id: "today", en: "today", ko: "오늘", any: ["today"] },
    ],
    pitfalls: [
      { id: "no-the", pattern: "re:^internet\\b", category: "article", severity: "major", fix: "The internet", messageKo: "하나뿐인 인터넷은 the internet입니다.", skill: "articles" },
    ],
    hints: { pattern: "The + 하나뿐인 것", skeleton: "____ internet is really slow today.", partial: "The internet …" },
    explanationKo: "세상에 하나뿐인 것(the internet, the sun)은 the를 붙입니다.",
    probes: [
      { answer: "The internet connection is really slow today.", expect: "pass" },
      { answer: "Internet is really slow today.", expect: "fail" },
    ],
  }),
  drill("art-the-shared", 5, {
    category: "process", topic: "Updated P&ID", topicKo: "수정 P&ID 요청", level: "B2", difficulty: 6, skills: ["articles", "polite-request"],
    contextKo: "설계 검토 회의를 앞두고 담당자에게 부탁합니다.",
    promptKo: "변경 사항을 확인할 수 있게, 회의 전에 수정된 P&ID를 보내 줄래요?",
    segments: ["수정된 P&ID를 보내 줄래요", "회의 전에", "변경 사항을 확인할 수 있게"],
    reference: "Could you send me the updated P&ID before the meeting, so I can check the changes?",
    accepted: [
      "Could you send me the updated P&ID before the meeting? Then I can check the changes.",
      "Can you send me the updated P&ID before the meeting so I can check the changes?",
      "Could you send me the revised P&ID before the meeting, so I can check the changes?",
    ],
    meaning: [
      { id: "send", en: "send me", ko: "보내 주다", any: ["send|email|share"], critical: true },
      { id: "pid", en: "the updated P&ID", ko: "수정된 P&ID", any: ["re:p ?& ?id|pid", "drawing"], term: true },
      { id: "before", en: "before the meeting", ko: "회의 전에", any: ["before the meeting"], critical: true },
      { id: "check", en: "check the changes", ko: "변경 사항을 확인하다", any: ["check|review|see ... change"], critical: true },
    ],
    pitfalls: [
      { id: "before-meeting", pattern: "before meeting", category: "article", severity: "major", fix: "before the meeting", messageKo: "서로 아는 그 회의는 the meeting입니다.", skill: "articles" },
      { id: "send-updated", pattern: "me updated|revised", category: "article", severity: "major", fix: "me the updated", messageKo: "우리가 아는 그 도면은 the updated P&ID입니다.", skill: "articles" },
    ],
    hints: { pattern: "send me the + 명사 before the + 명사, so I can …", skeleton: "Could you send me ____ updated P&ID before ____ meeting, so I can check ____ changes?", partial: "Could you send me the updated P&ID …" },
    explanationKo: "우리 둘 다 아는 도면·회의·변경 사항이라 모두 the를 붙입니다. 한국어처럼 관사를 빼면 문장이 끊겨 들립니다.",
    probes: [
      { answer: "Could you send me the updated P&ID before the meeting so that I can check the changes?", expect: "pass" },
      { answer: "Could you send me updated P&ID before meeting, so I can check changes?", expect: "fail" },
    ],
  }),

  /* ───────── no article (general) ───────── */
  drill("art-zero", 1, {
    category: "collab", topic: "Coffee Lover", topicKo: "커피 좋아함", level: "A2", difficulty: 2, skills: ["articles"],
    contextKo: "동료가 차와 커피 중 뭘 좋아하냐고 묻습니다.",
    promptKo: "저는 커피를 정말 좋아해요.",
    segments: ["정말 좋아해요", "커피를"],
    reference: "I really like coffee.",
    accepted: ["I love coffee.", "I like coffee a lot.", "I really love coffee."],
    meaning: [
      { id: "like", en: "really like", ko: "정말 좋아한다", any: ["like|love|enjoy"], critical: true },
      { id: "coffee", en: "coffee", ko: "커피", any: ["coffee"], critical: true },
    ],
    pitfalls: [
      { id: "the-general", pattern: "like|love|enjoy the coffee", category: "article", severity: "major", fix: "like coffee", messageKo: "커피 '일반'을 좋아한다는 말은 관사 없이 coffee입니다. the coffee는 '그 커피'입니다.", skill: "articles" },
    ],
    hints: { pattern: "like + (관사 없이) 셀 수 없는 명사", skeleton: "I really like ____.", partial: "I really like …" },
    explanationKo: "일반적인 좋고 싫음은 관사 없이 말합니다: I like coffee, I like dogs.",
    probes: [
      { answer: "I really enjoy coffee.", expect: "pass" },
      { answer: "I really like the coffee.", expect: "fail" },
    ],
  }),
  drill("art-zero", 2, {
    category: "operation", topic: "Safety First", topicKo: "안전 최우선", level: "B1", difficulty: 3, skills: ["articles"],
    contextKo: "현장 방문객 안전 교육을 시작합니다.",
    promptKo: "안전이 항상 최우선이에요.",
    segments: ["안전이", "항상 최우선이에요"],
    reference: "Safety always comes first.",
    accepted: ["Safety comes first.", "Safety is always the first priority.", "Safety is always our top priority."],
    meaning: [
      { id: "safety", en: "safety", ko: "안전", any: ["safety"], critical: true },
      { id: "first", en: "comes first", ko: "최우선", any: ["first|priority|important"], critical: true },
    ],
    pitfalls: [
      { id: "the-general", pattern: "re:^the safety\\b", category: "article", severity: "major", fix: "Safety", messageKo: "안전 '일반'은 관사 없이 safety입니다.", skill: "articles" },
    ],
    hints: { pattern: "(관사 없이) 추상 명사 + 동사", skeleton: "____ always comes first.", partial: "Safety …" },
    explanationKo: "safety, quality, time처럼 일반적인 개념은 관사 없이 씁니다.",
    probes: [
      { answer: "Safety always comes first here.", expect: "pass" },
      { answer: "The safety always comes first.", expect: "fail" },
    ],
  }),
  drill("art-zero", 3, {
    category: "operation", topic: "Pump Maintenance", topicKo: "펌프 정비", level: "B1", difficulty: 4, skills: ["articles", "agreement"],
    contextKo: "신입 운전원 교육에서 정비의 중요성을 말합니다.",
    promptKo: "펌프는 정기 정비가 필요해요.",
    segments: ["펌프는", "정기 정비가 필요해요"],
    reference: "Pumps need regular maintenance.",
    accepted: ["Pumps need maintenance regularly.", "Pumps need to be maintained regularly.", "All pumps need regular maintenance."],
    meaning: [
      { id: "pumps", en: "pumps", ko: "펌프는", any: ["=pumps"], critical: true },
      { id: "need", en: "need", ko: "필요하다", any: ["need"], critical: true },
      { id: "maintenance", en: "regular maintenance", ko: "정기 정비", any: ["maintenance|maintain|service|check"], critical: true },
    ],
    pitfalls: [
      { id: "bare-single", pattern: "re:^(the )?pump needs?\\b", category: "article", severity: "major", fix: "Pumps need", messageKo: "'펌프라는 것 일반'은 복수 Pumps로 말합니다. 셀 수 있는 단수 pump는 혼자 쓸 수 없습니다.", skill: "articles" },
    ],
    hints: { pattern: "(관사 없이) 복수 명사 = ~라는 것 일반", skeleton: "____ need regular maintenance.", partial: "Pumps need …" },
    explanationKo: "셀 수 있는 것 '일반'은 관사 없는 복수로 말합니다: Pumps need maintenance.",
    probes: [
      { answer: "Pumps need regular maintenance and checks.", expect: "pass" },
      { answer: "Pump needs regular maintenance.", expect: "fail" },
    ],
  }),
  drill("art-zero", 4, {
    category: "process", topic: "Steam Cost", topicKo: "스팀 비용", level: "B1", difficulty: 5, skills: ["articles", "cause-effect"],
    contextKo: "해외 고객에게 이 공장의 에너지 사정을 설명합니다.",
    promptKo: "여기는 스팀이 비싸서, 응축수를 재사용하려고 해요.",
    segments: ["여기는 스팀이 비싸요", "그래서 응축수를 재사용하려고 해요"],
    reference: "Steam is expensive here, so we try to reuse the condensate.",
    accepted: ["Steam is expensive here. So we try to reuse the condensate.", "Steam is expensive here, so we try to use the condensate again.", "Steam costs a lot here, so we try to reuse the condensate."],
    meaning: [
      { id: "steam", en: "steam", ko: "스팀", any: ["steam"], critical: true },
      { id: "expensive", en: "is expensive", ko: "비싸다", any: ["expensive|costly|cost"], critical: true },
      { id: "reuse", en: "reuse", ko: "재사용하다", any: ["reuse|recycle|recover|again"], critical: true },
      { id: "condensate", en: "the condensate", ko: "응축수", any: ["condensate"], term: true },
    ],
    pitfalls: [
      { id: "the-general", pattern: "re:^the steam is\\b", category: "article", severity: "major", fix: "Steam is", messageKo: "스팀 '일반'의 가격은 관사 없이 Steam is …입니다. the steam은 특정한 그 스팀입니다.", skill: "articles" },
    ],
    hints: { pattern: "(관사 없이) 셀 수 없는 명사 + is …, so …", skeleton: "____ is expensive here, so we try to reuse ____ condensate.", partial: "Steam is expensive here, …" },
    explanationKo: "스팀 일반은 관사 없이 steam, 우리 공장에서 나오는 그 응축수는 the condensate입니다.",
    probes: [
      { answer: "Steam is really expensive here, so we try to reuse the condensate.", expect: "pass" },
      { answer: "The steam is expensive here, so we try to reuse the condensate.", expect: "fail" },
    ],
  }),
  drill("art-zero", 5, {
    category: "collab", topic: "Morning Routine", topicKo: "아침 습관", level: "B2", difficulty: 6, skills: ["articles"],
    contextKo: "출장지 호텔 조식 자리에서 동료가 왜 안 먹냐고 묻습니다.",
    promptKo: "보통 아침은 안 먹지만, 출근 전에 커피는 꼭 마셔요.",
    segments: ["보통 아침은 안 먹어요", "하지만 출근 전에 커피는 꼭 마셔요"],
    reference: "I don't usually eat breakfast, but I always have coffee before work.",
    accepted: ["I usually don't eat breakfast, but I always have coffee before work.", "I don't usually have breakfast, but I always drink coffee before work.", "I usually skip breakfast, but I always have coffee before work."],
    meaning: [
      { id: "no-breakfast", en: "don't eat breakfast", ko: "아침을 안 먹는다", any: ["not ... breakfast", "skip breakfast"], critical: true },
      { id: "coffee", en: "coffee", ko: "커피", any: ["coffee"], critical: true },
      { id: "always", en: "always", ko: "꼭", any: ["always|every"] },
      { id: "before-work", en: "before work", ko: "출근 전에", any: ["before work|=going|office"] },
    ],
    pitfalls: [
      { id: "a-breakfast", pattern: "eat|have a|the breakfast", category: "article", severity: "major", fix: "eat breakfast", messageKo: "식사 이름(breakfast, lunch, dinner)은 보통 관사 없이 씁니다: eat breakfast.", skill: "articles" },
      { id: "before-the-work", pattern: "before the work", category: "article", severity: "major", fix: "before work", messageKo: "'출근 전'은 before work입니다. work(일터)에는 관사를 붙이지 않습니다.", skill: "articles" },
    ],
    hints: { pattern: "(관사 없이) 식사·work·일반 명사", skeleton: "I don't usually eat ____, but I always have ____ before work.", partial: "I don't usually eat breakfast, …" },
    explanationKo: "breakfast, coffee, work처럼 일상 습관을 말할 때는 관사를 쓰지 않습니다.",
    probes: [
      { answer: "I don't usually eat breakfast, but I always drink coffee before work.", expect: "pass" },
      { answer: "I don't usually eat a breakfast, but I always have coffee before the work.", expect: "fail" },
    ],
  }),

  /* ───────── uncountable nouns ───────── */
  drill("art-uncountable", 1, {
    category: "collab", topic: "Hotel Info", topicKo: "호텔 정보", level: "A2", difficulty: 3, skills: ["countability"],
    contextKo: "출장 준비 중 현지 담당자에게 메시지를 보냅니다.",
    promptKo: "호텔에 대한 정보가 좀 필요해요.",
    segments: ["정보가 좀 필요해요", "호텔에 대해"],
    reference: "I need some information about the hotel.",
    accepted: ["I need some information on the hotel.", "I need more information about the hotel.", "I need some info about the hotel."],
    meaning: [
      { id: "need", en: "I need", ko: "필요하다", any: ["need|want"], critical: true },
      { id: "information", en: "some information", ko: "정보", any: ["information|info|detail"], critical: true },
      { id: "hotel", en: "about the hotel", ko: "호텔에 대해", any: ["hotel"] },
    ],
    pitfalls: [
      { id: "informations", pattern: "=informations", category: "countability", severity: "major", fix: "information", messageKo: "information은 셀 수 없어서 -s를 붙이지 않습니다.", skill: "countability" },
      { id: "an-information", pattern: "=an information", category: "countability", severity: "major", fix: "some information", messageKo: "information에는 a/an을 쓰지 않습니다. some information입니다.", skill: "countability" },
    ],
    hints: { pattern: "some + 셀 수 없는 명사", skeleton: "I need ____ information about the hotel.", partial: "I need some …" },
    explanationKo: "information은 셀 수 없는 명사라 a/an도 -s도 붙이지 않고 some으로 양을 말합니다.",
    probes: [
      { answer: "I need some more information about the hotel.", expect: "pass" },
      { answer: "I need some informations about the hotel.", expect: "fail" },
    ],
  }),
  drill("art-uncountable", 2, {
    category: "business", topic: "Thanks for Feedback", topicKo: "피드백 감사", level: "B1", difficulty: 3, skills: ["countability"],
    contextKo: "보고서 초안에 의견을 준 고객에게 답합니다.",
    promptKo: "보고서에 대한 피드백 감사해요.",
    segments: ["피드백 감사해요", "보고서에 대한"],
    reference: "Thanks for your feedback on the report.",
    accepted: ["Thank you for your feedback on the report.", "Thanks for the feedback on the report.", "Thanks for your feedback about the report."],
    meaning: [
      { id: "thanks", en: "thanks", ko: "감사하다", any: ["thank"], critical: true },
      { id: "feedback", en: "your feedback", ko: "피드백", any: ["feedback|comment"], critical: true },
      { id: "report", en: "on the report", ko: "보고서에 대한", any: ["report"] },
    ],
    pitfalls: [
      { id: "feedbacks", pattern: "=feedbacks", category: "countability", severity: "major", fix: "feedback", messageKo: "feedback은 셀 수 없어서 -s를 붙이지 않습니다.", skill: "countability" },
    ],
    hints: { pattern: "Thanks for + your + 셀 수 없는 명사", skeleton: "Thanks for your ____ on the report.", partial: "Thanks for your …" },
    explanationKo: "feedback은 여러 의견이어도 feedback 하나로 씁니다.",
    probes: [
      { answer: "Thanks a lot for your feedback on the report.", expect: "pass" },
      { answer: "Thanks for your feedbacks on the report.", expect: "fail" },
    ],
  }),
  drill("art-uncountable", 3, {
    category: "collab", topic: "Some Advice", topicKo: "조언하기", level: "B1", difficulty: 4, skills: ["countability"],
    contextKo: "첫 해외 출장을 가는 후배에게 말을 겁니다.",
    promptKo: "조언 하나 해도 될까요?",
    segments: ["해도 될까요", "조언을 좀"],
    reference: "Can I give you some advice?",
    accepted: ["Can I give you a piece of advice?", "May I give you some advice?", "Could I give you some advice?"],
    meaning: [
      { id: "give", en: "can I give you", ko: "해도 될까요", any: ["give|offer|share"], critical: true },
      { id: "advice", en: "some advice", ko: "조언", any: ["advice|tip"], critical: true },
    ],
    pitfalls: [
      { id: "an-advice", pattern: "=an advice", category: "countability", severity: "major", fix: "some advice", messageKo: "advice는 셀 수 없어서 an을 쓰지 않습니다. some advice 또는 a piece of advice입니다.", skill: "countability" },
      { id: "advices", pattern: "=advices", category: "countability", severity: "major", fix: "advice", messageKo: "advice에는 -s를 붙이지 않습니다.", skill: "countability" },
    ],
    hints: { pattern: "some advice / a piece of advice", skeleton: "Can I give you ____ advice?", partial: "Can I give you …" },
    explanationKo: "advice는 셀 수 없어서 '조언 하나'도 some advice나 a piece of advice로 말합니다.",
    probes: [
      { answer: "Can I give you a little advice?", expect: "pass" },
      { answer: "Can I give you an advice?", expect: "fail" },
    ],
  }),
  drill("art-uncountable", 4, {
    category: "pilot", topic: "Equipment Arrival", topicKo: "장비 도착", level: "B1", difficulty: 4, skills: ["countability"],
    contextKo: "파일럿 설치 진행 상황을 고객에게 보고합니다.",
    promptKo: "새 장비가 오늘 아침에 도착했어요.",
    segments: ["새 장비가 도착했어요", "오늘 아침에"],
    reference: "The new equipment arrived this morning.",
    accepted: ["The new equipment came this morning.", "This morning, the new equipment arrived.", "The new equipment was delivered this morning."],
    meaning: [
      { id: "equipment", en: "the new equipment", ko: "새 장비", any: ["equipment"], critical: true },
      { id: "arrived", en: "arrived", ko: "도착했다", any: ["arrive|=came|come|deliver"], critical: true },
      { id: "morning", en: "this morning", ko: "오늘 아침", any: ["morning"] },
    ],
    pitfalls: [
      { id: "equipments", pattern: "=equipments", category: "countability", severity: "major", fix: "equipment", messageKo: "equipment는 셀 수 없어서 -s를 붙이지 않습니다.", skill: "countability" },
    ],
    hints: { pattern: "The + 셀 수 없는 명사 + 단수 동사", skeleton: "The new ____ arrived this morning.", partial: "The new equipment …" },
    explanationKo: "equipment는 장비가 여러 대여도 equipment 하나로 씁니다. 개수를 말하려면 two machines처럼 다른 단어를 씁니다.",
    probes: [
      { answer: "All the new equipment arrived this morning.", expect: "pass" },
      { answer: "The new equipments arrived this morning.", expect: "fail" },
    ],
  }),
  drill("art-uncountable", 5, {
    category: "operation", topic: "Operator Feedback", topicKo: "운전원 피드백", level: "B2", difficulty: 6, skills: ["countability", "degree"],
    contextKo: "제어 시스템 업체와의 회의에서 현장 의견을 전합니다.",
    promptKo: "운전원들한테 피드백을 많이 받았는데, 대부분 제어 화면에 관한 거였어요.",
    segments: ["운전원들한테 피드백을 많이 받았어요", "대부분 제어 화면에 관한 거였어요"],
    reference: "We got a lot of feedback from the operators, and most of it was about the control screen.",
    accepted: [
      "We got a lot of feedback from the operators. Most of it was about the control screen.",
      "We received a lot of feedback from the operators, and most of it was about the control screen.",
      "We got lots of feedback from the operators, and most of it was about the control screen.",
    ],
    meaning: [
      { id: "feedback", en: "a lot of feedback", ko: "많은 피드백", any: ["lot ... feedback", "much feedback"], critical: true },
      { id: "operators", en: "from the operators", ko: "운전원들한테", any: ["operator"] },
      { id: "screen", en: "about the control screen", ko: "제어 화면에 관한", any: ["screen|display|hmi"], critical: true },
      { id: "most", en: "most of it", ko: "대부분", any: ["most"] },
    ],
    pitfalls: [
      { id: "feedbacks", pattern: "=feedbacks", category: "countability", severity: "major", fix: "feedback", messageKo: "feedback은 셀 수 없어서 -s를 붙이지 않습니다.", skill: "countability" },
      { id: "many-feedback", pattern: "many feedback|=feedbacks", category: "countability", severity: "major", fix: "a lot of feedback", messageKo: "셀 수 없는 명사에는 many 대신 a lot of를 씁니다.", skill: "countability" },
    ],
    hints: { pattern: "a lot of + 셀 수 없는 명사 …, and most of it …", skeleton: "We got a lot of ____ from the operators, and most of ____ was about the control screen.", partial: "We got a lot of feedback from the operators, …" },
    explanationKo: "feedback은 셀 수 없어서 a lot of feedback, 그리고 받는 대명사도 단수 it(most of it was)입니다.",
    probes: [
      { answer: "We got a lot of feedback from the operators, and most of it was about the control screen layout.", expect: "pass" },
      { answer: "We got many feedbacks from the operators, and most of them were about the control screen.", expect: "fail" },
    ],
  }),

  /* ───────── the + superlative / ordinal / same ───────── */
  drill("art-the-superlative", 1, {
    category: "meeting", topic: "Best Option", topicKo: "최선의 선택", level: "A2", difficulty: 3, skills: ["articles", "comparative"],
    contextKo: "세 가지 방안을 비교한 뒤 의견을 말합니다.",
    promptKo: "제 생각엔 이게 가장 좋은 방법이에요.",
    segments: ["제 생각엔 이게", "가장 좋은 방법이에요"],
    reference: "I think this is the best option.",
    accepted: ["I think this is the best way.", "I think this one is the best option.", "This is the best option, I think."],
    meaning: [
      { id: "best", en: "the best", ko: "가장 좋은", any: ["the best"], critical: true },
      { id: "option", en: "option", ko: "방법", any: ["option|way|choice|idea|one"], critical: true },
    ],
    pitfalls: [
      { id: "no-the", pattern: "is best", category: "article", severity: "major", fix: "is the best", messageKo: "최상급 앞에는 the가 필요합니다: the best option.", skill: "articles" },
    ],
    hints: { pattern: "the + 최상급 + 명사", skeleton: "I think this is ____ best option.", partial: "I think this is …" },
    explanationKo: "'가장 ~한 것'은 하나로 정해지므로 항상 the를 붙입니다: the best, the biggest.",
    probes: [
      { answer: "I think this is the best option for us.", expect: "pass" },
      { answer: "I think this is best option.", expect: "fail" },
    ],
  }),
  drill("art-the-superlative", 2, {
    category: "pilot", topic: "Same Result", topicKo: "같은 결과", level: "B1", difficulty: 3, skills: ["articles", "comparative"],
    contextKo: "재시험 결과를 고객에게 보고합니다.",
    promptKo: "지난번이랑 같은 결과가 나왔어요.",
    segments: ["같은 결과가 나왔어요", "지난번이랑"],
    reference: "We got the same result as last time.",
    accepted: ["We got the same results as last time.", "The result was the same as last time.", "We had the same result as last time."],
    meaning: [
      { id: "same", en: "the same", ko: "같은", any: ["the same"], critical: true },
      { id: "result", en: "result", ko: "결과", any: ["result"], critical: true },
      { id: "last-time", en: "as last time", ko: "지난번이랑", any: ["last time|test|week", "before"] },
    ],
    pitfalls: [
      { id: "no-the", pattern: "=got|=had|=was same", category: "article", severity: "major", fix: "got the same", messageKo: "same 앞에는 항상 the를 씁니다: the same result.", skill: "articles" },
    ],
    hints: { pattern: "the same + 명사 + as …", skeleton: "We got ____ same result as last time.", partial: "We got the same …" },
    explanationKo: "same은 항상 the same으로 씁니다. 비교 대상은 as로 붙입니다.",
    probes: [
      { answer: "We got exactly the same result as last time.", expect: "pass" },
      { answer: "We got same result as last time.", expect: "fail" },
    ],
  }),
  drill("art-the-superlative", 3, {
    category: "collab", topic: "First Visit", topicKo: "첫 방문", level: "B1", difficulty: 4, skills: ["articles", "present-perfect"],
    contextKo: "자카르타 공항에 마중 나온 현지 직원이 인도네시아는 처음이냐고 묻습니다.",
    promptKo: "인도네시아는 이번이 처음이에요.",
    segments: ["이번이 처음이에요", "인도네시아에 온 건"],
    reference: "This is the first time I've been to Indonesia.",
    accepted: ["This is my first time in Indonesia.", "It's my first time in Indonesia.", "This is the first time I have been to Indonesia."],
    meaning: [
      { id: "first", en: "the first time", ko: "처음", any: ["first time|visit|trip"], critical: true },
      { id: "indonesia", en: "Indonesia", ko: "인도네시아", any: ["indonesia"], critical: true },
    ],
    pitfalls: [
      { id: "no-the", pattern: "is first time", category: "article", severity: "major", fix: "is the first time", messageKo: "first 같은 서수 앞에는 the(또는 my)가 필요합니다: the first time.", skill: "articles" },
      { id: "a-first", pattern: "=a first time", category: "article", severity: "major", fix: "the first time", messageKo: "'처음'은 하나로 정해져서 a가 아니라 the first time입니다.", skill: "articles" },
    ],
    hints: { pattern: "This is the first time + 주어 + have p.p.", skeleton: "This is ____ first time I've been to Indonesia.", partial: "This is the first time …" },
    explanationKo: "first, second, last는 하나로 정해지므로 the를 붙입니다. my first time처럼 소유격을 써도 됩니다.",
    probes: [
      { answer: "This is the first time I've ever been to Indonesia.", expect: "pass" },
      { answer: "This is first time I've been to Indonesia.", expect: "fail" },
    ],
  }),
  drill("art-the-superlative", 4, {
    category: "business", topic: "Biggest Problem", topicKo: "가장 큰 문제", level: "B1", difficulty: 4, skills: ["articles", "comparative"],
    contextKo: "프로젝트 검토 회의에서 핵심 문제를 짚습니다.",
    promptKo: "가장 큰 문제는 비용이에요.",
    segments: ["가장 큰 문제는", "비용이에요"],
    reference: "The biggest problem is the cost.",
    accepted: ["The biggest issue is the cost.", "The main problem is the cost.", "The biggest problem is cost."],
    meaning: [
      { id: "biggest", en: "the biggest", ko: "가장 큰", any: ["the biggest|main|largest|greatest"], critical: true },
      { id: "problem", en: "problem", ko: "문제", any: ["problem|issue|concern"], critical: true },
      { id: "cost", en: "the cost", ko: "비용", any: ["cost|price|money|budget"], critical: true },
    ],
    pitfalls: [
      { id: "no-the", pattern: "re:^(biggest|main|largest) (problem|issue)", category: "article", severity: "major", fix: "The biggest problem", messageKo: "최상급 앞에는 the가 필요합니다: The biggest problem.", skill: "articles" },
    ],
    hints: { pattern: "The + 최상급 + 명사 + is …", skeleton: "____ biggest problem is the cost.", partial: "The biggest problem …" },
    explanationKo: "최상급(biggest, most important)은 문장 맨 앞에 와도 the를 붙입니다.",
    probes: [
      { answer: "The biggest problem here is the cost.", expect: "pass" },
      { answer: "Biggest problem is the cost.", expect: "fail" },
    ],
  }),
  drill("art-the-superlative", 5, {
    category: "operation", topic: "Second Trip", topicKo: "두 번째 정지", level: "B2", difficulty: 6, skills: ["articles", "present-perfect"],
    contextKo: "펌프가 또 멈춰서 정비팀 회의에서 말합니다.",
    promptKo: "펌프가 멈춘 게 이번이 두 번째라서, 진짜 원인을 찾아야 해요.",
    segments: ["펌프가 멈춘 게 이번이 두 번째예요", "그래서 진짜 원인을 찾아야 해요"],
    reference: "This is the second time the pump has stopped, so we need to find the real cause.",
    accepted: [
      "This is the second time the pump has stopped. We need to find the real cause.",
      "This is the second time the pump has stopped, so we have to find the real cause.",
      "It's the second time the pump has stopped, so we need to find the real cause.",
    ],
    meaning: [
      { id: "second", en: "the second time", ko: "두 번째", any: ["the second time"], critical: true },
      { id: "stopped", en: "the pump has stopped", ko: "펌프가 멈췄다", any: ["pump ... stop|trip|fail"], critical: true },
      { id: "cause", en: "find the real cause", ko: "진짜 원인을 찾다", any: ["find ... cause|reason|problem"], critical: true },
    ],
    pitfalls: [
      { id: "no-the", pattern: "is second time", category: "article", severity: "major", fix: "is the second time", messageKo: "서수(second) 앞에는 the가 필요합니다: the second time.", skill: "articles" },
    ],
    hints: { pattern: "This is the + 서수 + time + 주어 + has p.p., so …", skeleton: "This is ____ second time the pump has stopped, so we need to find ____ real cause.", partial: "This is the second time the pump has stopped, …" },
    explanationKo: "'~한 게 이번이 두 번째'는 This is the second time + 현재완료입니다. 서수 앞의 the를 빠뜨리지 마세요.",
    probes: [
      { answer: "This is the second time the pump has stopped, so we need to find the root cause.", expect: "pass" },
      { answer: "This is second time the pump has stopped, so we need to find the real cause.", expect: "fail" },
    ],
  }),

  /* ───────── a/an for jobs and "one" ───────── */
  drill("art-a-job-one", 1, {
    category: "collab", topic: "Self-introduction", topicKo: "자기소개", level: "A2", difficulty: 2, skills: ["articles"],
    contextKo: "현지 협력사와 첫 미팅에서 자기소개를 합니다.",
    promptKo: "저는 공정 엔지니어예요.",
    segments: ["저는", "공정 엔지니어예요"],
    reference: "I'm a process engineer.",
    accepted: ["I am a process engineer.", "I work as a process engineer.", "I'm a process engineer here."],
    meaning: [
      { id: "engineer", en: "a process engineer", ko: "공정 엔지니어", any: ["engineer"], critical: true },
      { id: "process", en: "process", ko: "공정", any: ["process"] },
    ],
    pitfalls: [
      { id: "no-a", pattern: "is|as process engineer", category: "article", severity: "major", fix: "am a process engineer", messageKo: "직업 앞에는 a/an이 필요합니다: I'm a process engineer.", skill: "articles" },
    ],
    hints: { pattern: "I'm + a/an + 직업", skeleton: "I'm ____ process engineer.", partial: "I'm a …" },
    explanationKo: "한국어 '저는 엔지니어예요'에는 관사가 없지만 영어는 직업 앞에 a/an을 꼭 붙입니다.",
    probes: [
      { answer: "I'm a process engineer at a Korean company.", expect: "pass" },
      { answer: "I'm process engineer.", expect: "fail" },
    ],
  }),
  drill("art-a-job-one", 2, {
    category: "collab", topic: "Family Jobs", topicKo: "가족 직업", level: "B1", difficulty: 3, skills: ["articles"],
    contextKo: "저녁 식사 자리에서 고객이 가족에 대해 묻습니다.",
    promptKo: "제 아내는 영어 선생님이에요.",
    segments: ["제 아내는", "영어 선생님이에요"],
    reference: "My wife is an English teacher.",
    accepted: ["My wife works as an English teacher.", "My wife teaches English.", "My wife is a teacher of English."],
    meaning: [
      { id: "wife", en: "my wife", ko: "제 아내", any: ["wife"], critical: true },
      { id: "english", en: "English", ko: "영어", any: ["english"], critical: true },
      { id: "teacher", en: "teacher", ko: "선생님", any: ["teacher|=teaches|teach"], critical: true },
    ],
    pitfalls: [
      { id: "no-a", pattern: "is|as english teacher", category: "article", severity: "major", fix: "is an English teacher", messageKo: "직업 앞에는 a/an이 필요하고, English가 모음 소리라 an입니다.", skill: "articles" },
      { id: "a-english", pattern: "=a english", category: "article", severity: "major", fix: "an English", messageKo: "English는 '잉' 모음 소리로 시작해서 an English teacher입니다.", skill: "articles" },
    ],
    hints: { pattern: "is + an + 모음 소리 형용사 + 직업", skeleton: "My wife is ____ English teacher.", partial: "My wife is an …" },
    explanationKo: "직업에는 a/an이 필요하고, 바로 뒤 단어(English)의 소리로 a/an을 고릅니다.",
    probes: [
      { answer: "My wife is an English teacher at a high school.", expect: "pass" },
      { answer: "My wife is English teacher.", expect: "fail" },
    ],
  }),
  drill("art-a-job-one", 3, {
    category: "operation", topic: "Filter Check", topicKo: "필터 점검 주기", level: "B1", difficulty: 4, skills: ["articles", "degree"],
    contextKo: "고객이 필터 점검 주기를 묻습니다.",
    promptKo: "필터는 일주일에 한 번 점검해요.",
    segments: ["필터를 점검해요", "일주일에 한 번"],
    reference: "We check the filter once a week.",
    accepted: ["We check the filter once every week.", "We check the filter one time a week.", "We inspect the filter once a week."],
    meaning: [
      { id: "check", en: "check", ko: "점검하다", any: ["check|inspect|clean"], critical: true },
      { id: "filter", en: "the filter", ko: "필터", any: ["filter"], critical: true },
      { id: "once-a-week", en: "once a week", ko: "일주일에 한 번", any: ["once ... week", "one time ... week"], critical: true },
    ],
    pitfalls: [
      { id: "in-a-week", pattern: "once|time in a week", category: "article", severity: "major", fix: "once a week", messageKo: "'일주일에 한 번'은 once a week입니다. 여기서 a가 '~마다'라는 뜻이라 in이 필요 없습니다.", skill: "articles" },
    ],
    hints: { pattern: "횟수 + a + 기간 (once a week, twice a day)", skeleton: "We check the filter once ____ week.", partial: "We check the filter once …" },
    explanationKo: "a는 '~마다'라는 뜻도 있습니다: once a week, three times a day, 50 dollars an hour.",
    probes: [
      { answer: "We check the filter once a week on Monday.", expect: "pass" },
      { answer: "We check the filter one time in a week.", expect: "fail" },
    ],
  }),
  drill("art-a-job-one", 4, {
    category: "pilot", topic: "Who Is Budi", topicKo: "부디 소개", level: "B1", difficulty: 4, skills: ["articles"],
    contextKo: "고객 측 방문자에게 현장 인원을 소개합니다.",
    promptKo: "부디는 파일럿 플랜트 운전원이에요.",
    segments: ["부디는 운전원이에요", "파일럿 플랜트의"],
    reference: "Budi is an operator at the pilot plant.",
    accepted: ["Budi works as an operator at the pilot plant.", "Budi is an operator in the pilot plant.", "Budi is one of the operators at the pilot plant."],
    meaning: [
      { id: "budi", en: "Budi", ko: "부디", any: ["budi"] },
      { id: "operator", en: "an operator", ko: "운전원", any: ["operator"], critical: true },
      { id: "pilot", en: "at the pilot plant", ko: "파일럿 플랜트", any: ["pilot|plant"] },
    ],
    pitfalls: [
      { id: "no-a", pattern: "is|as operator", category: "article", severity: "major", fix: "is an operator", messageKo: "직업 앞에는 a/an이 필요합니다: an operator.", skill: "articles" },
      { id: "a-operator", pattern: "=a operator", category: "article", severity: "major", fix: "an operator", messageKo: "operator는 '오' 모음 소리로 시작해서 an operator입니다.", skill: "articles" },
    ],
    hints: { pattern: "사람 + is + an + 직업 + at + 장소", skeleton: "Budi is ____ operator at the pilot plant.", partial: "Budi is an …" },
    explanationKo: "직업에는 a/an을 붙이고, operator는 모음 소리라 an입니다.",
    probes: [
      { answer: "Budi is an operator at our pilot plant.", expect: "pass" },
      { answer: "Budi is a operator at the pilot plant.", expect: "fail" },
    ],
  }),
  drill("art-a-job-one", 5, {
    category: "business", topic: "My Role", topicKo: "내 역할 설명", level: "B2", difficulty: 6, skills: ["articles"],
    contextKo: "킥오프 회의에서 자신의 역할을 소개합니다.",
    promptKo: "저는 기계 엔지니어인데, 지금은 건조기 프로젝트 PM으로 일해요.",
    segments: ["저는 기계 엔지니어예요", "하지만 지금은 프로젝트 매니저로 일해요", "건조기 프로젝트의"],
    reference: "I'm a mechanical engineer, but now I work as a project manager for the dryer project.",
    accepted: [
      "I'm a mechanical engineer. But now I work as a project manager for the dryer project.",
      "I am a mechanical engineer, but now I work as a project manager for the dryer project.",
      "I'm a mechanical engineer, but I'm now working as a project manager on the dryer project.",
    ],
    meaning: [
      { id: "mech", en: "a mechanical engineer", ko: "기계 엔지니어", any: ["mechanical engineer"], critical: true },
      { id: "work-as", en: "work as", ko: "~로 일하다", any: ["work|=working as"] },
      { id: "pm", en: "a project manager", ko: "프로젝트 매니저", any: ["project manager|lead", "pm"], critical: true },
      { id: "dryer", en: "the dryer project", ko: "건조기 프로젝트", any: ["dryer|drier"] },
    ],
    pitfalls: [
      { id: "as-no-a", pattern: "as project manager", category: "article", severity: "major", fix: "as a project manager", messageKo: "as 뒤의 직업에도 a/an이 필요합니다: as a project manager.", skill: "articles" },
      { id: "is-no-a", pattern: "is mechanical engineer", category: "article", severity: "major", fix: "am a mechanical engineer", messageKo: "직업 앞에는 a가 필요합니다: I'm a mechanical engineer.", skill: "articles" },
    ],
    hints: { pattern: "I'm a + 직업, but now I work as a + 역할", skeleton: "I'm ____ mechanical engineer, but now I work as ____ project manager for the dryer project.", partial: "I'm a mechanical engineer, …" },
    explanationKo: "be동사 뒤 직업, as 뒤 역할 모두 a/an을 붙입니다. 한국어에 없는 관사라 두 군데 모두 빠뜨리기 쉽습니다.",
    probes: [
      { answer: "I'm a mechanical engineer, but right now I work as a project manager for the dryer project.", expect: "pass" },
      { answer: "I'm mechanical engineer, but now I work as project manager for the dryer project.", expect: "fail" },
    ],
  }),

  /* ───────── some / any ───────── */
  drill("art-some-any", 1, {
    category: "meeting", topic: "Any Questions", topicKo: "질문 받기", level: "A2", difficulty: 2, skills: ["countability", "question-form"],
    contextKo: "발표를 마치고 질문을 받습니다.",
    promptKo: "질문 있으세요?",
    segments: ["있으세요", "질문이"],
    reference: "Do you have any questions?",
    accepted: ["Are there any questions?", "Does anyone have any questions?", "Do you have any questions so far?"],
    meaning: [
      { id: "question", en: "questions", ko: "질문", any: ["question"], critical: true },
      { id: "any", en: "any", ko: "어떤 ~라도", any: ["any"], critical: true },
    ],
    pitfalls: [
      { id: "any-single", pattern: "any =question", category: "countability", severity: "major", fix: "any questions", messageKo: "질문에서 셀 수 있는 명사는 any + 복수(questions)로 씁니다.", skill: "countability" },
    ],
    hints: { pattern: "Do you have any + 복수 명사?", skeleton: "Do you have ____ questions?", partial: "Do you have any …" },
    explanationKo: "일반 질문에서는 any를 쓰고, 셀 수 있는 명사는 복수로 씁니다: any questions.",
    probes: [
      { answer: "Do you have any questions for me?", expect: "pass" },
      { answer: "Do you have any question?", expect: "fail" },
    ],
  }),
  drill("art-some-any", 2, {
    category: "operation", topic: "No Spare Parts", topicKo: "예비 부품 없음", level: "B1", difficulty: 3, skills: ["countability"],
    contextKo: "정비팀장이 씰 교체가 바로 가능하냐고 묻습니다.",
    promptKo: "예비 부품이 하나도 없어요.",
    segments: ["없어요", "예비 부품이 하나도"],
    reference: "We don't have any spare parts.",
    accepted: ["We do not have any spare parts.", "We have no spare parts.", "We don't have any spare parts at all."],
    meaning: [
      { id: "none", en: "don't have any", ko: "하나도 없다", any: ["not ... any", "no ... part"], critical: true },
      { id: "parts", en: "spare parts", ko: "예비 부품", any: ["spare|part"], critical: true },
    ],
    pitfalls: [
      { id: "not-some", pattern: "not have some", category: "countability", severity: "major", fix: "not have any", messageKo: "부정문에서는 some이 아니라 any입니다: don't have any spare parts.", skill: "countability" },
    ],
    hints: { pattern: "don't have any + 명사", skeleton: "We don't have ____ spare parts.", partial: "We don't have …" },
    explanationKo: "'하나도 없다'는 not … any 또는 no입니다. 부정문에 some을 쓰지 않습니다.",
    probes: [
      { answer: "We don't have any spare parts right now.", expect: "pass" },
      { answer: "We don't have some spare parts.", expect: "fail" },
    ],
  }),
  drill("art-some-any", 3, {
    category: "collab", topic: "Offering Tea", topicKo: "차 권하기", level: "B1", difficulty: 3, skills: ["countability", "offer-suggest"],
    contextKo: "사무실에 온 손님에게 차를 권합니다.",
    promptKo: "차 좀 드릴까요?",
    segments: ["드릴까요", "차를 좀"],
    reference: "Would you like some tea?",
    accepted: ["Do you want some tea?", "Would you like a cup of tea?", "Can I get you some tea?"],
    meaning: [
      { id: "like", en: "would you like", ko: "드릴까요", any: ["=like|want|get"], critical: true },
      { id: "tea", en: "some tea", ko: "차", any: ["tea"], critical: true },
    ],
    pitfalls: [
      { id: "offer-any", pattern: "like|want any tea", category: "countability", severity: "major", fix: "like some tea", messageKo: "무언가를 권할 때는 질문이어도 some을 씁니다: Would you like some tea?", skill: "countability" },
    ],
    hints: { pattern: "Would you like some + 명사?", skeleton: "Would you like ____ tea?", partial: "Would you like …" },
    explanationKo: "권유나 부탁은 '예'라는 답을 기대하므로 질문이어도 some을 씁니다.",
    probes: [
      { answer: "Would you like some green tea?", expect: "pass" },
      { answer: "Would you like any tea?", expect: "fail" },
    ],
  }),
  drill("art-some-any", 4, {
    category: "operation", topic: "New Pump Status", topicKo: "새 펌프 상태", level: "B1", difficulty: 4, skills: ["countability"],
    contextKo: "교체 1주일 후 고객이 새 펌프 상태를 묻습니다.",
    promptKo: "새 펌프에는 아무 문제가 없어요.",
    segments: ["아무 문제가 없어요", "새 펌프에는"],
    reference: "There aren't any problems with the new pump.",
    accepted: ["There are no problems with the new pump.", "The new pump doesn't have any problems.", "There aren't any issues with the new pump."],
    meaning: [
      { id: "none", en: "aren't any problems", ko: "아무 문제가 없다", any: ["not ... problem|issue", "no ... problem|issue"], critical: true },
      { id: "pump", en: "the new pump", ko: "새 펌프", any: ["pump"], critical: true },
    ],
    pitfalls: [
      { id: "not-some", pattern: "not some", category: "countability", severity: "major", fix: "not any", messageKo: "부정문에서는 any입니다: There aren't any problems.", skill: "countability" },
    ],
    hints: { pattern: "There aren't any + 복수 명사", skeleton: "There aren't ____ problems with the new pump.", partial: "There aren't any …" },
    explanationKo: "부정문의 '아무 ~도'는 not … any입니다. There are no problems도 같은 뜻입니다.",
    probes: [
      { answer: "There aren't any problems with the new pump so far.", expect: "pass" },
      { answer: "There aren't some problems with the new pump.", expect: "fail" },
    ],
  }),
  drill("art-some-any", 5, {
    category: "process", topic: "Lab vs Site Data", topicKo: "실험실·현장 데이터", level: "B2", difficulty: 6, skills: ["countability", "cause-effect"],
    contextKo: "HMB 진행 상황을 고객에게 설명합니다.",
    promptKo: "실험실 데이터는 좀 있는데, 현장 데이터는 아직 하나도 없어요.",
    segments: ["실험실 데이터는 좀 있어요", "하지만 현장 데이터는 아직 하나도 없어요"],
    reference: "We have some data from the lab, but we don't have any data from the site yet.",
    accepted: [
      "We have some data from the lab. But we don't have any data from the site yet.",
      "We have some lab data, but we don't have any site data yet.",
      "We have some data from the lab, but we have no data from the site yet.",
    ],
    meaning: [
      { id: "some-lab", en: "some data from the lab", ko: "실험실 데이터가 좀 있다", any: ["some ... lab", "some ... data"], critical: true },
      { id: "lab", en: "the lab", ko: "실험실", any: ["lab|laboratory"], critical: true },
      { id: "no-site", en: "don't have any data from the site", ko: "현장 데이터가 하나도 없다", any: ["not ... data ... site", "no ... data ... site", "not ... site ... data", "no ... site ... data"], critical: true },
      { id: "yet", en: "yet", ko: "아직", any: ["yet|still"] },
    ],
    pitfalls: [
      { id: "not-some", pattern: "not have some", category: "countability", severity: "major", fix: "not have any", messageKo: "부정문에서는 any입니다: don't have any data.", skill: "countability" },
    ],
    hints: { pattern: "have some … , but don't have any …", skeleton: "We have ____ data from the lab, but we don't have ____ data from the site yet.", partial: "We have some data from the lab, …" },
    explanationKo: "있는 것은 some data, 없는 것은 don't have any data입니다. 한 문장 안에서 some과 any가 대비됩니다.",
    probes: [
      { answer: "We have some data from the lab, but we don't have any data from the plant site yet.", expect: "pass" },
      { answer: "We have some data from the lab, but we don't have some data from the site yet.", expect: "fail" },
    ],
  }),
];
