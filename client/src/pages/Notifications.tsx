import { Bell } from "lucide-react";
import { useMarkNotificationAsRead, useNotifications } from "../hooks/useNotifications";
import { useAcceptFollowRequest, useRejectFollowRequest } from "../hooks/useFollow";
import { useNavigate } from "react-router-dom";

const Notifications = () => {
  const navigate=useNavigate();
  const { data,isLoading,isError } = useNotifications();
  const markAsRead=useMarkNotificationAsRead();
  const notifications = data?.notifications || [];
  const acceptRequest = useAcceptFollowRequest();
const rejectRequest = useRejectFollowRequest();
  const getNotificationMessage = (type: string) => {
  switch (type) {
    case "follow_request":
      return "sent you a follow request";

    case "follow_accepted":
      return "accepted your follow request";

    case "post_like":
      return "liked your post";

    case "post_comment":
      return "commented on your post";

    case "comment_reply":
      return "replied to your comment";

    default:
      return "interacted with you";
  }
};

const handleNotificationClick = (notification: any) => {
  console.log("Clicked notification:", notification);
  if (!notification.isRead) {
    markAsRead.mutate(notification._id);
  }

  if (notification.type === "follow_request" ||
      notification.type === "follow_accepted") {
    navigate(`/userDashboard/profile/${notification.sender._id}`);
    return;
  }

  if (
    notification.type === "post_like" ||
    notification.type === "post_comment" ||
    notification.type === "comment_reply"
  ) {
   navigate(`/userDashboard/profile/${notification.postId.user._id}`, {
  state: {
    postId: notification.postId._id,
    commentId: notification.commentId,
  },
});
  }
};
  return (
    <div className="min-h-screen bg-[#111111] p-6 text-white">

      <div className="mb-8">
        <h1 className="text-2xl font-bold">Notifications</h1>
        <p className="mt-1 text-sm text-zinc-400">
          Stay updated with your developer community.
        </p>
      </div>

      <div className="space-y-4">
      {isLoading ? (
  <p className="py-10 text-center text-zinc-400">
    Loading notifications...
  </p>
) : isError ? (
  <p className="py-10 text-center text-red-400">
    Failed to load notifications.
  </p>
) : notifications.length === 0 ? (
  <div className="rounded-2xl border border-zinc-800 bg-[#181818] p-12 text-center">
    <Bell size={28} className="mx-auto mb-4 text-violet-400" />

    <h2 className="text-lg font-semibold">
      No notifications yet
    </h2>

    <p className="mt-2 text-sm text-zinc-500">
      When someone interacts with you, you'll see it here.
    </p>
  </div>
) : (
  <div className="space-y-3">
    {notifications.map((notification: any) => (
      <div
        key={notification._id}
        onClick={() => {
          handleNotificationClick(notification);
        }}
        className="flex items-center gap-4 rounded-xl border border-zinc-800 bg-[#181818] p-4 cursor-pointer"
      >
        {notification.sender?.avatar ? (
  <img
    src={notification.sender.avatar}
    alt={notification.sender.name || "User"}
    className="h-11 w-11 rounded-full object-cover"
  />
) : (
  <div className="h-11 w-11 rounded-full bg-violet-600 flex items-center justify-center text-white font-semibold text-lg">
    {notification.sender?.name?.charAt(0).toUpperCase() || "U"}
  </div>
)}

        <div>
          <p className="text-sm text-white">
            <span className="font-semibold">
              {notification.sender?.name}
            </span>
            {" "}
            {getNotificationMessage(notification.type)}
          </p>

          <p className="mt-1 text-xs text-zinc-500">
            {new Date(notification.createdAt).toLocaleString()}
          </p>
         {notification.type === "follow_request" &&
 !notification.isRead &&  (
  <div className="flex gap-2 mt-3">
    <button
      onClick={(e) =>{e.stopPropagation(); acceptRequest.mutate(notification.sender._id)}}
      disabled={acceptRequest.isPending || rejectRequest.isPending}
      className="rounded-lg bg-violet-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-violet-700 disabled:opacity-50"
    >
      Accept
    </button>

    <button
      onClick={(e) => { e.stopPropagation(); rejectRequest.mutate(notification.sender._id); }}
      disabled={acceptRequest.isPending || rejectRequest.isPending}
      className="rounded-lg border border-zinc-700 px-4 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 disabled:opacity-50"
    >
      Reject
    </button>
  </div>
)}
        </div>

        {!notification.isRead && (
          <span className="ml-auto h-2 w-2 rounded-full bg-violet-500" />
        )}
      </div>
    ))}
  </div>
)}
      </div>
   </div>
  );
};

export default Notifications;