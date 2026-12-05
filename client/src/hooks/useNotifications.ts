import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getNotifications, getUnreadNotificationCount, markNotificationAsRead } from "../services/notificationService";
export const useNotifications=()=>{
  return useQuery(
    {
      queryKey: ["notifications"],
      queryFn:getNotifications,
    }
  )
}
export const useUnreadNotificationCount=()=>{
  return useQuery({
    queryKey:["unreadNotificationCount"],
    queryFn:getUnreadNotificationCount,
    refetchInterval:3000
  })
}

export const useMarkNotificationAsRead = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: markNotificationAsRead,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["notifications"],
      });

      queryClient.invalidateQueries({
        queryKey: ["unreadNotificationsCount"],
      });
    },
  });
};