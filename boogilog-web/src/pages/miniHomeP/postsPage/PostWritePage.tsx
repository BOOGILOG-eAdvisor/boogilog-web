import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import MiniHeader from "../../../components/layouts/MiniHeader";
import PostWrite from "../components/posts/PostWrite";
import type { MiniHomePost } from "../types/post";
import "./postsPage.css";

export default function PostWritePage() {
  const navigate = useNavigate();

  const handleSubmit = (post: MiniHomePost) => {
    navigate("/mini-home/posts", { state: { newPost: post } });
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
          authorId="user-001"
          onSubmit={handleSubmit}
          onCancel={() => navigate("/mini-home/posts")}
        />
      </main>
    </div>
  );
}
