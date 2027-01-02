import { RoadmapPickLogic } from "../roadmapPick";
import { chip } from "../ui";
import type { NewBlock } from "../api/studentApi";

/** TODO(API): 자격증 목록·학우 취득 인원 API가 없어서 시안의 자격증 이름만 두고, 인원 수는 보여주지 않아요. */
export const CERTS = [
  { field: "개발", org: "한국산업인력공단", name: "정보처리기사", when: "3학년 이후 추천 · 응시자격 확인 필요" },
  { field: "데이터", org: "한국데이터산업진흥원", name: "SQLD", when: "데이터베이스 과목을 들은 뒤 추천" },
  { field: "데이터", org: "한국데이터산업진흥원", name: "ADsP", when: "데이터 분석 입문 · 빅데이터 트랙 추천" },
  { field: "개발", org: "KAIT", name: "리눅스마스터 2급", when: "서버·클라우드 진로 추천" },
  { field: "클라우드", org: "AWS", name: "AWS Certified Solutions Architect – Associate", when: "클라우드 컴퓨팅 수강 후 추천" },
];
/** 서버에 자격증 블록 종류가 없어서 비교과 블록에 "자격증: 기관" 메모를 붙여 구분해요. */
export const certBlock = (c: typeof CERTS[number]): NewBlock => ({ blockType: "EXTRACURRICULAR", title: c.name, note: `자격증: ${c.org}` });

export default class CertsLiveLogic extends RoadmapPickLogic {
  constructor(p: Record<string, unknown>) { super(p); this.state = { ...this.state, f: "전체" }; }
  renderVals() {
    const s = this.state;
    return {
      ...this.pickVals(b => !!b.note?.startsWith("자격증:")), source: "시험 일정은 각 기관 공지 확인",
      fs: ["전체", "개발", "데이터", "클라우드"].map(f => chip(f, f === s.f, () => this.setState({ f }))),
      list: CERTS.filter(c => s.f === "전체" || c.field === s.f).map(c => ({ ...c, ...this.button(certBlock(c)) })),
    };
  }
}
