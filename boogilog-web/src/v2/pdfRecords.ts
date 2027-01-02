/**
 * 학교 시스템에서 받은 PDF 읽기 (브라우저 안에서만, 파일은 서버로 안 보냄)
 * - 종합정보시스템 성적조회(누적) → 학기별 과목·이수구분·학점·성적
 * - 비교과 활동증명서 → 활동·학기·마일리지(비교과 포인트)
 */
export type PdfItem = { x: number; y: number; w: number; s: string };
export type GradeRow = { year: number; semester: number; category: string; name: string; credits: number; grade: string };
export type GradeReport = { studentNumber: string | null; grade: number | null; status: string | null; rows: GradeRow[]; totalCredits: number | null };
export type ExtraRow = { year: number; semester: number; type: string; name: string; points: number; end: string };
export type ExtraReport = { studentNumber: string | null; grade: number | null; rows: ExtraRow[]; total: number | null };

const CAT = /^(교필|선필교|교선|일교|전기|전필|전지|전선|일선|교직|교직선|부전\S*|복전\S*|연전\S*)$/;
const GRADE = /^(A\+|A0|A|B\+|B0|B|C\+|C0|C|D\+|D0|D|F|P|NP|S|U)$/;
const TYPES = /^(상담·심리지원|학습역량강화|진로·취업지원|전공역량강화|창업지원|봉사|글로벌역량강화|비교과|[가-힣·]+지원|[가-힣·]+강화)$/;

type Tok = { x: number; s: string };
type Row = { y: number; toks: Tok[] };

/** 같은 줄(y 가까움) 조각을 모아 띄어쓰기로 잇고, 칸 사이가 멀면 따로 나눈다 */
export function rows(items: PdfItem[], xMin = -1, xMax = 1e9): Row[] {
  const out: { y: number; its: PdfItem[] }[] = [];
  for (const it of items) {
    if (it.x < xMin || it.x >= xMax || !it.s.trim()) continue;
    let r = out.find(r => Math.abs(r.y - it.y) <= 2.5);
    if (!r) { r = { y: it.y, its: [] }; out.push(r); }
    r.its.push(it);
  }
  return out.sort((a, b) => b.y - a.y).map(r => {
    const its = r.its.sort((a, b) => a.x - b.x), toks: Tok[] = [];
    let end: number | null = null;
    for (const it of its) {
      const gap = end == null ? 99 : it.x - end;
      if (end == null || gap > 12) toks.push({ x: it.x, s: it.s.trim() });
      else toks[toks.length - 1].s += (gap > 2.5 ? " " : "") + it.s.trim();
      end = it.x + it.w;
    }
    return { y: r.y, toks: toks.map(t => ({ x: t.x, s: t.s.replace(/\s+/g, " ").trim() })) };
  });
}
const line = (r: Row) => r.toks.map(t => t.s).join(" ");

export function parseGradeReport(pages: PdfItem[][]): GradeReport {
  let studentNumber: string | null = null, grade: number | null = null, status: string | null = null, totalCredits: number | null = null;
  const out: GradeRow[] = [];
  for (const items of pages) {
    const all = rows(items);
    for (const r of all) {
      const m = /\((\d{7,10})\)\s*\S+\s*(\d)\s*학년\s*(\S+)/.exec(line(r));
      if (m && !studentNumber) { studentNumber = m[1]; grade = Number(m[2]); status = m[3]; }
    }
    const mid = 420;
    for (const [a, b] of [[-1, mid], [mid, 1e9]] as const) {
      let term: { year: number; semester: number } | null = null;
      for (const r of rows(items, a, b)) {
        for (const t of r.toks) { const h = /^(\d{4})\s*학년도\s*(\d)\s*학기$/.exec(t.s); if (h) term = { year: Number(h[1]), semester: Number(h[2]) }; }
        if (!term) continue;
        const toks = r.toks;
        for (let i = 0; i + 3 < toks.length; i++) {
          if (!CAT.test(toks[i].s) || !/^\d(\.\d)?$/.test(toks[i + 2].s) || !GRADE.test(toks[i + 3].s)) continue;
          out.push({ ...term, category: toks[i].s, name: toks[i + 1].s.replace(/^\(R\)\s*/, ""), credits: Number(toks[i + 2].s), grade: toks[i + 3].s });
        }
      }
    }
    const first = all.find(r => r.toks.some(t => t.s === "취득학점"));
    if (first && totalCredits == null) { const next = all[all.indexOf(first) + 1]; const n = Number(next?.toks[1]?.s); if (Number.isFinite(n)) totalCredits = n; }
  }
  return { studentNumber, grade, status, rows: out, totalCredits };
}

