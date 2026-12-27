import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import MiniHeader from "../../../components/layouts/MiniHeader";
import PostWrite from "../components/posts/PostWrite";
import { createPost } from "../../../api/postApi";
import { getMe } from "../../../api/userApi";
import "./postsPage.css";

export default function PostWritePage() {
  const navigate = useNavigate();
  const [authorId, setAuthorId] = useState(1);

  useEffect(() => {
    const controller = new AbortController();
    void getMe(controller.signal).then((user) => setAuthorId(user.id)).catch(() => undefined);
    return () => controller.abort();
  }, []);

  const handleSubmit = async (draft: Parameters<typeof createPost>[0]) => {
    const result = await createPost(draft);
    navigate("/mini-home/posts", { state: { newPost: result.post, grantedObject: result.grantedObject } });
  };

  return (
    <div className="posts-page">
      <MiniHeader isOwner />
      <main className="posts-page-container post-write-page-container">
        <button
          type="button"
          className="post-write-back-button"
          onClick={() => navigate("/mini-home/posts")}
        >
          <ArrowLeft size={17} aria-hidden="true" />
          게시글 탐색으로
        </button>
        <PostWrite
          authorId={authorId}
          onSubmit={handleSubmit}
          onCancel={() => navigate("/mini-home/posts")}
        />
      </main>
    </div>
  );
}
