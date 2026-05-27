import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { useEffect, useState } from "react";
import ActionSheet from "./ActionSheet";
import Avatar from "./Avatar";
import AppIcon from "./AppIcon";
import Divider from "./Divider";
import { usePosts } from "../context/PostsContext";
import { getPostImageFilterStyle } from "../utils/imageFilters";
import { saveToAppAlbumAsync } from "../utils/mediaLibrary";
import { getPostTimeLabel } from "../utils/postTime";
import { sharePostLink } from "../utils/sharing";
import { colors, radius, spacing } from "../constants/theme";

const HIT_SLOP = { top: 12, right: 12, bottom: 12, left: 12 };

function ActionButton({ icon, label, onPress, disabled, active }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}
    >
      <AppIcon
        name={icon}
        size={20}
        color={active ? colors.primary : disabled ? colors.textMuted : colors.text}
      />
      <Text style={[styles.actionText, active && styles.activeText, disabled && styles.muted]}>
        {label}
      </Text>
    </Pressable>
  );
}

function getSafeAspectRatio(width, height) {
  if (!width || !height) {
    return 1;
  }

  return Math.max(0.55, Math.min(width / height, 1.9));
}

export default function PostCard({ post, onOpenPost, onOpenImage, onOpenComments }) {
  const { currentUser, deletePost, getPostLikeCount, isPostLiked, togglePostLike } = usePosts();
  const [status, setStatus] = useState(null);
  const [busyAction, setBusyAction] = useState(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const imageUri = post.imageUri || post.imageUrl;
  const imageFilterStyle = getPostImageFilterStyle(post);
  const [imageAspectRatio, setImageAspectRatio] = useState(1);
  const liked = isPostLiked(post.id);
  const likesCount = getPostLikeCount(post);
  const commentsCount = Array.isArray(post.comments) ? post.comments.length : post.comments || 0;
  const isOwnPost = !!post.ownerId && post.ownerId === currentUser?.id;

  useEffect(() => {
    setImageAspectRatio(1);

    if (!imageUri) {
      return;
    }

    Image.getSize(
      imageUri,
      (width, height) => setImageAspectRatio(getSafeAspectRatio(width, height)),
      () => {},
    );
  }, [imageUri]);

  const runAction = async (actionName, action) => {
    setMenuVisible(false);
    setBusyAction(actionName);
    setStatus(null);

    try {
      const result = await action();
      setStatus(result?.message || "Berhasil.");
    } catch (error) {
      setStatus(error.message || "Terjadi kesalahan.");
    } finally {
      setBusyAction(null);
    }
  };

  const handleSave = () => {
    runAction("save", async () => {
      const result = await saveToAppAlbumAsync(imageUri);

      if (!result.ok) {
        return result;
      }

      return { ok: true, message: "Post tersimpan ke album PaceNook." };
    });
  };

  const handleShare = () => {
    runAction("share", async () => {
      const result = await sharePostLink(post);

      if (!result.ok) {
        return result;
      }

      return result;
    });
  };

  const handleDelete = () => {
    setMenuVisible(false);

    if (!isOwnPost) {
      setStatus("Post ini tidak bisa dihapus.");
      return;
    }

    deletePost(post.id);
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Avatar uri={post.authorAvatar} name={post.author} size={42} />
        <View style={styles.headerText}>
          <Text style={styles.author}>{post.author}</Text>
          <Text style={styles.meta}>{getPostTimeLabel(post)}</Text>
        </View>
        <Pressable
          onPress={() => setMenuVisible(true)}
          hitSlop={HIT_SLOP}
          style={({ pressed }) => [styles.moreButton, pressed && styles.pressed]}
        >
          <AppIcon name="ellipsis-vertical" size={22} color={colors.text} />
        </Pressable>
      </View>

      <Text style={styles.caption}>{post.caption}</Text>

      <Pressable
        onPress={() => (onOpenImage || onOpenPost)?.(post)}
        style={[styles.imageWrap, { aspectRatio: imageAspectRatio }]}
      >
        <View style={[styles.filterLayer, imageFilterStyle]}>
          <Image
            source={{ uri: imageUri }}
            style={styles.image}
            resizeMode="contain"
            onLoad={(event) => {
              const source = event.nativeEvent?.source;
              setImageAspectRatio(getSafeAspectRatio(source?.width, source?.height));
            }}
          />
        </View>
      </Pressable>

      <View style={styles.metrics}>
        <Text style={styles.meta}>{likesCount} suka</Text>
        <Text style={styles.meta}>{commentsCount} komentar</Text>
      </View>

      <Divider />

      <View style={styles.actions}>
        <ActionButton
          icon={liked ? "heart" : "heart-outline"}
          label={liked ? "Disukai" : "Suka"}
          active={liked}
          onPress={() => togglePostLike(post.id)}
        />
        <ActionButton
          icon="chatbubble-outline"
          label="Komentar"
          onPress={() => onOpenComments?.(post)}
        />
        <ActionButton
          icon="download-outline"
          label={busyAction === "save" ? "Menyimpan" : "Simpan"}
          onPress={handleSave}
          disabled={!!busyAction}
        />
        <ActionButton
          icon="share-social-outline"
          label={busyAction === "share" ? "Membuka" : "Bagikan"}
          onPress={handleShare}
          disabled={!!busyAction}
        />
      </View>

      {status ? <Text style={styles.status}>{status}</Text> : null}

      <ActionSheet
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        items={[
          {
            icon: "download-outline",
            title: busyAction === "save" ? "Menyimpan..." : "Simpan ke telepon",
            onPress: handleSave,
            disabled: !!busyAction,
          },
          {
            icon: "share-social-outline",
            title: busyAction === "share" ? "Membuka..." : "Bagikan",
            onPress: handleShare,
            disabled: !!busyAction,
          },
          isOwnPost && {
            icon: "trash-outline",
            title: "Hapus postingan",
            onPress: handleDelete,
            disabled: !!busyAction,
            danger: true,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    marginBottom: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  headerText: {
    flex: 1,
  },
  moreButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
  },
  author: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800",
  },
  caption: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 21,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  meta: {
    color: colors.textMuted,
    fontSize: 12,
  },
  imageWrap: {
    width: "100%",
    aspectRatio: 1,
    backgroundColor: colors.surfaceMuted,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  filterLayer: {
    width: "100%",
    height: "100%",
  },
  metrics: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  actions: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  actionButton: {
    minWidth: 68,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    gap: 2,
  },
  actionText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: "700",
  },
  activeText: {
    color: colors.primary,
  },
  muted: {
    color: colors.textMuted,
  },
  pressed: {
    opacity: 0.7,
  },
  status: {
    color: colors.primary,
    fontSize: 12,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
});
