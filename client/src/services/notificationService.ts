import api from "../api/axios"
import { API_ENDPOINTS } from "../constants/apiEndpoints"

export const getNotifications=async()=>{
  const response=await api.get(API_ENDPOINTS.NOTIFICATION.GET_NOTIFICATIONS);
  return response.data;
}
export const getUnreadNotificationCount=async()=>{
  const response=await api.get(API_ENDPOINTS.NOTIFICATION.GET_UNREAD_COUNT);
  return response.data;
}
export const markNotificationAsRead=async(notificationId:string)=>{
  const response=await api.put(API_ENDPOINTS.NOTIFICATION.MARK_AS_READ(notificationId));
  return response.data;
}