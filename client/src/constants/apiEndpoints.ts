export const API_ENDPOINTS = {
  // ========================================
  // AUTH ENDPOINTS
  // ========================================

  AUTH: {
    REGISTER: "/api/auth/register",
    LOGIN: "/api/auth/login",
    LOGOUT: "/api/auth/logout",
    ME:"/api/auth/me"
  },

  // ========================================
  // USER ENDPOINTS
  // ========================================

  USER: {
    PROFILE: "/api/user/profile",

    UPDATE_PROFILE: "/api/user/profile/update",

    DELETE_PROFILE: "/api/user/profile/delete",

    GET_ALL_USERS: "/api/user/all",
    

    GET_USER_BY_ID: (id: string) =>
      `/api/user/${id}/userProfile`,
    FOLLOW_USER: (id: string) => `/api/user/${id}/follow`,
    UNFOLLOW_USER: (id: string) => `/api/user/${id}/unfollow`,
    SEND_FOLLOW_REQUEST: (id: string) => `/api/user/${id}/followRequest`,
    CANCEL_FOLLOW_REQUEST: (id: string) => `/api/user/${id}/unfollowRequest`,
    GET_FOLLOW_REQUESTS: "/api/user/follow-requests",
    ACCEPT_FOLLOW_REQUEST: (id: string) => `/api/user/${id}/accept-follow-request`,
    REJECT_FOLLOW_REQUEST: (id: string) => `/api/user/${id}/reject-follow-request`,
  },

  // ========================================
  // POST ENDPOINTS
  // ========================================

  POST: {
    CREATE_POST: "/api/post/createPost",

    GET_POST_BY_USER:
      "/api/post/getPostByUserId",
    
    GET_ALL_POSTS: "/api/post/getAllPosts",  

    DELETE_POST:`/api/post/deletePost`,
    UPDATE_POST:`/api/post/updatePost`,
    LIKE_POST:`/api/post/likePost`,
    TOGGLE_SAVE_POST:`/api/post/toggleSavePost`,
    GET_POSTS_BY_PROFILE_USER_ID:`/api/post/getPost`
  },

  // ========================================
  // COMMENT ENDPOINTS
  // ========================================
  COMMENT: {
    CREATE_COMMENT: (postId: string) => `/api/comment/createComment/${postId}`,
    GET_COMMENTS_BY_POST_ID: (postId: string) => `/api/comment/getCommentsByPostId/${postId}`,
    DELETE_COMMENT: (commentId: string) => `/api/comment/deleteComment/${commentId}`,
    CREATE_REPLY: (postId: string) => `/api/comment/reply/${postId}`,
  },

  NOTIFICATION:{
    GET_NOTIFICATIONS:"/api/notification/notifications",
    GET_UNREAD_COUNT:"/api/notification/unread-count",
    MARK_AS_READ:(id:string)=>`/api/notification/mark-as-read/${id}`
  }
};