// controllers/userController.ts

import { Request, Response } from "express";
import User from "../models/user.model";
import mongoose from "mongoose";
import Notification from "../models/notification.model";

interface AuthRequest extends Request {
  user?: any;
}

// ================= GET PROFILE =================

export const getProfile = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-password")
      .populate("followers following", "name username email");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error,
    });
  }
};

// ================= GET ALL USERS =================



export const getAllUsers = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.user?._id as string;

    const { search, skill } = req.query as {
      search?: string;
      skill?: string;
    };

    const query: any = {
      _id: { $ne: userId },
      role: "user",
    };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { username: { $regex: search, $options: "i" } },
      ];
    }

    if (skill) {
      query.skills = {
        $regex: skill,
        $options: "i",
      };
    }

    // Get current user's following list
    const currentUser = await User.findById(userId)
      .select("following");

    const users = await User.find(query)
      .select("-password -email")
      .sort({ createdAt: -1 });

    const developers = users.map((user) => {
      const isFollowing = currentUser?.following?.some(
        (id) => id.toString() === user._id.toString()
      ) || false;

      // Check whether current user sent a request
      const hasRequested = user.followRequests?.some(
        (id) => id.toString() === userId.toString()
      ) || false;

      let followStatus: "none" | "requested" | "following" = "none";

      if (isFollowing) {
        followStatus = "following";
      } else if (hasRequested) {
        followStatus = "requested";
      }
      const developer = user.toObject();
      delete developer.followRequests; // Remove followRequests from the response

      return {
        ...developer,
        followStatus,
      };
    });

    res.status(200).json({
      success: true,
      totalUsers: developers.length,
      users: developers,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error,
    });
  }
};



// ================= UPDATE PROFILE =================

// export const updateProfile = async (
//   req: AuthRequest,
//   res: Response
// ) => {
//   try {
//     const {
//       name,
//       bio,
//       skills,
//       githubLink,
//       avatar,
//     } = req.body;

//    const updates: any = {};

// if (name !== undefined) updates.name = name;
// if (bio !== undefined) updates.bio = bio;
// if (skills !== undefined) updates.skills = skills;
// if (githubLink !== undefined) updates.githubLink = githubLink;
// if (avatar !== undefined) updates.avatar = avatar;

// const updatedUser = await User.findByIdAndUpdate(
//   req.user._id,
//   { $set: updates },
//   {
//     new: true,
//     runValidators: true,
//   }
// ).select("-password");

//     res.status(200).json({
//       success: true,
//       message: "Profile updated successfully",
//       updatedUser,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: "Server Error",
//       error,
//     });
//   }
// };

export const updateProfile = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const {
      name,
      username,
      email,
      bio,
      skills,
      githubLink,
      isPrivate,
    } = req.body;
const avatar = req.file
  ? (req.file as Express.Multer.File & { path: string }).path
  : undefined;
    const updates: any = {};

    if (name !== undefined) updates.name = name;
    if (username !== undefined) updates.username = username;
    if (email !== undefined) updates.email = email;
    if (bio !== undefined) updates.bio = bio;
    if (githubLink !== undefined) updates.githubLink = githubLink;
    if (avatar !== undefined) updates.avatar = avatar;
  if (isPrivate !== undefined) {
  updates.isPrivate = isPrivate === true || isPrivate === "true";
}
    if (skills !== undefined) {
      updates.skills =
        typeof skills === "string" ? JSON.parse(skills) : skills;
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      updatedUser,
    });
  } catch (error: any) {
    console.error("Error updating profile:", error);
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Username or email already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};
// ================= DELETE USER =================

export const deleteUser = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const user = await User.findByIdAndDelete(
      req.user._id
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.clearCookie("token");

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error,
    });
  }
};




