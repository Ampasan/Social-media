import { Animated, Pressable, StyleSheet, Text, View } from "react-native";
import AppIcon from "./AppIcon";
import Avatar from "./Avatar";
import { spacing } from "../constants/theme";
import { getPostTimeLabel } from "../utils/postTime";

const HIT_SLOP = { top: 14, right: 14, bottom: 14, left: 14 };

function IconButton({ icon, onPress, disabled }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={HIT_SLOP}
      style={({ pressed }) => [styles.iconButton, pressed && styles.pressed, disabled && styles.disabled]}
    >
      <AppIcon name={icon} size={34} color="#FFFFFF" />
    </Pressable>
  );
}

export function PostImageViewerHeader({
  insets,
  controlsProgress,
  detailsVisible,
  translateY,
  busyAction,
  onRequestClose,
  onOpenMenu,
}) {
  return (
    <Animated.View
      pointerEvents={detailsVisible ? "auto" : "none"}
      style={[
        styles.header,
        {
          paddingTop: Math.max(insets.top + spacing.xs, spacing.md),
          opacity: controlsProgress,
          transform: [{ translateY }],
        },
      ]}
    >
      <IconButton icon="close-outline" onPress={onRequestClose} disabled={!!busyAction} />
      <IconButton icon="ellipsis-vertical" onPress={onOpenMenu} disabled={!!busyAction} />
    </Animated.View>
  );
}

export function PostImageViewerFooter({
  insets,
  controlsProgress,
  detailsVisible,
  translateY,
  currentPost,
  isLiked,
  likesCount,
  commentsCount,
  busyAction,
  status,
  onLike,
  onComments,
  onShare,
}) {
  if (!currentPost) {
    return null;
  }

  return (
    <Animated.View
      pointerEvents={detailsVisible ? "auto" : "none"}
      style={[
        styles.footer,
        {
          paddingBottom: Math.max(insets.bottom, spacing.lg),
          opacity: controlsProgress,
          transform: [{ translateY }],
        },
      ]}
    >
      <View style={styles.authorRow}>
        <Avatar uri={currentPost.authorAvatar} name={currentPost.author} size={38} />
        <View style={styles.authorText}>
          <Text style={styles.author}>{currentPost.author}</Text>
          <Text style={styles.meta}>{getPostTimeLabel(currentPost)}</Text>
        </View>
      </View>
      <Text style={styles.caption}>{currentPost.caption}</Text>
      <View style={styles.metrics}>
        <Pressable onPress={onLike} style={({ pressed }) => [styles.metric, pressed && styles.pressed]}>
          <AppIcon name={isLiked ? "heart" : "heart-outline"} size={24} color="#FFFFFF" />
          <Text style={styles.metricText}>{likesCount}</Text>
        </Pressable>
        <Pressable onPress={onComments} style={({ pressed }) => [styles.metric, pressed && styles.pressed]}>
          <AppIcon name="chatbubble-outline" size={23} color="#FFFFFF" />
          <Text style={styles.metricText}>{commentsCount}</Text>
        </Pressable>
        <Pressable
          onPress={onShare}
          disabled={!!busyAction}
          style={({ pressed }) => [styles.metric, pressed && styles.pressed, busyAction && styles.disabled]}
        >
          <AppIcon name="share-social-outline" size={23} color="#FFFFFF" />
          <Text style={styles.metricText}>{busyAction === "share" ? "Membuka" : "Bagikan"}</Text>
        </Pressable>
      </View>
      {status ? <Text style={styles.status}>{status}</Text> : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
  },
  iconButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 2,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    backgroundColor: "rgba(0,0,0,0.72)",
  },
  authorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  authorText: {
    flex: 1,
  },
  author: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
  meta: {
    color: "rgba(255,255,255,0.72)",
    fontSize: 12,
    marginTop: 2,
  },
  caption: {
    color: "#FFFFFF",
    fontSize: 16,
    lineHeight: 23,
    marginTop: spacing.md,
  },
  metrics: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xl,
    marginTop: spacing.md,
  },
  metric: {
    minHeight: 32,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  metricText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
  },
  status: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
    marginTop: spacing.sm,
  },
  pressed: {
    opacity: 0.72,
  },
  disabled: {
    opacity: 0.5,
  },
});
