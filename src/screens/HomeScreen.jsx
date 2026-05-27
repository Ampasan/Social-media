import { useCallback, useRef, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import Avatar from "../components/Avatar";
import CommentsSheet from "../components/CommentsSheet";
import PostCard from "../components/PostCard";
import PostImageViewer from "../components/PostImageViewer";
import { usePosts } from "../context/PostsContext";
import { colors, spacing } from "../constants/theme";

export default function HomeScreen({ navigation }) {
  const { currentUser, posts } = usePosts();
  const listRef = useRef(null);
  const [viewerIndex, setViewerIndex] = useState(null);
  const [commentPost, setCommentPost] = useState(null);

  useFocusEffect(
    useCallback(() => {
      listRef.current?.scrollToOffset({ offset: 0, animated: false });
    }, []),
  );

  const openImage = (post) => {
    const nextIndex = posts.findIndex((item) => item.id === post.id);
    setViewerIndex(Math.max(nextIndex, 0));
  };

  const openComments = (post) => {
    setCommentPost(post);
  };

  const renderHeader = () => (
    <View style={styles.composer}>
      <Pressable
        onPress={() => navigation.navigate("Profile")}
        style={({ pressed }) => [styles.avatarButton, pressed && styles.pressed]}
      >
        <Avatar uri={currentUser?.avatar} name={currentUser?.name || "User"} size={42} />
      </Pressable>

      <Pressable
        onPress={() => navigation.navigate("Post")}
        style={({ pressed }) => [styles.promptButton, pressed && styles.promptPressed]}
      >
        <Text style={styles.promptText}>Apa yang Anda pikirkan?</Text>
      </Pressable>
    </View>
  );

  return (
    <>
      <FlatList
        ref={listRef}
        style={styles.screen}
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <PostCard post={item} onOpenImage={openImage} onOpenComments={openComments} />
        )}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.list}
      />
      <PostImageViewer
        posts={posts}
        initialIndex={viewerIndex || 0}
        visible={viewerIndex !== null}
        onRequestClose={() => setViewerIndex(null)}
        onOpenComments={openComments}
      />
      <CommentsSheet
        post={commentPost}
        visible={!!commentPost}
        onClose={() => setCommentPost(null)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    paddingBottom: spacing.sm,
  },
  composer: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.surface,
  },
  avatarButton: {
    borderRadius: 21,
  },
  promptButton: {
    flex: 1,
    minHeight: 42,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    borderRadius: 21,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  promptPressed: {
    backgroundColor: colors.surfaceMuted,
  },
  promptText: {
    color: colors.text,
    fontSize: 16,
  },
  pressed: {
    opacity: 0.72,
  },
});
