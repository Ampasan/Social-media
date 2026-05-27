import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Easing, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppIcon from "../components/AppIcon";
import ChatScreen from "../screens/ChatScreen";
import ContactsScreen from "../screens/ContactsScreen";
import HomeScreen from "../screens/HomeScreen";
import MapScreen from "../screens/MapScreen";
import PostDetailScreen from "../screens/PostDetailScreen";
import PostScreen from "../screens/PostScreen";
import ProfileScreen from "../screens/ProfileScreen";
import { colors } from "../constants/theme";

const Tab = createBottomTabNavigator();
const screenTransitionSpec = {
  animation: "timing",
  config: {
    duration: 240,
    easing: Easing.out(Easing.cubic),
  },
};

const visibleTabs = {
  Home: { label: "Home", icon: "home" },
  Post: { label: "Post", icon: "add-circle" },
  Contacts: { label: "Friends", icon: "people" },
  Map: { label: "Map", icon: "map" },
  Profile: { label: "Profile", icon: "person" },
};

function getIconName(routeName, focused) {
  const baseName = visibleTabs[routeName]?.icon || "ellipse";

  if (focused || baseName === "add-circle") {
    return baseName;
  }

  return `${baseName}-outline`;
}

function hiddenOptions(title) {
  return {
    title,
    headerShown: false,
    tabBarButton: () => null,
    tabBarItemStyle: {
      display: "none",
    },
  };
}

function GuardedTabButton({ navigation, routeName, onPress, ...props }) {
  const handlePress = (event) => {
    const state = navigation.getState();
    const activeRoute = state.routes[state.index];
    const postRoute = state.routes.find((route) => route.name === "Post");

    if (activeRoute?.name === "Post" && routeName !== "Post" && postRoute?.params?.hasPostDraft) {
      navigation.navigate("Post", {
        draftPromptRequestId: Date.now(),
        pendingRouteName: routeName,
      });
      return;
    }

    onPress?.(event);
  };

  return <Pressable {...props} onPress={handlePress} />;
}

export default function TabNavigator() {
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, 10);

  return (
    <Tab.Navigator
      backBehavior="history"
      screenOptions={({ route, navigation }) => ({
        headerStyle: {
          backgroundColor: colors.surface,
        },
        headerTitleStyle: {
          color: colors.text,
          fontWeight: "900",
        },
        headerShadowVisible: false,
        animation: "shift",
        transitionSpec: screenTransitionSpec,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "800",
        },
        tabBarItemStyle: {
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
        },
        tabBarLabel: visibleTabs[route.name]?.label || route.name,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 58 + bottomOffset,
          paddingTop: 6,
          paddingBottom: bottomOffset,
          paddingHorizontal: 0,
        },
        tabBarButton: (props) => (
          <GuardedTabButton {...props} navigation={navigation} routeName={route.name} />
        ),
        tabBarIcon: ({ focused, color, size }) => (
          <AppIcon name={getIconName(route.name, focused)} size={size} color={color} />
        ),
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: "PaceNook" }} />
      <Tab.Screen name="Post" component={PostScreen} options={{ title: "Post", headerShown: false }} />
      <Tab.Screen name="Contacts" component={ContactsScreen} options={{ title: "Teman", headerShown: false }} />
      <Tab.Screen name="Map" component={MapScreen} options={{ title: "Nearby Map" }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: "Profile" }} />

      <Tab.Screen name="Chat" component={ChatScreen} options={hiddenOptions("Chat")} />
      <Tab.Screen name="PostDetail" component={PostDetailScreen} options={hiddenOptions("Detail Post")} />
    </Tab.Navigator>
  );
}
