import MiniHomeHeader from "./components/MiniHomeHeader";
import ProfileSection from "./components/ProfileSection";
import SocialStats from "./components/SocialStats";
import RoomSection from "./components/RoomSection";
import PinnedSection from "./components/PinnedSection";
import RecentPostsSection from "./components/RecentPostsSection";
import GuestbookSection from "./components/GuestbookSection";

import {
  mockProfile,
  mockPosts,
  mockGuestbook,
} from "./data/mockMiniHome";

import "./miniHomeP.css";

interface MiniHomePageProps {
  isOwner?: boolean;
}

export default function MiniHomeP({
  isOwner = true,
}: MiniHomePageProps) {
  return (
    <div className="mini-home">
      <MiniHomeHeader isOwner={isOwner} />

      <main className="mini-home-container">
        <ProfileSection
          profile={mockProfile}
          isOwner={isOwner}
        />

        <SocialStats
          visitors={1280}
          todayVisitors={24}
          likes={32}
          postCount={mockPosts.length}
        />

        <div className="mini-home-main-grid">
          <div className="mini-home-primary">
            <RoomSection isOwner={isOwner} />

            <RecentPostsSection posts={mockPosts} />

            <GuestbookSection entries={mockGuestbook} />
          </div>

          <aside className="mini-home-sidebar">
            <PinnedSection posts={mockPosts} />
          </aside>
        </div>
      </main>

      <footer className="mini-home-footer">
        HANSUNG UNIVERSITY · MINIHOME
      </footer>
    </div>
  );
}
