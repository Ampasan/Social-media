import { useCallback, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AppIcon from "../components/AppIcon";
import CommentsSheet from "../components/CommentsSheet";
import PostCard from "../components/PostCard";
import PostImageViewer from "../components/PostImageViewer";
import { usePosts } from "../context/PostsContext";
import { colors, spacing } from "../constants/theme";

export default function PostDetailScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const { posts, getPostById } = usePosts();
  const scrollRef = useRef(null);
  const [viewerVisible, setViewerVisible] = useState(false);
  const [commentPost, setCommentPost] = useState(null);
  const postId = route?.params?.postId;
  const post = getPostById(postId);

  useFocusEffect(
    useCallback(() => {
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    }, []),
  );

  const postIndex = useMemo(() => {
    const index = posts.findIndex((item) => item.id === postId);
    return Math.max(index, 0);
  }, [postId, posts]);

  if (!post) {
    return (
      <View style={[styles.emptyScreen, { paddingTop: insets.top + spacing.md }]}>
        <BackButton navigation={navigation} />
        <Text style={styles.emptyTitle}>Post tidak ditemukan.</Text>
        <Text style={styles.emptyText}>Post mungkin belum tersedia di sesi ini.</Text>
      </View>
    );
  }

  return (
    <>
      <View style={styles.screen}>
        <View style={[styles.detailHeader, { paddingTop: insets.top + spacing.sm }]}>
          <BackButton navigation={navigation} />
        </View>
        <ScrollView ref={scrollRef} contentContainerStyle={styles.content}>
          <PostCard
            post={post}
            onOpenImage={() => setViewerVisible(true)}
            onOpenComments={setCommentPost}
          />
        </ScrollView>
      </View>
      <PostImageViewer
        posts={posts}
        initialIndex={postIndex}
        visible={viewerVisible}
        onRequestClose={() => setViewerVisible(false)}
        onOpenComments={setCommentPost}
      />
      <CommentsSheet
        post={commentPost}
        visible={!!commentPost}
        onClose={() => setCommentPost(null)}
      />
    </>
  );
}

function BackButton({ navigation }) {
  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    navigation.navigate("Profile");
  };

  return (
    <Pressable onPress={handleBack} style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
      <AppIcon name="chevron-back" size={24} color={colors.text} />
      <Text style={styles.backText}>Postingan</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: spacing.sm,
  },
  detailHeader: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  backButton: {
    alignSelf: "flex-start",
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    paddingRight: spacing.md,
  },
  backText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800",
  },
  emptyScreen: {
    flex: 1,
    alignItems: "flex-start",
    justifyContent: "flex-start",
    padding: spacing.lg,
    backgroundColor: colors.background,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  emptyText: {
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  pressed: {
    opacity: 0.72,
  },
});
