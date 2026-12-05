const express=require("express");
const router=express.Router();
import { getNotifications, getUnreadNotificationsCount,markNotificationAsRead } from "../controllers/notification.controller";
import { protect } from "../middleware/authmiddleware";
router.get("/notifications",protect, getNotifications);
router.get("/unread-count",protect, getUnreadNotificationsCount);
router.put("/mark-as-read/:id",protect, markNotificationAsRead);

export default router;