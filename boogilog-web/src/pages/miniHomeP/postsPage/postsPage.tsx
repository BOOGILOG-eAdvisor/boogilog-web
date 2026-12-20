import MiniHeader from "../../../components/layouts/MiniHeader";
import PostExplore from "../components/posts/PostExplore";

import "./postsPage.css";

export default function PostsPage() {
  return (
    <div className="posts-page">
      <MiniHeader isOwner={true} />

      <main className="posts-page-container posts-explore-page-container">
        <PostExplore currentUserId="user-001" />
      </main>
    </div>
  );
}
