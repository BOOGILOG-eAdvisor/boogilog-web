import { useEffect, useState } from "react";
import MiniHeader from "../../components/layouts/MiniHeader";
import ProfileSection from "./components/profile/ProfileSection";
import SocialStats from "./components/profile/SocialStats";
import RoomSection from "./components/profile/RoomSection";
import PinnedSection from "./components/profile/PinnedSection";
import RecentPostsSection from "./components/profile/RecentPostsSection";
import GuestbookSection from "./components/profile/GuestbookSection";
import PostCard from "./components/posts/PostCard";
import { getMiniHome, getUserObjects, getGuestbook, type MiniHomePageData } from "../../api/miniHomeApi";
import { getMe } from "../../api/userApi";
import { getPost } from "../../api/postApi";
import type { MiniHomePost as PostView } from "./types/post";

import "./miniHomeP.css";

export default function MiniHomeP({ userId }: { userId?: number }) {
  const [data, setData] = useState<MiniHomePageData | null>(null);
  const [ownerId, setOwnerId] = useState<number | null>(null);
  const [detail, setDetail] = useState<PostView | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    void getMe(controller.signal).then(async (me) => {
      const targetId = userId ?? me.id;
      const [home, userObjects, guestbook] = await Promise.all([
        getMiniHome(targetId, controller.signal), getUserObjects(targetId, controller.signal), getGuestbook(targetId, controller.signal),
      ]);
      if (!active) return;
      if (!home) { setMessage("미니홈피를 찾을 수 없습니다."); return; }
      setOwnerId(me.id);
      setData({ ...home, objects: userObjects, guestbook });
    }).catch((error: unknown) => {
      if (active && !controller.signal.aborted) setMessage(error instanceof Error ? error.message : "미니홈피를 불러오지 못했어요.");
    });
    return () => { active = false; controller.abort(); };
  }, [userId]);

  async function openObject(postId: number) {
    try {
      const post = await getPost(postId);
      if (post) setDetail(post);
      else setMessage("오브젝트와 연결된 게시글을 찾을 수 없습니다.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "게시글을 불러오지 못했어요.");
    }
  }

  if (!data) return <div className="mini-home"><MiniHeader isOwner={false} /><main className="mini-home-container mini-home-not-found"><h1>{message || "미니홈피를 불러오는 중..."}</h1></main></div>;
  const isOwner = data.userId === ownerId;
  return (
    <div className="mini-home">
      <MiniHeader isOwner={isOwner} />
      <main className="mini-home-container">
        <ProfileSection profile={data.profile} isOwner={isOwner} />
        <SocialStats visitors={data.visitors} todayVisitors={data.todayVisitors} follows={data.follows} postCount={data.posts.length} />
        <div className="mini-home-main-grid">
          <div className="mini-home-primary">
            <RoomSection isOwner={isOwner} objects={data.objects} onObjectClick={openObject} />
            <RecentPostsSection posts={data.posts} />
            <GuestbookSection entries={data.guestbook} />
          </div>
          <aside className="mini-home-sidebar"><PinnedSection posts={data.posts} /></aside>
        </div>
      </main>
      <footer className="mini-home-footer">HANSUNG UNIVERSITY · MINIHOME</footer>
      {detail && <div className="post-detail-backdrop" role="presentation" onClick={() => setDetail(null)}>
        <section className="post-detail-dialog" role="dialog" aria-modal="true" aria-label="게시글 상세" onClick={(event) => event.stopPropagation()}>
          <button type="button" className="post-detail-close" onClick={() => setDetail(null)}>닫기</button>
          <PostCard post={detail} authorName={data.profile.name} authorDepartment={data.profile.department} />
        </section>
      </div>}
      {message && <p className="mini-home-inline-message" role="status">{message}<button type="button" onClick={() => setMessage("")}>닫기</button></p>}
    </div>
  );
}
