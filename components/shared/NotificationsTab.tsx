import { getNotifications } from "@/lib/actions/notification.actions";
import { formatDateString } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import ThreadContent from "./ThreadContent";

// Define the Notification interface based on your data structure
interface Notification {
  _id: string;
  recipient: string;
  sender: {
    _id: string;
    id: string;
    name: string;
    username: string;
    image: string;
  };
  type: "mention" | "like" | "comment" | "follow";
  threadId?: {
    _id: string;
    text: string;
  };
  read: boolean;
  createdAt: string;
}

interface Props {
  currentUserId: string;
  accountId: string;
}

const DELETED_SENDER = {
  _id: "",
  id: "",
  name: "Deleted user",
  username: "deleted_user",
  image: "/assets/profile.svg",
};

const NotificationsTab = async ({ currentUserId, accountId }: Props) => {
  // Only allow users to view their own notifications
  if (currentUserId !== accountId) {
    redirect(`/profile/${accountId}`);
  }

  const notifications: Notification[] = (await getNotifications(accountId)) || [];

  return (
    <section className="mt-9 flex flex-col gap-10">
      {notifications.length === 0 ? (
        <p className="no-result">No notifications yet</p>
      ) : (
        <>
          {notifications.map((notification: Notification) => {
            // The sender's user doc can be gone (populate -> null): show a placeholder instead of crashing
            const sender = notification.sender ?? DELETED_SENDER;
            // The profile page looks users up by Clerk id
            const senderHref = sender.id ? `/profile/${sender.id}` : "#";

            // Determine notification content based on type
            let content = "";
            let linkHref = "";

            if (notification.threadId) {
              linkHref = `/thread/${notification.threadId._id}`;
            }

            switch (notification.type) {
              case "mention":
                content = `@${sender.username} mentioned you in a thread`;
                break;
              case "comment":
                content = `@${sender.username} commented on your thread`;
                break;
              case "like":
                content = `@${sender.username} liked your thread`;
                break;
              case "follow":
                content = `@${sender.username} started following you`;
                linkHref = senderHref;
                break;
              default:
                content = `@${sender.username} interacted with you`;
            }

            return (
              <article
                key={notification._id}
                className={`flex flex-col rounded-xl ${
                  notification.read ? "bg-dark-3" : "bg-dark-2"
                } p-7 relative`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex w-full flex-1 flex-row gap-4">
                    <div className="flex flex-col items-center">
                      <Link
                        href={senderHref}
                        className="relative h-11 w-11 z-10"
                      >
                        <Image
                          src={sender.image || "/assets/profile.svg"}
                          alt="Profile image"
                          fill
                          className="cursor-pointer rounded-full"
                        />
                      </Link>
                      <div className="thread-card_bar" />
                    </div>

                    <div className="flex w-full flex-col">
                      <Link href={senderHref} className="w-fit z-10 relative">
                        <h4 className="cursor-pointer text-base-semibold text-light-1">
                          {sender.name}
                        </h4>
                      </Link>

                      <div className="mt-2 text-small-regular text-light-2 relative z-10">
                        <ThreadContent content={content} />
                      </div>

                      {notification.threadId && notification.threadId.text && (
                        <div className="mt-2 text-subtle-medium text-gray-1 relative z-10">
                          <Link href={linkHref}>
                            <p>
                              {notification.threadId.text.length > 100
                                ? `${notification.threadId.text.substring(0, 100)}...`
                                : notification.threadId.text}
                            </p>
                          </Link>
                        </div>
                      )}

                      <p className="mt-2 text-subtle-medium text-gray-1">
                        {formatDateString(notification.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>
                
                {linkHref && (
                  <Link href={linkHref} className="absolute inset-0 z-0" aria-hidden="true">
                    <span className="sr-only">View details</span>
                  </Link>
                )}
              </article>
            );
          })}
        </>
      )}
    </section>
  );
};

export default NotificationsTab;
