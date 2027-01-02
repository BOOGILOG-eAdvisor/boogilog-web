/* eslint-disable */
// @ts-nocheck
// 관리자 화면. API(VITE_API_BASE_URL)가 있으면 /admin/stats, 없으면 시안 가짜 데이터
import { unavailable } from "../api/client";
import { DCLogic } from "../runtime";
import { liveApi, fetchAdminStats, setRoadmapBadge, downloadAdminCsv } from "../api/adminApi";
import { getAuthToken, login } from "../../pages/auth/authApi";

const RANGES = [['이번 달', 'MONTH'], ['이번 학기', 'SEMESTER'], ['전체', 'ALL']];
const BADGES = [['없음', 'NONE'], ['우수 졸업생', 'ALUMNI'], ['교수 추천', 'PROFESSOR']];

// 시안 가짜 데이터 (API 없을 때)
const DEMO = {
  kpis: { students: 1380, totalStudents: 1400, roadmapStudents: 1105, roadmapRate: 80, forks: 312, forksPrevious: 264, posts: 2240, aiSummaryRate: 96 },
  combos: [['웹공학', '빅데이터', 420, 96], ['웹공학', 'UX/UI디자인', 300, 71], ['빅데이터', 'AI응용', 350, 64], ['모바일소프트웨어', '웹공학', 180, 52], ['AI응용', '빅데이터', 260, 40]]
    .map(([a, b, v, c]) => ({ track1: a, track2: b, viewed: v, chosen: c })),
  topCourses: [['웹프레임워크1', 612], ['데이터베이스설계', 588], ['웹서버프로그래밍', 540], ['인공지능', 497], ['빅데이터프로그래밍', 455]]
    .map(([n, v], i) => ({ rank: i + 1, courseName: n, students: v })),
  roadmaps: [['이도윤 · 백엔드', ['웹공학', '빅데이터'], 12, 'ALUMNI'], ['최지우 · 프론트엔드', ['웹공학', 'UX/UI디자인'], 8, 'PROFESSOR'], ['한민재 · 분석가', ['빅데이터', 'AI응용'], 9, 'NONE'], ['정하린 · 모바일', ['모바일소프트웨어', '웹공학'], 5, 'NONE']]
    .map(([n, t, f, b], i) => ({ roadmapId: i + 1, ownerName: n, career: null, tracks: t, forks: f, badge: b })),
};
const DEMO_SCALE = { MONTH: 0.4, SEMESTER: 1, ALL: 3.2 };

export default class AdminLogic extends DCLogic {
  constructor(p) {
    super(p);
    this.state = { r: 'SEMESTER', data: null, status: liveApi ? 'loading' : 'demo', error: '', demoBadge: {}, email: '', pw: '', busy: false };
  }

  didMount() {
    if (liveApi) return this.load(this.state.r);
  }

  async load(r) {
    const request = this.request = (this.request ?? 0) + 1;
    if (!getAuthToken()) { this.setState({ status: 'login' }); return; }
    this.setState({ status: 'loading', error: '' });
    try {
      const data = await fetchAdminStats(r);
      if (request === this.request) this.setState({ data, status: 'live' });
    } catch (e) {
      if (request !== this.request) return;
      if (unavailable(e)) {
        this.setState({ status: 'demo', data: null, error: '' });
        return;
      }
      this.setState({ status: e.status === 401 || e.status === 403 ? 'login' : 'error', error: e.message });
    }
  }

  async signIn() {
    const { email, pw } = this.state;
    if (!email || !pw) return;
    this.setState({ busy: true, error: '' });
    try {
      await login(email, pw);
      this.setState({ busy: false, pw: '' });
      this.load(this.state.r);
    } catch (e) {
      this.setState({ busy: false, error: e.message });
    }
  }

  async changeBadge(m, badge) {
    if (this.state.status !== 'live') { this.setState({ demoBadge: { ...this.state.demoBadge, [m.roadmapId]: badge } }); return; }
    const prev = this.state.data;
    this.setState({ data: { ...prev, roadmaps: prev.roadmaps.map(x => x.roadmapId === m.roadmapId ? { ...x, badge } : x) } });
    try {
      await setRoadmapBadge(m.roadmapId, badge);
    } catch (e) {
      this.setState({ data: prev, error: e.message });
    }
  }

