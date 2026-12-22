import { useEffect, useState } from "react";
import RoadmapBoard from "./RoadmapBoard";
import { fetchRoadmap } from "./roadmapApi";
import type { RoadmapPlan } from "./roadmapApi";

type Props = {
  entry: string;
  career: number;
  track: string;
  credits: number;
  completed: string[];
  editedPlan: RoadmapPlan | null;
  updatePlan: (update: (previous: RoadmapPlan) => RoadmapPlan, initial: RoadmapPlan) => void;
  resetPlan: () => void;
};

export default function RoadmapScreen({ entry, career, track, credits, completed, editedPlan, updatePlan, resetPlan }: Props) {
  const [apiPlan, setApiPlan] = useState<RoadmapPlan | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    fetchRoadmap(entry, career, controller.signal)
      .then(plan => { if (!controller.signal.aborted) setApiPlan(plan); })
      .catch(reason => {
        if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "로드맵을 불러오지 못했어요.");
      });
    return () => controller.abort();
  }, [entry, career, attempt]);

  if (error) return <section className="dashboard-card ap-input" role="alert">
    <h2>로드맵 조회 실패</h2><p>{error}</p>
    <button type="button" className="ap-button" onClick={() => { setError(""); setAttempt(value => value + 1); }}>다시 불러오기</button>
  </section>;
  if (!apiPlan) return <section className="dashboard-card ap-input" role="status" aria-live="polite">
    <h2>로드맵을 불러오고 있어요.</h2>
  </section>;

  return <>
    {editedPlan && <div className="ap-split ap-local-plan"><small>이 브라우저에 저장된 수정 로드맵을 표시하고 있어요.</small>
      <button type="button" className="ap-button" onClick={() => {
        if (window.confirm("저장된 수정 내용을 지우고 API 원본 로드맵을 표시할까요?")) resetPlan();
      }}>API 원본 보기</button>
    </div>}
    <RoadmapBoard plan={editedPlan ?? apiPlan} updatePlan={updater => updatePlan(updater, apiPlan)}
      track={track} entry={entry} credits={credits} completed={completed} />
  </>;
}
