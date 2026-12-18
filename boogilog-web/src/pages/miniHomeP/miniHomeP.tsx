import MiniHeader from "../../components/layouts/MiniHeader";
import ProfileSection from "./components/profile/ProfileSection";
import SocialStats from "./components/profile/SocialStats";
import RoomSection from "./components/profile/RoomSection";
import PinnedSection from "./components/profile/PinnedSection";
import RecentPostsSection from "./components/profile/RecentPostsSection";
import GuestbookSection from "./components/profile/GuestbookSection";

import {
  mockProfile,
  mockPosts,
  mockGuestbook,
} from "./data/mockMiniHome";
import type { MiniHomeProfile } from "./data/mockMiniHome";

import "./miniHomeP.css";

interface MiniHomePageProps {
  isOwner?: boolean;
  profile?: MiniHomeProfile;
  visitors?: number;
  todayVisitors?: number;
  follows?: number;
}

export default function MiniHomeP({
  isOwner = true,
  profile = mockProfile,
  visitors = 1280,
  todayVisitors = 24,
  follows = 32,
}: MiniHomePageProps) {
  return (
    <div className="mini-home">
      <MiniHeader isOwner={isOwner} />

      <main className="mini-home-container">
        <ProfileSection
          profile={profile}
          isOwner={isOwner}
        />

        <SocialStats
          visitors={visitors}
          todayVisitors={todayVisitors}
          follows={follows}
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