  async exportIt() {
    if (this.state.status !== 'live') { return; }
    try {
      await downloadAdminCsv(this.state.r);
      this.setState({ error: '' });
    } catch (e) {
      this.setState({ error: e.message });
    }
  }

  view() {
    const s = this.state;
    if (s.status === 'live' && s.data) return { ...s.data, m: 1 };
    if (s.status !== 'demo') return { kpis: {}, combos: [], topCourses: [], roadmaps: [], m: 1 };
    const m = DEMO_SCALE[s.r];
    return { ...DEMO, roadmaps: DEMO.roadmaps.map(x => ({ ...x, badge: s.demoBadge[x.roadmapId] || x.badge })), m };
  }

  renderVals() {
    const chip = (label, on, go) => ({ label, go, bg: on ? '#111827' : '#FFFFFF', fg: on ? '#FFFFFF' : '#4B5563', border: on ? '1px solid #111827' : '1px solid #E5E9F0' });
    const s = this.state, d = this.view(), m = d.m;
    const n = (x) => Math.round(x * m).toLocaleString();
    const k = d.kpis;
    const forkDiff = k.forksPrevious ? Math.round((k.forks - k.forksPrevious) / k.forksPrevious * 100) : null;
    const mx = Math.max(1, ...d.combos.map(c => Math.max(c.viewed, c.chosen)));
    const set = (patch) => this.setState(patch);
    const note = {
      demo: '시연 데이터 · API 연결 전',
      loading: '불러오는 중',
      login: '관리자 로그인 필요',
      error: '불러오기 실패 · ' + s.error,
      live: '실제 DB · ' + (d.since ? d.since.replaceAll('-', '.') + '부터' : '전체 기간') + ' · 트랙 조합 둘러봄은 activity_events 기준',
    }[s.status];
    return {
      mockData: s.status === 'demo', showStats: ['demo','live'].includes(s.status),
      actionError: s.status === 'live' ? s.error : '',
      ranges: RANGES.map(([label, r]) => chip(label, r === s.r, () => { this.setState({ r }); if (liveApi && s.status !== 'demo') this.load(r); })),
      exportIt: () => this.exportIt(), exportLabel: 'CSV 내보내기',
      needLogin: s.status === 'login',
      email: s.email, pw: s.pw, busy: s.busy, loginLabel: s.busy ? '로그인 중' : '로그인',
      setEmail: (e) => set({ email: e.target.value }), setPw: (e) => set({ pw: e.target.value }),
      signIn: () => this.signIn(),
      loginError: s.status === 'login' ? s.error : '',
      kpis: !['demo','live'].includes(s.status) ? [] : [
        { l: '가입 학생', v: n(k.students), d: '전체 ' + n(k.totalStudents) + '명' },
        { l: '로드맵 작성', v: n(k.roadmapStudents), d: '작성률 ' + k.roadmapRate + '%' },
        { l: '학우 로드맵 가져가기', v: n(k.forks), d: forkDiff === null ? '앞 기간 비교 없음' : '앞 기간 대비 ' + (forkDiff >= 0 ? '+' : '') + forkDiff + '%' },
        { l: '게시글', v: n(k.posts), d: 'AI 요약 ' + k.aiSummaryRate + '%' },
      ],
      combos: d.combos.map(c => ({ n: c.track1 + ' × ' + c.track2, s: n(c.viewed), r: n(c.chosen), sw: Math.round(c.viewed / mx * 100) + '%', rw: Math.round(c.chosen / mx * 100) + '%' })),
      noCombos: d.combos.length === 0,
      tops: d.topCourses.map(t => ({ i: t.rank, n: t.courseName, v: n(t.students) })),
      maps: d.roadmaps.map(x => ({
        n: x.ownerName + (x.career ? ' · ' + x.career : ''),
        t: x.tracks.join(' × ') || '트랙 없음',
        f: x.forks,
        opts: BADGES.map(([label, b]) => ({ ...chip(label, x.badge === b, () => this.changeBadge(x, b)) })),
      })),
      note,
    };
  }
}
