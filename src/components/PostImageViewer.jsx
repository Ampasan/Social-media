import { useEffect, useMemo, useRef, useState } from "react";
import {
  Animated,
  Easing,
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ActionSheet from "./ActionSheet";
import { PostImageViewerFooter, PostImageViewerHeader } from "./PostImageViewerOverlay";
import { usePosts } from "../context/PostsContext";
import { createImageFilterStyle } from "../utils/imageFilters";
import { saveToAppAlbumAsync } from "../utils/mediaLibrary";
import { getPostImageUri } from "../utils/mediaCache";
import { sharePostLink } from "../utils/sharing";

const SHOW_CONTROLS_DURATION = 260;
const HIDE_CONTROLS_DURATION = 340;

export default function PostImageViewer({
  posts = [],
  initialIndex = 0,
  visible,
  onRequestClose,
  onOpenComments,
}) {
  const insets = useSafeAreaInsets();
  const { currentUser, deletePost, getPostLikeCount, isPostLiked, togglePostLike } = usePosts();
  const { width, height } = useWindowDimensions();
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [menuVisible, setMenuVisible] = useState(false);
  const [busyAction, setBusyAction] = useState(null);
  const [status, setStatus] = useState(null);
  const [detailsVisible, setDetailsVisible] = useState(true);
  const controlsProgress = useRef(new Animated.Value(1)).current;

  const imagePosts = useMemo(() => posts.filter((post) => !!getPostImageUri(post)), [posts]);
  const images = useMemo(
    () =>
      imagePosts.map((post) => ({
        uri: getPostImageUri(post),
        postId: post.id,
        imageFilter: post.imageFilter,
      })),
    [imagePosts],
  );
  const safeInitialIndex = Math.min(initialIndex, Math.max(images.length - 1, 0));

  const currentPost = imagePosts[currentIndex] || imagePosts[safeInitialIndex] || imagePosts[0];
  const currentImageUri = currentPost ? getPostImageUri(currentPost) : null;
  const commentsCount = Array.isArray(currentPost?.comments)
    ? currentPost.comments.length
    : currentPost?.comments || 0;

  useEffect(() => {
    if (visible) {
      setCurrentIndex(safeInitialIndex);
      setMenuVisible(false);
      setStatus(null);
      setDetailsVisible(true);
      controlsProgress.setValue(1);
    }
  }, [controlsProgress, safeInitialIndex, visible]);

  useEffect(() => {
    Animated.timing(controlsProgress, {
      toValue: detailsVisible ? 1 : 0,
      duration: detailsVisible ? SHOW_CONTROLS_DURATION : HIDE_CONTROLS_DURATION,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [controlsProgress, detailsVisible]);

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
    if (!currentImageUri) {
      setStatus("Gambar tidak ditemukan.");
      return;
    }

    runAction("save", async () => {
      const result = await saveToAppAlbumAsync(currentImageUri);

      if (!result.ok) {
        return result;
      }

      return { ok: true, message: "Foto tersimpan ke telepon." };
    });
  };

  const handleShare = () => {
    if (!currentPost) {
      setStatus("Post tidak ditemukan.");
      return;
    }

    runAction("share", () => sharePostLink(currentPost));
  };

  const handleLike = () => {
    if (!currentPost?.id) {
      return;
    }

    togglePostLike(currentPost.id);
  };

  const handleComments = () => {
    if (!currentPost) {
      return;
    }

    onRequestClose?.();
    onOpenComments?.(currentPost);
  };

  const handleDelete = () => {
    setMenuVisible(false);

    if (!currentPost?.id || currentPost.ownerId !== currentUser?.id) {
      setStatus("Post ini tidak bisa dihapus.");
      return;
    }

    deletePost(currentPost.id);
    onRequestClose?.();
  };

  const handleImageIndexChange = (event) => {
    const nextIndex = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentIndex(nextIndex);
    setStatus(null);
  };

  if (!visible || images.length === 0) {
    return null;
  }

  const isLiked = isPostLiked(currentPost?.id);
  const isOwnPost = !!currentPost?.ownerId && currentPost.ownerId === currentUser?.id;
  const likesCount = getPostLikeCount(currentPost);
  const headerTranslateY = controlsProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [-26, 0],
  });
  const footerTranslateY = controlsProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [120, 0],
  });

  const renderImage = ({ item }) => (
    <Pressable
      onPress={() => setDetailsVisible((value) => !value)}
      style={[styles.slide, { width, height }]}
    >
      <View style={[styles.filterLayer, createImageFilterStyle(item.imageFilter)]}>
        <Image
          source={{ uri: item.uri }}
          style={styles.fullImage}
          resizeMode="contain"
        />
      </View>
    </Pressable>
  );

  return (
    <>
      <Modal
        visible={visible}
        animationType="fade"
        onRequestClose={onRequestClose}
        statusBarTranslucent
      >
        <View style={styles.viewer}>
          <FlatList
            data={images}
            keyExtractor={(item) => item.postId}
            renderItem={renderImage}
            horizontal
            pagingEnabled
            initialScrollIndex={safeInitialIndex}
            getItemLayout={(_, index) => ({
              length: width,
              offset: width * index,
              index,
            })}
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}
            onMomentumScrollEnd={handleImageIndexChange}
          />
          <PostImageViewerHeader
            insets={insets}
            controlsProgress={controlsProgress}
            detailsVisible={detailsVisible}
            translateY={headerTranslateY}
            busyAction={busyAction}
            onRequestClose={onRequestClose}
            onOpenMenu={() => setMenuVisible(true)}
          />
          <PostImageViewerFooter
            insets={insets}
            controlsProgress={controlsProgress}
            detailsVisible={detailsVisible}
            translateY={footerTranslateY}
            currentPost={currentPost}
            isLiked={isLiked}
            likesCount={likesCount}
            commentsCount={commentsCount}
            busyAction={busyAction}
            status={status}
            onLike={handleLike}
            onComments={handleComments}
            onShare={handleShare}
          />
        </View>
      </Modal>

      <ActionSheet
        visible={menuVisible}
        onClose={() => setMenuVisible(false)}
        iconSize={28}
        itemMinHeight={72}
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
    </>
  );
}

const styles = StyleSheet.create({
  viewer: {
    flex: 1,
    backgroundColor: "#000000",
  },
  slide: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#000000",
  },
  fullImage: {
    width: "100%",
    height: "100%",
  },
  filterLayer: {
    width: "100%",
    height: "100%",
  },
});
