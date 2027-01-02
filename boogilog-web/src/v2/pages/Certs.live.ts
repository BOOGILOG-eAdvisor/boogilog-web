import { RoadmapPickLogic } from "../roadmapPick";
import { chip } from "../ui";
import type { NewBlock } from "../api/studentApi";

/** TODO(API): 자격증 목록·학우 취득 인원 API가 없어서 시안의 자격증 이름만 두고, 인원 수는 보여주지 않아요. */
export const CERTS = [
  { field: "개발", org: "한국산업인력공단", name: "정보처리기사", when: "3학년 이후 · 응시자격 확인" },
  { field: "개발", org: "한국산업인력공단", name: "정보처리산업기사", when: "2학년 이후 · 응시자격 확인" },
  { field: "개발", org: "대한상공회의소", name: "코딩활용능력", when: "입문 · 1~2학년" },
  { field: "개발", org: "KAIT", name: "리눅스마스터 2급", when: "서버·클라우드 진로" },
  { field: "개발", org: "한국생산성본부", name: "ITQ", when: "입문 · 문서·오피스 활용" },
  { field: "개발", org: "Oracle", name: "Oracle Certified Professional Java SE", when: "자바 백엔드 진로" },
  { field: "데이터", org: "한국데이터산업진흥원", name: "SQLD", when: "데이터베이스 수강 후" },
  { field: "데이터", org: "한국데이터산업진흥원", name: "SQLP", when: "SQLD 취득 후 심화" },
  { field: "데이터", org: "한국데이터산업진흥원", name: "ADsP", when: "데이터 분석 입문" },
  { field: "데이터", org: "한국데이터산업진흥원", name: "ADP", when: "데이터 분석 심화" },
  { field: "데이터", org: "한국산업인력공단", name: "빅데이터분석기사", when: "빅데이터 트랙 · 응시자격 확인" },
  { field: "데이터", org: "대한상공회의소", name: "경영정보시각화능력", when: "데이터 시각화·대시보드" },
  { field: "데이터", org: "Google", name: "TensorFlow Developer Certificate", when: "AI·머신러닝 진로" },
  { field: "보안·네트워크", org: "한국산업인력공단", name: "정보보안기사", when: "보안 진로 · 응시자격 확인" },
  { field: "보안·네트워크", org: "한국산업인력공단", name: "정보통신기사", when: "네트워크 진로 · 응시자격 확인" },
  { field: "보안·네트워크", org: "한국정보통신진흥협회", name: "네트워크관리사 2급", when: "네트워크 입문" },
  { field: "보안·네트워크", org: "Cisco", name: "CCNA", when: "네트워크 엔지니어 진로" },
  { field: "클라우드", org: "AWS", name: "AWS Certified Cloud Practitioner", when: "클라우드 입문" },
  { field: "클라우드", org: "AWS", name: "AWS Certified Solutions Architect – Associate", when: "클라우드 컴퓨팅 수강 후" },
  { field: "클라우드", org: "Microsoft", name: "Azure Fundamentals (AZ-900)", when: "클라우드 입문" },
  { field: "클라우드", org: "Google Cloud", name: "Associate Cloud Engineer", when: "클라우드 실무" },
  { field: "클라우드", org: "Linux Foundation", name: "CKA (Kubernetes)", when: "인프라·DevOps 진로" },
  { field: "디자인", org: "한국산업인력공단", name: "컴퓨터그래픽스운용기능사", when: "그래픽 툴 입문" },
  { field: "디자인", org: "한국산업인력공단", name: "시각디자인산업기사", when: "시각디자인 진로 · 응시자격 확인" },
  { field: "디자인", org: "한국산업인력공단", name: "시각디자인기사", when: "시각디자인 진로 · 응시자격 확인" },
  { field: "디자인", org: "한국산업인력공단", name: "웹디자인개발기능사", when: "웹 퍼블리싱·UI" },
  { field: "디자인", org: "Adobe", name: "Adobe Certified Professional", when: "포토샵·일러스트 활용" },
  { field: "디자인", org: "한국산업인력공단", name: "실내건축기사", when: "인테리어 진로 · 응시자격 확인" },
  { field: "디자인", org: "한국산업인력공단", name: "컬러리스트기사", when: "색채·패션·제품 디자인" },
  { field: "디자인", org: "Autodesk", name: "Autodesk Certified User", when: "3D·CAD 활용" },
  { field: "경영·사무", org: "대한상공회의소", name: "컴퓨터활용능력 1급", when: "전 학년 · 사무 필수" },
  { field: "경영·사무", org: "대한상공회의소", name: "컴퓨터활용능력 2급", when: "입문 · 1학년 추천" },
  { field: "경영·사무", org: "Microsoft", name: "MOS (Microsoft Office Specialist)", when: "엑셀·파워포인트 실무" },
  { field: "경영·사무", org: "한국산업인력공단", name: "사회조사분석사 2급", when: "설문·통계 분석" },
  { field: "경영·사무", org: "대한상공회의소", name: "비서 2급", when: "사무·행정 진로" },
  { field: "회계·금융", org: "한국공인회계사회", name: "재경관리사", when: "회계·재무 진로" },
  { field: "회계·금융", org: "한국세무사회", name: "전산회계 1급", when: "회계 입문" },
  { field: "회계·금융", org: "한국세무사회", name: "전산세무 2급", when: "세무 진로" },
  { field: "회계·금융", org: "한국금융투자협회", name: "투자자산운용사", when: "금융권 진로" },
  { field: "회계·금융", org: "한국금융연수원", name: "신용분석사", when: "은행 진로" },
  { field: "마케팅·유통", org: "대한상공회의소", name: "유통관리사 2급", when: "유통·MD 진로" },
  { field: "마케팅·유통", org: "한국산업인력공단", name: "물류관리사", when: "물류·SCM 진로" },
  { field: "마케팅·유통", org: "Google", name: "Google Analytics 인증", when: "디지털 마케팅" },
  { field: "마케팅·유통", org: "한국생산성본부", name: "SMAT (서비스경영자격)", when: "서비스·마케팅" },
  { field: "마케팅·유통", org: "한국무역협회", name: "국제무역사", when: "무역 진로" },
  { field: "어학", org: "ETS", name: "TOEIC", when: "졸업·취업 공통" },
  { field: "어학", org: "ETS", name: "TOEIC Speaking", when: "취업 공통" },
  { field: "어학", org: "ACTFL", name: "OPIc", when: "취업 공통" },
  { field: "어학", org: "일본국제교육지원협회", name: "JLPT", when: "일본어 · 일본 취업" },
  { field: "어학", org: "중국 교육부 어언합작중심", name: "HSK", when: "중국어" },
  { field: "공통", org: "국사편찬위원회", name: "한국사능력검정시험", when: "공기업·공무원 공통" },
  { field: "공통", org: "한국산업인력공단", name: "직업상담사 2급", when: "교육·HR 진로" },
];
/** 서버에 자격증 블록 종류가 없어서 비교과 블록에 "자격증: 기관" 메모를 붙여 구분해요. */
export const certBlock = (c: typeof CERTS[number]): NewBlock => ({ blockType: "EXTRACURRICULAR", title: c.name, note: `자격증: ${c.org}` });

export default class CertsLiveLogic extends RoadmapPickLogic {
  constructor(p: Record<string, unknown>) { super(p); this.state = { ...this.state, f: "전체" }; }
  renderVals() {
    const s = this.state;
    return {
      ...this.pickVals(b => !!b.note?.startsWith("자격증:")), source: "시험 일정은 각 기관 공지 확인",
      fs: ["전체", "개발", "데이터", "보안·네트워크", "클라우드", "디자인", "경영·사무", "회계·금융", "마케팅·유통", "어학", "공통"].map(f => chip(f, f === s.f, () => this.setState({ f }))),
      list: CERTS.filter(c => s.f === "전체" || c.field === s.f).map(c => ({ ...c, ...this.button(certBlock(c)) })),
    };
  }
}
