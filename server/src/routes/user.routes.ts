// routes/userRoutes.ts

import express from "express";

import {
  getProfile,
  getAllUsers,
  getSingleUser,
  updateProfile,
  deleteUser,
  followUser,
  unfollowUser,
  sendFollowRequest,
  cancelFollowRequest,
  
  getFollowRequest,
  acceptFollowRequest,
  rejectFollowRequest,
  
} from "../controllers/user.controller";



import { protect } from "../middleware/authmiddleware";
import upload from "../middleware/multer";

const router = express.Router();

// protected routes
router.get("/profile", protect, getProfile);

router.put("/profile/update", protect,upload("avatars").single("avatar"), updateProfile);

router.delete("/profile/delete", protect, deleteUser);

router.get("/all", protect, getAllUsers);


router.get("/:id/getSingle/profile", getSingleUser);
router.post("/:id/follow", protect, followUser);
router.delete("/:id/unfollow", protect, unfollowUser);
router.post("/:id/followRequest", protect, sendFollowRequest);
router.delete("/:id/unfollowRequest", protect, cancelFollowRequest);
router.get("/follow-requests", protect, getFollowRequest);
router.put("/:id/accept-follow-request", protect, acceptFollowRequest);
router.put("/:id/reject-follow-request", protect, rejectFollowRequest);
export default router;