/** 끝나는 날로 학기: 3~8월 1학기, 9~12월 2학기, 1~2월은 지난해 2학기 */
const termOf = (y: number, m: number) => m >= 3 && m <= 8 ? { year: y, semester: 1 } : m >= 9 ? { year: y, semester: 2 } : { year: y - 1, semester: 2 };

export function parseExtraReport(pages: PdfItem[][]): ExtraReport {
  let studentNumber: string | null = null, grade: number | null = null, total: number | null = null;
  const out: ExtraRow[] = [];
  for (const items of pages) {
    const all = rows(items);
    for (const r of all) {
      const l = line(r);
      const sn = /학\s*번\s*:\s*(\d{7,10})/.exec(l); if (sn && !studentNumber) studentNumber = sn[1];
      const g = /학\s*년\s*:\s*(\d)/.exec(l); if (g && grade == null) grade = Number(g[1]);
      const tt = /합\s*계\s+[\d.]+\s*시간\s+[\d.]+\s+(\d+)/.exec(l); if (tt) total = Number(tt[1]);
    }
    const prog = rows(items, 150, 366);
    const dates = prog.flatMap(r => r.toks.filter(t => /^\[\s*\d{4}\./.test(t.s)).map(t => ({ y: r.y, s: t.s })));
    const types = rows(items, 90, 165), pts = rows(items, 480, 530);
    dates.forEach((d, i) => {
      const dm = /\[\s*(\d{4})\.(\d{2})\.(\d{2}).*~\s*(\d{4})\.(\d{2})\.(\d{2})/.exec(d.s.replace(/\s/g, ""));
      if (!dm) return;
      const above = i > 0 ? dates[i - 1].y : 1e9;
      const name = prog.filter(r => r.y > d.y && r.y < Math.min(above, d.y + 40)).map(r => r.toks.filter(t => !/^\[\s*\d{4}\./.test(t.s) && !/^[\d.]+시$/.test(t.s)).map(t => t.s).join("")).filter(Boolean).join("").replace(/\s+/g, " ").trim();
      const near = (rs: Row[], test: (s: string) => boolean) => rs.filter(r => r.y > d.y - 14 && r.y < Math.min(above, d.y + 40)).flatMap(r => r.toks.filter(t => test(t.s)).map(t => ({ y: r.y, s: t.s }))).sort((a, b) => Math.abs(a.y - d.y - 6) - Math.abs(b.y - d.y - 6))[0]?.s;
      const type = near(types, s => TYPES.test(s)) ?? "";
      const p = near(pts, s => /^(\d+|-)$/.test(s));
      out.push({ ...termOf(Number(dm[4]), Number(dm[5])), type, name, points: p && p !== "-" ? Number(p) : 0, end: `${dm[4]}-${dm[5]}-${dm[6]}` });
    });
  }
  return { studentNumber, grade, rows: out, total };
}

/** 브라우저에서 PDF 글자와 위치 읽기 */
export async function readPdf(file: File): Promise<PdfItem[][]> {
  const pdfjs = await import("pdfjs-dist");
  const worker = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
  pdfjs.GlobalWorkerOptions.workerSrc = worker;
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const pages: PdfItem[][] = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const tc = await (await doc.getPage(p)).getTextContent();
    pages.push(tc.items.flatMap(it => "str" in it ? [{ x: it.transform[4], y: it.transform[5], w: it.width, s: it.str }] : []));
  }
  return pages;
}
