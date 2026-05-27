import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Avatar from "../components/Avatar";
import Button from "../components/Button";
import { CONTACT_USERS } from "../data/mockData";
import { scheduleChatNotificationAsync } from "../utils/notifications";
import { colors, radius, spacing } from "../constants/theme";

function getUser(threadId, routeUser) {
  return routeUser || CONTACT_USERS.find((user) => user.id === threadId) || CONTACT_USERS[0];
}

export default function ChatScreen({ route }) {
  const insets = useSafeAreaInsets();
  const listRef = useRef(null);
  const threadId = route?.params?.threadId || "user-nadia";
  const user = getUser(threadId, route?.params?.user);
  const initialMessages = useMemo(
    () => [
      { id: "1", from: user.name, text: `Hai, ini chat dengan ${user.name}.` },
      { id: "2", from: "Saya", text: "Halo, chat terbuka dari daftar user PaceNook." },
    ],
    [user.name],
  );
  const [messages, setMessages] = useState(initialMessages);
  const [status, setStatus] = useState(null);

  useFocusEffect(
    useCallback(() => {
      listRef.current?.scrollToOffset({ offset: 0, animated: false });
    }, []),
  );

  useEffect(() => {
    setMessages(initialMessages);
    setStatus(null);
  }, [initialMessages]);

  const sendDemoReply = async () => {
    const nextMessage = {
      id: String(Date.now()),
      from: user.name,
      text: "Pesan baru masuk dari user ini.",
    };

    setMessages((current) => [...current, nextMessage]);
    try {
      const result = await scheduleChatNotificationAsync({
        threadId: user.id,
        seconds: 2,
        title: `Pesan dari ${user.name}`,
        body: nextMessage.text,
      });
      setStatus(result.ok ? "Notifikasi chat dijadwalkan." : result.message);
    } catch (error) {
      setStatus(error.message || "Notifikasi chat gagal dijadwalkan.");
    }
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + spacing.md }]}>
        <Avatar uri={user.avatar} name={user.name} size={48} />
        <View style={styles.headerText}>
          <Text style={styles.title}>{user.name}</Text>
          <Text style={styles.subtitle}>{user.handle} - {user.status}</Text>
        </View>
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const isMine = item.from === "Saya";

          return (
            <View style={[styles.bubble, isMine ? styles.mine : styles.theirs]}>
              <Text style={[styles.sender, isMine && styles.mineSender]}>{item.from}</Text>
              <Text style={[styles.message, isMine && styles.mineMessage]}>{item.text}</Text>
            </View>
          );
        }}
      />

      <View style={styles.footer}>
        <Button title="Simulasi Pesan Baru" icon="notifications-outline" onPress={sendDemoReply} />
        {status ? <Text style={styles.status}>{status}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  headerText: {
    flex: 1,
  },
  title: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "900",
  },
  subtitle: {
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  list: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  bubble: {
    maxWidth: "82%",
    padding: spacing.md,
    borderRadius: radius.md,
    gap: spacing.xs,
  },
  mine: {
    alignSelf: "flex-end",
    backgroundColor: colors.primary,
  },
  theirs: {
    alignSelf: "flex-start",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sender: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: "800",
  },
  mineSender: {
    color: "rgba(255,255,255,0.72)",
  },
  message: {
    color: colors.text,
    lineHeight: 20,
  },
  mineMessage: {
    color: "#FFFFFF",
  },
  footer: {
    padding: spacing.lg,
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  status: {
    color: colors.primary,
    fontWeight: "700",
  },
});
