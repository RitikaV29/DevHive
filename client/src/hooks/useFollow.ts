import { useMutation, useQueryClient } from "@tanstack/react-query";
import { acceptFollowRequest, rejectFollowRequest } from "../services/userService";

export const useAcceptFollowRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: acceptFollowRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({
        queryKey: ["unreadNotificationsCount"],
      });
      queryClient.invalidateQueries({ queryKey: ["followRequests"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });
};

export const useRejectFollowRequest = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: rejectFollowRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({
        queryKey: ["unreadNotificationsCount"],
      });
      queryClient.invalidateQueries({ queryKey: ["followRequests"] });
    },
  });
};