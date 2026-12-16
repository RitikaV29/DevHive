import { Request, Response } from "express";
import Notification from "../models/notification.model";

export const getNotifications = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?._id;

    const notifications = await Notification.find({
      recipient: userId,
    })
      .populate("sender", "name username avatar").populate({
  path: "postId",
  select: "user",
  populate: {
    path: "user",
    select: "_id",
  },
}).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      notifications,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error,
    });
  }
};


export const getUnreadNotificationsCount = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?._id;
    const count=await Notification.countDocuments({ recipient: userId, isRead: false });
    return res.status(200).json({
      success: true,
      unreadCount: count,
    });
  }
  catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error,
    });
  }
}

export const markNotificationAsRead = async (
  req: Request,
  res: Response
) => {
  try {
    const userId = req.user?._id;
    const notificationId = req.params.id;

    const notification = await Notification.findOneAndUpdate(
      {
        _id: notificationId,
        recipient: userId,
      },
      {
        isRead: true,
      },
      {
        new: true,
      }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Notification marked as read",
      notification,
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Server Error",
      error,
    });
  }
};