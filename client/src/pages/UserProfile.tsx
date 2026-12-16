import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import {
  Users,
  UserRound,
  Loader2,
  X,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { TbSourceCode } from "react-icons/tb";
import { cancelFollowRequest, followUser, getUserById, sendFollowRequest, unfollowUser } from "../services/userService";
import { getPostsByProfileUserId } from "../services/postService";
import PostCard from "../components/post/PostCard";
const UserProfile = () => {
  const location = useLocation();
  const { userId } = useParams();
const [user, setUser] = useState<any>(null);
const [loading, setLoading] = useState(true);
const[posts,setPosts]=useState<any[]>([])
const[loadingPosts,setLoadingPosts]=useState(true)
const[postsError,setPostsError]=useState("")
const [error, setError] = useState("");
const [selectedPost, setSelectedPost] = useState<any | null>(null);
const [activeMediaIndex, setActiveMediaIndex] = useState(0);
const [followStatus, setFollowStatus] = useState<
  "none" | "requested" | "following"
>("none");
const handleCloseModal = () => {
  setSelectedPost(null);
  setActiveMediaIndex(0);
};
const fetchUser = async () => {
    try {
      const response = await getUserById(userId!);
      setUser(response.user);
      setFollowStatus(response.user.followStatus || "none");
    } catch (error) {
      console.error("Error fetching user:", error);
      setError("Unable to load profile.");
    } finally {
      setLoading(false);
    }
  };
const handleFollow = async () => {
  try {
    if (followStatus === "none") {
      if (user.isPrivate) {
        await sendFollowRequest(user._id);
        setFollowStatus("requested");
      } else {
        await followUser(user._id);
        setFollowStatus("following");
      }
    } else if (followStatus === "requested") {
      await cancelFollowRequest(user._id);
      setFollowStatus("none");
    } else if (followStatus === "following") {
      await unfollowUser(user._id);
      setFollowStatus("none");
    }
   await fetchUser(); // Refresh user data after follow/unfollow action
  } catch (error) {
    console.error("Follow action failed:", error);
  }
};
useEffect(() => {
  if (!selectedPost) return;

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      handleCloseModal();
    }

    if (e.key === "ArrowLeft") {
      setActiveMediaIndex((prev) => Math.max(0, prev - 1));
    }

    if (e.key === "ArrowRight") {
      setActiveMediaIndex((prev) =>
        Math.min((selectedPost.media?.length || 1) - 1, prev + 1)
      );
    }
  };

  window.addEventListener("keydown", handleKeyDown);

  return () => {
    window.removeEventListener("keydown", handleKeyDown);
  };
}, [selectedPost]);
useEffect(() => {
  

  if (userId) {
    fetchUser();
  }
}, [userId]);
useEffect(() => {
  const postId = location.state?.postId;

  if (!postId || posts.length === 0) return;

  const targetPost = posts.find(
    (post) => post._id === postId
  );

  if (targetPost) {
    setSelectedPost(targetPost);
    setActiveMediaIndex(0);
  }
}, [location.state, posts]);
const fetchPosts = async () => {
  try {
    const response = await getPostsByProfileUserId(userId!);
    setPosts(response);
    console.log("Fetched posts:", response);
  } catch (error: any) {
  console.error("Error fetching posts:", error);

  if (error.response?.status === 403) {
    setPostsError("private");
  } else {
    setPostsError("Unable to load posts.");
  }
} finally {
    setLoadingPosts(false);
  }
};

useEffect(() => {
  if (userId) {
    fetchPosts();
  }
}, [userId]);

if (loading) {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <Loader2 className="animate-spin text-violet-500" size={30} />
    </div>
  );
}