export const followUser = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user._id;
   const targetUserId = Array.isArray(req.params.id)
  ? req.params.id[0]
  : req.params.id;
    if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    if (userId.toString() === targetUserId) {
      return res.status(400).json({
        success: false,
        message: "You cannot follow yourself",
      });
    }

    const targetUser = await User.findById(targetUserId);

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const alreadyFollowing = user.following?.some(
      (id) => id.toString() === targetUserId
    );

    if (alreadyFollowing) {
      return res.status(400).json({
        success: false,
        message: "You are already following this user",
      });
    }

    await Promise.all([
      User.findByIdAndUpdate(userId, {
        $addToSet: { following: targetUserId },
      }),
      User.findByIdAndUpdate(targetUserId, {
        $addToSet: { followers: userId },
      }),
    ]);

    return res.status(200).json({
      success: true,
      message: "User followed successfully",
    });
  } catch (error) {
    console.error("Follow user error:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const unfollowUser = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.user._id;
   const targetUserId = Array.isArray(req.params.id)
  ? req.params.id[0]
  : req.params.id;

    if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    if (userId.toString() === targetUserId) {
      return res.status(400).json({
        success: false,
        message: "You cannot unfollow yourself",
      });
    }

    const targetUser = await User.findById(targetUserId);
    const user = await User.findById(userId);

    if (!user || !targetUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const isFollowing = user.following?.some(
      (id) => id.toString() === targetUserId
    );

    if (!isFollowing) {
      return res.status(400).json({
        success: false,
        message: "You are not following this user",
      });
    }

    await Promise.all([
      User.findByIdAndUpdate(userId, {
        $pull: { following: targetUserId },
      }),
      User.findByIdAndUpdate(targetUserId, {
        $pull: { followers: userId },
      }),
    ]);

    return res.status(200).json({
      success: true,
      message: "User unfollowed successfully",
    });
  } catch (error) {
    console.error("Unfollow user error:", error);

    return res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};

export const sendFollowRequest = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.user._id;
    const targetUserId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;

    if (!targetUserId) {
      return res.status(400).json({
        success: false,
        message: "Target user ID is required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    if (userId.toString() === targetUserId) {
      return res.status(400).json({
        success: false,
        message: "You cannot follow yourself",
      });
    }

    const [user, targetUser] = await Promise.all([
      User.findById(userId),
      User.findById(targetUserId),
    ]);

    if (!user || !targetUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.following?.some(
      (id) => id.toString() === targetUserId
    )) {
      return res.status(400).json({
        success: false,
        message: "Already following this user",
      });
    }

    if (targetUser.isPrivate) {
      const alreadyRequested = targetUser.followRequests?.some(
        (id) => id.toString() === userId.toString()
      );
console.log("Target user privacy:", targetUser.isPrivate);
console.log("Current user:", userId.toString());
console.log("Target user:", targetUserId);
console.log("Following:", user.following);
console.log("Follow requests:", targetUser.followRequests);
      if (alreadyRequested) {
        return res.status(400).json({
          success: false,
          message: "Follow request already sent",
        });
      }

      targetUser.followRequests?.push(userId);
      await targetUser.save();

      await Notification.create({
        recipient: targetUserId,
        sender: userId,
        type: "follow_request"
      });

      return res.status(200).json({
        success: true,
        message: "Follow request sent successfully",
        status: "requested",
      });
    }

    await Promise.all([
      User.findByIdAndUpdate(userId, {
        $addToSet: { following: targetUserId },
      }),
      User.findByIdAndUpdate(targetUserId, {
        $addToSet: { followers: userId },
      }),
    ]);

    return res.status(200).json({
      success: true,
      message: "User followed successfully",
      status: "following",
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
      error,
    });
  }
};

export const cancelFollowRequest = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.user._id;
    const targetUserId = Array.isArray(req.params.id)
      ? req.params.id[0]
      : req.params.id;

    if (!targetUserId) {
      return res.status(400).json({
        success: false,
        message: "Target user ID is required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(targetUserId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const targetUser = await User.findById(targetUserId);

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const requestExists = targetUser.followRequests?.some(
      (id) => id.toString() === userId.toString()
    );

    if (!requestExists) {
      return res.status(400).json({
        success: false,
        message: "No pending follow request found",
      });
    }

    await User.findByIdAndUpdate(targetUserId, {
      $pull: { followRequests: userId },
    });

    return res.status(200).json({
      success: true,
      message: "Follow request cancelled successfully",
      status: "none",
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error,
    });
  }
};


export const getFollowRequest=async(req: AuthRequest, res: Response)=>{
  try{
    const userId=req.user._id;
    const user=await User.findById(userId).select("followRequests").populate("followRequests", "name username avatar bio skills");
    if(!user){
      return res.status(404).json({
        success:false,
        message:"User not found"
      });
    }
    return res.status(200).json({
      success:true,
      requests:user.followRequests || [],
    });
  }
  catch(error){
    return res.status(500).json({
      success:false,
      message:"Server Error",
      error
    });
  }
}


export const acceptFollowRequest = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.user?._id;
   const requesterId = Array.isArray(req.params.id)
  ? req.params.id[0]
  : req.params.id;

  if (!mongoose.Types.ObjectId.isValid(requesterId)) {
  return res.status(400).json({
    success: false,
    message: "Invalid requester ID",
  });
}
    const user = await User.findById(userId);
    const requester = await User.findById(requesterId);

    if (!user || !requester) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    const hasRequest = user.followRequests?.some(
      (id) => id.toString() === requesterId
    );

    if (!hasRequest) {
      return res.status(400).json({
        success: false,
        message: "No follow request from this user",
      });
    }
user.followRequests = user.followRequests?.filter(
  (id) => id.toString() !== requesterId
);

    user.followers?.push(new mongoose.Types.ObjectId(requesterId));
requester.following?.push(new mongoose.Types.ObjectId(userId));

    await Promise.all([
      user.save(),
      requester.save(),
    ]);
   await Notification.updateMany(
  {
    recipient: userId,
    sender: requesterId,
    type: "follow_request",
    isRead: false,
  },
  {
    isRead: true,
  }
);

await Notification.create({
  recipient: requesterId,
  sender: userId,
  type: "follow_accepted",
});
    return res.status(200).json({
      success: true,
      message: "Follow request accepted successfully",
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error,
    });
  }
};

export const rejectFollowRequest=async(req: AuthRequest, res: Response)=>{
  try{
    const userId=req.user?._id;
   const requesterId = Array.isArray(req.params.id)
  ? req.params.id[0]
  : req.params.id;
  if (!mongoose.Types.ObjectId.isValid(requesterId)) {
  return res.status(400).json({
    success: false,
    message: "Invalid requester ID",
  });
}
  const user=await User.findById(userId);
  if(!user){
    return res.status(404).json({
      success:false,
      message:"User not found"
    });

  }
  const requester = await User.findById(requesterId);

if (!requester) {
  return res.status(404).json({
    success: false,
    message: "Requester not found",
  });
}
  const hasRequest=user.followRequests?.some(
    (id)=>id.toString()===requesterId
  );  
  if(!hasRequest){
    return res.status(400).json({
      success:false,
      message:"No follow request from this user"
    });
  }
  user.followRequests=user.followRequests?.filter(
    (id)=>id.toString()!==requesterId
  );
  await user.save();
  await Notification.updateMany(
  {
    recipient: userId,
    sender: requesterId,
    type: "follow_request",
    isRead: false,
  },
  {
    isRead: true,
  }
);
  return res.status(200).json({
    success:true,
    message:"Follow request rejected successfully"
  });
  
}catch(error){
    return res.status(500).json({
      success:false,
      message:"Server Error",
      error
    });
  }
}


export const getUserById=async(req: AuthRequest, res: Response)=>{
  try{
    const userId=String(req.params.id);
    if(!mongoose.Types.ObjectId.isValid(userId)){
      return res.status(400).json({
        success:false,
        message:"Invalid user ID"
      });
    }
    const user=await User.findById(userId).select("-password");
    const currentUserId = req.user?._id;

const isFollowing = user?.followers?.some(
  (id) => id.toString() === currentUserId?.toString()
);

const isRequested = user?.followRequests?.some(
  (id) => id.toString() === currentUserId?.toString()
);


const followStatus = isFollowing
  ? "following"
  : isRequested
  ? "requested"
  : "none";
    if(!user){
      return res.status(404).json({
        success:false,
        message:"User not found"
      });
    }
    
    return res.status(200).json({
      success:true,
      user:{
        ...user.toObject(),
        followStatus
      }
    });


  }catch(error){
    return res.status(500).json({
      success:false,
      message:"Server Error",
      error
    });
  }
}