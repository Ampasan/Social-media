import { useEffect, useRef } from "react";
import { Linking } from "react-native";
import { StatusBar } from "expo-status-bar";
import * as Notifications from "expo-notifications";
import { NavigationContainer, createNavigationContainerRef } from "@react-navigation/native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import AppNavigator from "./src/navigation/AppNavigator";
import { PostsProvider } from "./src/context/PostsContext";
import { getPostIdFromUrl, POST_SHARE_ORIGIN } from "./src/utils/postLinks";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

const navigationRef = createNavigationContainerRef();
const linking = {
  prefixes: Array.from(new Set([POST_SHARE_ORIGIN, "myapp://"].filter(Boolean))),
  config: {
    screens: {
      Home: "",
      Post: "buat-post",
      Contacts: "kontak",
      Map: "map",
      Profile: "profile",
      Chat: "chat/:threadId",
      PostDetail: "post/:postId",
    },
  },
};

function parseDeepLink(url) {
  if (!url) {
    return null;
  }

  const postId = getPostIdFromUrl(url);

  if (postId) {
    return { name: "PostDetail", params: { postId } };
  }

  const cleanedUrl = url.replace("myapp://", "").replace(/^\/+/, "");
  const [screen, id] = cleanedUrl.split("/");

  if (screen === "chat" && id) {
    return { name: "Chat", params: { threadId: id } };
  }

  if (screen === "profile") {
    return { name: "Profile" };
  }

  return null;
}

function navigateFromUrl(url) {
  const route = parseDeepLink(url);

  if (route && navigationRef.isReady()) {
    navigationRef.navigate(route.name, route.params);
  }

  return route;
}

function navigateFromNotificationData(data) {
  if (data?.url) {
    return navigateFromUrl(String(data.url));
  }

  if (data?.screen === "Chat" && navigationRef.isReady()) {
    navigationRef.navigate("Chat", { threadId: data.threadId || "thread-001" });
  }

  if (data?.screen === "Home" && navigationRef.isReady()) {
    navigationRef.navigate("Home");
  }

  return null;
}

export default function App() {
  const pendingUrlRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    async function loadInitialIntent() {
      const [initialUrl, notificationResponse] = await Promise.all([
        Linking.getInitialURL(),
        Notifications.getLastNotificationResponseAsync(),
      ]);

      if (!isMounted) {
        return;
      }

      pendingUrlRef.current =
        initialUrl || notificationResponse?.notification.request.content.data?.url || null;

      if (pendingUrlRef.current && navigationRef.isReady()) {
        navigateFromUrl(pendingUrlRef.current);
        pendingUrlRef.current = null;
      }
    }

    loadInitialIntent();

    const linkSubscription = Linking.addEventListener("url", ({ url }) => {
      if (!navigateFromUrl(url)) {
        pendingUrlRef.current = url;
      }
    });

    const notificationSubscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data;
      const route = navigateFromNotificationData(data);

      if (!route && data?.url) {
        pendingUrlRef.current = String(data.url);
      }
    });

    return () => {
      isMounted = false;
      linkSubscription.remove();
      notificationSubscription.remove();
    };
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <PostsProvider>
          <NavigationContainer
            ref={navigationRef}
            linking={linking}
            onReady={() => {
              if (pendingUrlRef.current) {
                navigateFromUrl(pendingUrlRef.current);
                pendingUrlRef.current = null;
              }
            }}
          >
            <StatusBar style="auto" />
            <AppNavigator />
          </NavigationContainer>
        </PostsProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
