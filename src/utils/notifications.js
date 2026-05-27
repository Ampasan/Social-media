import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";

const CHAT_CHANNEL_ID = "chat";

export async function configureAndroidNotificationChannelAsync() {
  if (Platform.OS !== "android") {
    return;
  }

  await Notifications.setNotificationChannelAsync(CHAT_CHANNEL_ID, {
    name: "Chat",
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 250, 250, 250],
    lightColor: "#1877F2",
  });
}

export async function requestNotificationPermissionAsync() {
  const currentPermission = await Notifications.getPermissionsAsync();
  let finalStatus = currentPermission.status;

  if (currentPermission.status !== "granted") {
    const requestedPermission = await Notifications.requestPermissionsAsync();
    finalStatus = requestedPermission.status;
  }

  return finalStatus === "granted";
}

export async function registerForPushNotifications() {
  await configureAndroidNotificationChannelAsync();

  if (!Device.isDevice) {
    return {
      ok: false,
      token: null,
      message: "Push token hanya tersedia di device nyata. Local notification tetap bisa dites.",
    };
  }

  const granted = await requestNotificationPermissionAsync();

  if (!granted) {
    return {
      ok: false,
      token: null,
      message: "Izin notifikasi ditolak.",
    };
  }

  try {
    const token = await Notifications.getExpoPushTokenAsync();
    return { ok: true, token: token.data };
  } catch (error) {
    return {
      ok: false,
      token: null,
      message: error.message,
    };
  }
}

export async function scheduleChatNotificationAsync({
  threadId = "chat-demo",
  seconds = 2,
  title = "Pesan baru",
  body = "Ada pesan baru di thread chat.",
} = {}) {
  await configureAndroidNotificationChannelAsync();

  const granted = await requestNotificationPermissionAsync();

  if (!granted) {
    return {
      ok: false,
      message: "Izin notifikasi ditolak.",
    };
  }

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data: {
        screen: "Chat",
        threadId,
        url: `myapp://chat/${threadId}`,
      },
      sound: "default",
      priority: Notifications.AndroidNotificationPriority.HIGH,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds,
      channelId: CHAT_CHANNEL_ID,
    },
  });

  return { ok: true, notificationId };
}

export async function schedulePostCreatedNotificationAsync() {
  await configureAndroidNotificationChannelAsync();

  const granted = await requestNotificationPermissionAsync();

  if (!granted) {
    return {
      ok: false,
      message: "Izin notifikasi ditolak.",
    };
  }

  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: "Post PaceNook berhasil",
      body: "Post kamu sudah dibuat dan siap dilihat.",
      data: { screen: "Home" },
      sound: "default",
      priority: Notifications.AndroidNotificationPriority.HIGH,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 1,
      channelId: CHAT_CHANNEL_ID,
    },
  });

  return { ok: true, notificationId };
}

export async function scheduleLocalNotification(judul, isi, detik = 2) {
  return scheduleChatNotificationAsync({
    title: judul,
    body: isi,
    seconds: detik,
  });
}

export async function cancelAllNotifications() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
