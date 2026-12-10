
import api from "../api/axios";
import { API_ENDPOINTS } from "../constants/apiEndpoints";

export const getAllUsers = async (
  search?: string,
  skill?: string
) => {
  const response = await api.get(
    API_ENDPOINTS.USER.GET_ALL_USERS,
    {
      params: {
        search,
        skill,
      },
    }
  );

  return response.data;
};


export const getMyProfile=async()=>{

  const response=await api.get(API_ENDPOINTS.USER.PROFILE)
  return response.data;
}
export const updateMyProfile=async(formData:FormData)=>{
  const response=await api.put(API_ENDPOINTS.USER.UPDATE_PROFILE,formData)
  return response.data;
}

export const followUser=async(targetUserId:string)=>{
  const response=await api.post(API_ENDPOINTS.USER.FOLLOW_USER(targetUserId))
  return response.data;
}

export const unfollowUser=async(targetUserId:string)=>{
  const response=await api.delete(API_ENDPOINTS.USER.UNFOLLOW_USER(targetUserId))
  return response.data;
}

export const sendFollowRequest=async(targetUserId:string)=>{
  const response=await api.post(API_ENDPOINTS.USER.SEND_FOLLOW_REQUEST(targetUserId))
  return response.data;
}

export const cancelFollowRequest=async(targetUserId:string)=>{
  const response=await api.delete(API_ENDPOINTS.USER.CANCEL_FOLLOW_REQUEST(targetUserId))
  return response.data;
}

export const getFollowRequest=async()=>{
  const response=await api.get(API_ENDPOINTS.USER.GET_FOLLOW_REQUESTS)
  return response.data;
}

export const acceptFollowRequest=async(requesterId:string)=>{
  const response=await api.put(API_ENDPOINTS.USER.ACCEPT_FOLLOW_REQUEST(requesterId))
  return response.data;
}
 export const rejectFollowRequest=async(requesterId:string)=>{
  const response=await api.put(API_ENDPOINTS.USER.REJECT_FOLLOW_REQUEST(requesterId))
  return response.data;
 }

 export const getUserById=async(userId:string)=>{
  const response=await api.get(API_ENDPOINTS.USER.GET_USER_BY_ID(userId))
  return response.data;
 }

