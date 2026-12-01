import ProfileHeader from "@/components/shared/ProfileHeader";
import { profileTabs } from "@/constants";
import { fetchUser } from "@/lib/actions/user.actions";
import { currentUser } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { getUnreadNotificationsCount } from "@/lib/actions/notification.actions";
import ProfileTabs from "@/components/shared/ProfileTabs";
import ThreadsTab from "@/components/shared/UserThreadsTab";
import RepliesTab from "@/components/shared/UserRepliesTab";
import TaggedTab from "@/components/shared/TaggedTab";
import NotificationsTab from "@/components/shared/NotificationsTab";
import ActivityTab from "@/components/shared/ActivityTab";

async function Page({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { tab?: string };
}) {
  const user = await currentUser();
  if (!user) return null;

  const userInfo = await fetchUser(params.id);
  if (!userInfo?.onboarded) redirect("/onboarding");

  // Get unread notifications count if viewing own profile
  let unreadCount = 0;
  if (userInfo.id === user.id) {
    unreadCount = await getUnreadNotificationsCount(user.id);
  }

  const tabProps = {
    currentUserId: user.id,
    accountId: userInfo.id,
    accountType: "User",
    name: userInfo.name,
    username: userInfo.username,
    imgUrl: userInfo.image,
  };

  return (
    <section>
      <ProfileHeader
        accountId={userInfo.id}
        authUserId={user.id}
        name={userInfo.name}
        username={userInfo.username}
        imgUrl={userInfo.image}
        bio={userInfo.bio}
      />

      <ProfileTabs
        accountId={userInfo.id}
        threadsCount={userInfo.threads.length}
        userId={user.id}
        unreadCount={unreadCount}
        initialTab={profileTabs.some((t) => t.value === searchParams.tab) ? searchParams.tab! : "threads"}
        contents={{
          threads: <ThreadsTab {...tabProps} />,
          replies: <RepliesTab {...tabProps} />,
          tagged: <TaggedTab {...tabProps} />,
          activity: <ActivityTab currentUserId={user.id} accountId={userInfo.id} accountType="User" />,
          notifications: <NotificationsTab currentUserId={user.id} accountId={userInfo.id} />,
        }}
      />
    </section>
  );
}

export default Page;