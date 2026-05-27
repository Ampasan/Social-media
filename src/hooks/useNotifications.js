import { useCallback, useEffect, useState } from "react";
import * as Notifications from "expo-notifications";
import {
  registerForPushNotifications,
  scheduleChatNotificationAsync,
} from "../utils/notifications";

export function useNotifications() {
  const [pushToken, setPushToken] = useState(null);
  const [message, setMessage] = useState("Menyiapkan notifikasi...");
  const [lastNotification, setLastNotification] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function register() {
      const result = await registerForPushNotifications();

      if (!isMounted) {
        return;
      }

      setPushToken(result.token);
      setMessage(result.ok ? "Push token siap." : result.message);
    }

    register();

    const receivedSubscription = Notifications.addNotificationReceivedListener((notification) => {
      setLastNotification(notification);
    });

    return () => {
      isMounted = false;
      receivedSubscription.remove();
    };
  }, []);

  const sendChatNotification = useCallback(async (threadId = "chat-demo") => {
    const result = await scheduleChatNotificationAsync({ threadId });
    setMessage(result.ok ? "Notifikasi chat dijadwalkan." : result.message);
    return result;
  }, []);

  return {
    pushToken,
    message,
    lastNotification,
    sendChatNotification,
  };
}
