import { useCallback, useRef } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppIcon from "../components/AppIcon";
import Avatar from "../components/Avatar";
import { CONTACT_USERS } from "../data/mockData";
import { colors, radius, spacing } from "../constants/theme";

export default function ContactsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const listRef = useRef(null);

  useFocusEffect(
    useCallback(() => {
      listRef.current?.scrollToOffset({ offset: 0, animated: false });
    }, []),
  );

  const openChat = (user) => {
    navigation.navigate("Chat", {
      threadId: user.id,
      user,
    });
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
        <Text style={styles.title}>Teman PaceNook</Text>
        <Text style={styles.subtitle}>Pilih teman untuk memulai obrolan.</Text>
      </View>

      <FlatList
        ref={listRef}
        data={CONTACT_USERS}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable onPress={() => openChat(item)} style={({ pressed }) => [styles.user, pressed && styles.pressed]}>
            <Avatar uri={item.avatar} name={item.name} size={48} />
            <View style={styles.userText}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.detail}>{item.handle} - {item.status}</Text>
            </View>
            <AppIcon name="chevron-forward" size={20} color={colors.textMuted} />
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    gap: spacing.xs,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "900",
  },
  subtitle: {
    color: colors.textMuted,
    lineHeight: 20,
  },
  list: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  user: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: {
    opacity: 0.72,
  },
  userText: {
    flex: 1,
  },
  name: {
    color: colors.text,
    fontWeight: "900",
  },
  detail: {
    color: colors.textMuted,
    marginTop: 2,
  },
});