if (error || !user) {
  return (
    <div className="min-h-screen bg-[#111111] flex items-center justify-center">
      <p className="text-zinc-400">
        {error || "User not found."}
      </p>
    </div>
  );
}
  return (
  <div className="max-w-5xl mx-auto">
  {/* Profile Header */}
  <div className="bg-[#181818] border border-zinc-800 rounded-2xl overflow-hidden">
    <div className="h-40 bg-gradient-to-r from-violet-900/60 via-purple-800/40 to-[#181818]" />

    <div className="px-6 pb-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="-mt-14">
          {user.avatar ? (
            <img
              src={user.avatar}
              alt={user.name}
              className="w-28 h-28 rounded-full border-4 border-[#181818] object-cover"
            />
          ) : (
            <div className="w-28 h-28 rounded-full border-4 border-[#181818] bg-violet-600 flex items-center justify-center text-4xl font-bold">
              {user.name.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        {/* <button className="px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 transition text-sm font-medium">
          Follow
        </button> */}
        {followStatus !== "following" && (
  <button
    onClick={handleFollow}
    className="px-5 py-2 rounded-lg bg-[#6b5cff] text-white font-medium hover:bg-[#5848e8] transition"
  >
    {followStatus === "requested"
      ? "Requested"
      : "Follow"}
  </button>
)}

{followStatus === "following" && (
  <button
    onClick={handleFollow}
    className="px-5 py-2 rounded-lg border border-zinc-700 text-white hover:bg-zinc-800 transition"
  >
    Following
  </button>
)}
      </div>

      <div className="mt-4">
        <h1 className="text-2xl font-bold">{user.name}</h1>
        <p className="text-gray-400 mt-1">@{user.username}</p>

        <p className="text-gray-300 mt-4 max-w-2xl">
          {user.bio || "No bio added yet."}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-6 mt-6 text-sm text-gray-400">
        <div className="flex items-center gap-2">
          <Users size={17} className="text-violet-400" />
          <span>
            <strong className="text-white">
              {user.followers?.length || 0}
            </strong>{" "}
            Followers
          </span>
        </div>

        <div className="flex items-center gap-2">
          <UserRound size={17} className="text-violet-400" />
          <span>
            <strong className="text-white">
              {user.following?.length || 0}
            </strong>{" "}
            Following
          </span>
        </div>

        {user.githubLink && (
          <a
            href={user.githubLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-violet-400 hover:text-violet-300"
          >
            <TbSourceCode size={17} />
            GitHub
          </a>
        )}
      </div>
    </div>
  </div>
  {/* Skills Section */}
<div className="mt-6 bg-[#181818] border border-zinc-800 rounded-2xl p-6">
  <h2 className="text-lg font-semibold mb-4">
    Technical Skills
  </h2>

  {user.skills?.length ? (
    <div className="flex flex-wrap gap-3">
      {user.skills.map((skill: string) => (
        <span
          key={skill}
          className="px-4 py-2 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-400 text-sm"
        >
          {skill}
        </span>
      ))}
    </div>
  ) : (
    <p className="text-gray-500 text-sm">
      No skills added yet.
    </p>
  )}
</div>
{/* Posts Section */}
<div className="mt-8">
  <h2 className="text-xl font-semibold mb-5">Posts</h2>

  {loadingPosts ? (
    <div className="flex justify-center py-10">
      <Loader2 className="animate-spin text-violet-500" size={28} />
    </div>
  ) : postsError === "private" ? (
    <div className="bg-[#181818] border border-zinc-800 rounded-2xl p-10 text-center">
      <h3 className="text-lg font-semibold">This Account is Private</h3>
      <p className="text-zinc-400 text-sm mt-2">
        Follow this developer to see their posts.
      </p>
    </div>
  ) : postsError ? (
    <p className="text-zinc-400 text-center py-10">{postsError}</p>
  ) : posts.length === 0 ? (
    <p className="text-zinc-500 text-center py-10">No posts yet.</p>
  ) : (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
      {posts.map((post) => (
        <div
  key={post._id}
  onClick={() => {
    setSelectedPost(post);
    setActiveMediaIndex(0);
  }}
  className="aspect-square bg-[#181818] border border-zinc-800 rounded-xl overflow-hidden cursor-pointer hover:opacity-80 transition"
>
          {post.media?.length > 0 ? (
            <img
              src={post.media[0].url}
              alt="Post"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-4 text-center">
              <p className="text-sm text-zinc-300 line-clamp-5">
                {post.content || "No content available."}
              </p>
            </div>
          )}
        </div>
      ))}
    </div>
  )}
</div>
{selectedPost && (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-0 sm:p-4"
    onClick={handleCloseModal}
  >
    <div
      className="relative w-full max-w-5xl h-[100dvh] sm:h-[90dvh] grid grid-cols-1 grid-rows-[42%_58%] md:grid-cols-2 md:grid-rows-1 overflow-hidden rounded-none sm:rounded-2xl bg-[#181818]"
      onClick={(e) => e.stopPropagation()}
    ><div className="relative flex items-center justify-center bg-black min-h-0 overflow-hidden">
  {selectedPost.media?.length > 0 ? (
    selectedPost.media[activeMediaIndex].mediaType === "image" ? (
      <img
        src={selectedPost.media[activeMediaIndex].url}
        alt="Post media"
        className="max-h-full max-w-full object-contain"
      />
    ) : (
      <video
        controls
        className="max-h-full max-w-full"
      >
        <source src={selectedPost.media[activeMediaIndex].url} />
      </video>
    )
  ) : (
    <div className="p-8 text-center text-white">
      {selectedPost.content}
    </div>
  )}
  {selectedPost.media?.length > 1 && (
  <>
    <button
      onClick={() =>
        setActiveMediaIndex((prev) => Math.max(0, prev - 1))
      }
      disabled={activeMediaIndex === 0}
      className="absolute left-3 top-1/2 -translate-y-1/2 bg-black/60 text-white p-2 rounded-full disabled:opacity-30"
    >
      <ChevronLeft size={22} />
    </button>

    <button
      onClick={() =>
        setActiveMediaIndex((prev) =>
          Math.min(selectedPost.media.length - 1, prev + 1)
        )
      }
      disabled={activeMediaIndex === selectedPost.media.length - 1}
      className="absolute right-3 top-1/2 -translate-y-1/2 bg-black/60 text-white p-2 rounded-full disabled:opacity-30"
    >
      <ChevronRight size={22} />
    </button>

    <div className="absolute bottom-3 right-3 bg-black/60 text-white text-xs px-3 py-1 rounded-full">
      {activeMediaIndex + 1}/{selectedPost.media.length}
    </div>
  </>
)}
</div>


    <div className="overflow-y-auto min-h-0">
  <PostCard
    {...selectedPost}
    isModal
    hideMedia
    commentId={location.state?.commentId}
    user={user}
    likes={selectedPost.likes?.length || 0}
    comments={selectedPost.comments?.length || 0}
    onDelete={(postId) => {
      setPosts((prev) =>
        prev.filter((post) => post._id !== postId)
      );
      handleCloseModal();
    }}
    onEdit={(updatedPost: any) => {
      setPosts((prev) =>
        prev.map((post) =>
          post._id === updatedPost._id
            ? { ...post, ...updatedPost }
            : post
        )
      );

      setSelectedPost((prev: any) =>
        prev ? { ...prev, ...updatedPost } : prev
      );
    }}
  />
</div>
    </div>

    <button
      onClick={handleCloseModal}
      className="absolute top-4 right-4 z-[60] text-white bg-black/60 p-2 rounded-full"
    >
      <X size={22} />
    </button>
  </div>
)}
</div>
  );
};

export default UserProfile;