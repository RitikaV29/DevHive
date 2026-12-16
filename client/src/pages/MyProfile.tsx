import { useEffect, useState } from "react";

import {
  Users,
  UserRound,
  Loader2,
  X,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { getMyProfile } from "../services/userService";
import { TbSourceCode } from "react-icons/tb";
import EditProfile from "../components/user/EditProfile";
import { getPostsByUserId } from "../services/postService";
import PostCard from "../components/post/PostCard";
import { useLocation } from "react-router-dom";

interface UserProfile {
  _id: string;
  name: string;
  username: string;
  avatar?: string;
  bio?: string;
  skills?: string[];
  githubLink?: string;
  followers?: any[];
  following?: any[];
}

const MyProfile = () => {
  const location=useLocation();
  const [activeMediaIndex, setActiveMediaIndex] = useState(0);
  const [posts, setPosts] = useState<any[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState<any | null>(null);

  const fetchMyPosts = async () => {
    try {
      const response = await getPostsByUserId();
      setPosts(response || []);
      console.log("Fetched my posts:", response);
    } catch (error) {
      console.error("Error fetching my posts:", error);
    } finally {
      setLoadingPosts(false);
    }
  };
  const fetchProfile = async () => {
    try {
      const response = await getMyProfile();
      setUser(response.user);
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchMyPosts();
  }, []);
  useEffect(() => {
    if (!selectedPost) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        setActiveMediaIndex((prev) => Math.max(0, prev - 1));
      }

      if (e.key === "ArrowRight") {
        setActiveMediaIndex((prev) =>
          Math.min((selectedPost.media?.length || 1) - 1, prev + 1),
        );
      }

      if (e.key === "Escape") {
        setSelectedPost(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedPost]);
  useEffect(() => {
  const postId = location.state?.postId;

  if (!postId || posts.length === 0) return;

  const targetPost = posts.find((post) => post._id === postId);

  if (targetPost) {
    setSelectedPost(targetPost);
    setActiveMediaIndex(0);
  }
}, [location.state, posts]);
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="animate-spin text-violet-500" size={30} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center text-gray-400 py-20">
        Unable to load profile.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#111111] text-white p-5 md:p-8">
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

              <button
                onClick={() => setIsEditOpen(true)}
                className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 transition text-sm font-medium"
              >
                Edit Profile
              </button>
            </div>

            {/* User Information */}
            <div className="mt-4">
              <h1 className="text-2xl font-bold">{user.name}</h1>
              <p className="text-gray-400 mt-1">@{user.username}</p>

              <p className="text-gray-300 mt-4 max-w-2xl">
                {user.bio ||
                  "Add a bio to tell other developers about yourself."}
              </p>
            </div>

            {/* Followers / Following */}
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
          <h2 className="text-lg font-semibold mb-4">Technical Skills</h2>

          {user.skills?.length ? (
            <div className="flex flex-wrap gap-3">
              {user.skills.map((skill) => (
                <span
                  key={skill}
                  className="px-4 py-2 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-400 text-sm"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No skills added yet.</p>
          )}
        </div>

        {/* Posts Section */}
        <div className="mt-6 bg-[#181818] border border-zinc-800 rounded-2xl p-6">
          <h2 className="text-lg font-semibold mb-5">
            Posts <span className="text-gray-500">({posts.length})</span>
          </h2>

          {loadingPosts ? (
            <div className="flex justify-center py-10">
              <Loader2 className="animate-spin text-violet-500" size={28} />
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p className="text-lg">No posts yet</p>
              <p className="text-sm mt-1">Your posts will appear here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {posts.map((post) => (
                <div
                  key={post._id}
                  onClick={() => {
                    setSelectedPost(post);
                    setActiveMediaIndex(0);
                  }}
                  className="aspect-square rounded-xl overflow-hidden bg-[#222] border border-zinc-800 relative group"
                >
                  {post.media?.length > 0 ? (
                    post.media[0].mediaType === "video" ? (
                      <video
                        src={post.media[0].url}
                        className="w-full h-full object-cover"
                        muted
                      />
                    ) : (
                      <img
                        src={post.media[0].url}
                        alt="Post"
                        className="w-full h-full object-cover"
                      />
                    )
                  ) : (
                    <div className="w-full h-full flex flex-col justify-between p-4 bg-gradient-to-br from-violet-500/10 via-[#222] to-[#181818]">
                      <div>
                        {post.postType === "project" && (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-violet-500/15 border border-violet-500/20 text-violet-400 text-xs font-medium">
                            PROJECT
                          </span>
                        )}

                        <p className="text-gray-200 text-sm font-medium leading-relaxed mt-4 line-clamp-6">
                          {post.content}
                        </p>
                      </div>

                      <span className="text-xs text-zinc-500">DevHive</span>
                    </div>
                  )}

                  {post.media?.length > 1 && (
                    <div className="absolute top-2 right-2 bg-black/70 rounded-md px-2 py-1 text-xs">
                      +{post.media.length - 1}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        {selectedPost && user && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-0 sm:p-4"
            onClick={() => setSelectedPost(null)}
          >
            {" "}
            <button
              onClick={() => setSelectedPost(null)}
              className="absolute top-3 right-3 z-50 p-2 rounded-full bg-black/70 text-white hover:bg-zinc-700 transition"
            >
              <X size={20} />
            </button>
            <div
              className="relative w-full max-w-5xl h-[100dvh] sm:h-[90dvh] grid grid-cols-1 grid-rows-[42%_58%] md:grid-cols-2 md:grid-rows-1 overflow-hidden rounded-none sm:rounded-2xl bg-[#181818]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Left Side - Post Media */}
              {/* <div className="bg-black flex items-center justify-center overflow-hidden">
  {selectedPost.media?.[0]?.mediaType === "image" ? (
    <img
      src={selectedPost.media[0].url}
      alt="Post"
      className="w-full h-full object-contain"
    />
  ) : selectedPost.media?.[0]?.mediaType === "video" ? (
    <video
      src={selectedPost.media[0].url}
      controls
      className="w-full h-full object-contain"
    />
  ) : (
    <div className="p-8 text-center text-gray-400">
      {selectedPost.content}
    </div>
  )}
</div> */}
              <div className="relative bg-black flex items-center justify-center overflow-hidden">
                {selectedPost.media?.[activeMediaIndex]?.mediaType ===
                "image" ? (
                  <img
                    src={selectedPost.media[activeMediaIndex].url}
                    alt="Post"
                    className="w-full h-full object-contain"
                  />
                ) : selectedPost.media?.[activeMediaIndex]?.mediaType ===
                  "video" ? (
                  <video
                    key={selectedPost.media[activeMediaIndex].url}
                    src={selectedPost.media[activeMediaIndex].url}
                    controls
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="p-8 text-center text-gray-400">
                    {selectedPost.content}
                  </div>
                )}

                {/* Previous Button */}
                {activeMediaIndex > 0 && (
                  <button
                    onClick={() => setActiveMediaIndex((prev) => prev - 1)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 
    bg-black/60 hover:bg-black/90 p-2 rounded-full 
    text-white transition-all duration-200"
                  >
                    <ChevronLeft size={24} />
                  </button>
                )}

                {/* Next Button */}
                {activeMediaIndex < (selectedPost.media?.length || 0) - 1 && (
                  <button
                    onClick={() => setActiveMediaIndex((prev) => prev + 1)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 
    bg-black/60 hover:bg-black/90 p-2 rounded-full 
    text-white transition-all duration-200"
                  >
                    <ChevronRight size={24} />
                  </button>
                )}

                {/* Media Counter */}
                {selectedPost.media?.length > 1 && (
                  <span className="absolute top-3 right-3 bg-black/70 px-3 py-1 rounded-full text-xs text-white">
                    {activeMediaIndex + 1}/{selectedPost.media.length}
                  </span>
                )}
              </div>
              <div className="overflow-y-auto min-h-0">
                <PostCard
                  isModal
                  hideMedia
                  commentId={location.state?.commentId}
                  {...selectedPost}
                  user={{
                    _id: user._id,
                    name: user.name,
                    username: user.username,
                    avatar: user.avatar || "",
                  }}
                  likes={selectedPost.likes?.length || 0}
                  comments={selectedPost.comments?.length || 0}
                  onDelete={(postId) => {
                    setPosts((prev) =>
                      prev.filter((post) => post._id !== postId),
                    );
                    setSelectedPost(null);
                  }}
                  onEdit={(updatedPost) => {
                    setPosts((prev) =>
                      prev.map((post) =>
                        post._id === updatedPost._id
                          ? { ...post, ...updatedPost }
                          : post,
                      ),
                    );
                    setSelectedPost(null);
                  }}
                />
              </div>
            </div>
          </div>
        )}
        {isEditOpen && (
          <EditProfile
            user={user}
            onClose={() => setIsEditOpen(false)}
            onUpdated={(updatedUser) => {
              setUser((prev) => (prev ? { ...prev, ...updatedUser } : prev));
            }}
          />
        )}
      </div>
    </div>
  );
};

export default MyProfile;
