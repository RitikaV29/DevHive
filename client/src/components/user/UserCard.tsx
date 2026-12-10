import { useState } from "react";
import { cancelFollowRequest, followUser, sendFollowRequest, unfollowUser } from "../../services/userService";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

interface User {
  _id: string;
  name: string;
  username: string;
  avatar?: string;
  bio?: string;
  skills?: string[];
  followers?: string[];
  following?: string[];
  githubLink?: string;
  followStatus: "none" | "requested" | "following";
}

interface UserCardProps {
  developer: User;
}

const UserCard = ({ developer }: UserCardProps) => {
  const [followStatus, setFollowStatus] = useState<
  "none" | "requested" | "following"
>(developer.followStatus || "none");


   const[followersCount,setFollowersCount]=useState(developer.followers?.length || 0)
  const [loading, setLoading] = useState(false);

  const navigate=useNavigate();
// const handleFollowToggle = async () => {
//   if (isFollowing) {
//    const result = await Swal.fire({
//   title: `Unfollow @${developer.username}?`,
//   showCancelButton: true,
//   confirmButtonText: "Unfollow",
//   cancelButtonText: "Cancel",
//   reverseButtons: true,
//   icon: undefined,
//   width: "340px",
//   padding: "1.2rem",
//   background: "#181818",
//   color: "#ffffff",
//   confirmButtonColor: "#7c3aed",
//   cancelButtonColor: "#27272a",
//   customClass: {
//   popup: "rounded-2xl",
//   title: "!text-sm !font-medium !mb-4",
//   confirmButton: "rounded-md px-3 py-2 !text-sm",
//   cancelButton: "rounded-md px-3 py-2 !text-sm",
// },
// });

//     if (!result.isConfirmed) return;
//   }

//   try {
//     setLoading(true);

//     if (isFollowing) {
//       await unfollowUser(developer._id);
//       setIsFollowing(false);
//       setFollowersCount((prev) => Math.max(0, prev - 1));
//     } else {
//       await followUser(developer._id);
//       setIsFollowing(true);
//       setFollowersCount((prev) => prev + 1);
//     }
//   } catch (error) {
//     console.error("Follow action failed:", error);
//     Swal.fire({
//       title: "Something went wrong",
//       text: "Please try again.",
//       icon: "error",
//       background: "#181818",
//       color: "#ffffff",
//     });
//   } finally {
//     setLoading(false);
//   }
// };
  
const handleFollow = async () => {
  try {
    setLoading(true);

    if (followStatus === "following") {
      // Existing unfollow confirmation logic yahan rahega
      const result = await Swal.fire({
        title: `Unfollow @${developer.username}?`,
        showCancelButton: true,
        confirmButtonText: "Unfollow",
        cancelButtonText: "Cancel",
        reverseButtons: true,
        width: "300px",
        background: "#181818",
        color: "#ffffff",
        confirmButtonColor: "#7c3aed",
        cancelButtonColor: "#27272a",
      });

      if (!result.isConfirmed) return;

      await unfollowUser(developer._id);
      setFollowStatus("none");
      setFollowersCount((prev) => Math.max(0, prev - 1));

    } else if (followStatus === "requested") {
      await cancelFollowRequest(developer._id);
      setFollowStatus("none");

    } else {
      const response = await sendFollowRequest(developer._id);

      setFollowStatus(response.status);

      if (response.status === "following") {
        setFollowersCount((prev) => prev + 1);
      }
    }
  } catch (error:any) {
    console.error("Follow action failed:", error.response?.data?.message || error.message);
  } finally {
    setLoading(false);
  }
};

return (
    <div onClick={() => navigate(`/userDashboard/profile/${developer._id}`)} className="bg-[#181818] border border-zinc-800 rounded-2xl p-5 hover:border-violet-500/50 transition-all">

      {/* Profile */}
      {/* Profile */}
<div className="flex items-center gap-3">
  {developer.avatar ? (
    <img
      src={developer.avatar}
      alt={developer.name}
      className="w-14 h-14 rounded-full object-cover shrink-0"
    />
  ) : (
    <div className="w-14 h-14 rounded-full bg-violet-600 flex items-center justify-center text-white text-xl font-semibold shrink-0">
      {developer.name?.charAt(0)?.toUpperCase()}
    </div>
  )}

  <div className="min-w-0 flex-1">
    <h3 className="text-white font-semibold truncate">
      {developer.name}
    </h3>
    <p className="text-gray-400 text-sm">
      @{developer.username}
    </p>
  </div>

  <button

  onClick={(e) => {
    e.stopPropagation();
    handleFollow();
  }}
  disabled={loading}
  className={`px-4 py-1.5 rounded-lg text-sm font-medium transition ${
    followStatus === "following"
      ? "bg-zinc-800 text-white hover:bg-red-500/20 hover:text-red-400"
      : followStatus === "requested"
      ? "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
      : "bg-violet-600 text-white hover:bg-violet-700"
  } disabled:opacity-50`}
>
  {loading
    ? "Please wait..."
    : followStatus === "following"
    ? "Following"
    : followStatus === "requested"
    ? "Requested"
    : "Follow"}
</button>
</div>

      {/* Bio */}
      <p className="text-gray-400 text-sm mt-4 line-clamp-2">
        {developer.bio || "No bio available."}
      </p>

      {/* Skills */}
      <div className="flex flex-wrap gap-2 mt-4">
        {developer.skills?.length ? (
          developer.skills.map((skill) => (
            <span
              key={skill}
              className="px-3 py-1 text-xs rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/20"
            >
              {skill}
            </span>
          ))
        ) : (
          <span className="text-gray-500 text-xs">
            No skills added
          </span>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-5 pt-4 border-t border-zinc-800">

        <div className="flex gap-4 text-xs text-gray-400">
          <span>{followersCount} Followers</span>
          <span>{developer.following?.length || 0} Following</span>
        </div>

        {developer.githubLink && (
          <a
            onClick={(e) => e.stopPropagation()}
            href={developer.githubLink}
            target="_blank"
            rel="noopener noreferrer"
            className="text-violet-400 text-sm hover:text-violet-300"
          >
            GitHub ↗
          </a>
        )}

      </div>
       
    </div>
  );
};

export default UserCard;
