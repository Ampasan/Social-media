import { useCallback, useRef } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import Avatar from "../components/Avatar";
import { usePosts } from "../context/PostsContext";
import { colors, spacing } from "../constants/theme";
import { getPostImageFilterStyle } from "../utils/imageFilters";
import { getPostImageUri } from "../utils/mediaCache";

const coverImage =
  "https://res.cloudinary.com/drrmbeiyk/image/upload/v1779819616/banner_rrriiv.png";

export default function ProfileScreen({ navigation }) {
  const { currentUser, userPosts } = usePosts();
  const scrollRef = useRef(null);

  useFocusEffect(
    useCallback(() => {
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    }, []),
  );

  return (
    <ScrollView ref={scrollRef} style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.coverWrap}>
        <Image source={{ uri: coverImage }} style={styles.cover} />
      </View>

      <View style={styles.profileHeader}>
        <Avatar uri={currentUser.avatar} name={currentUser.name} size={86} />
        <Text style={styles.name}>{currentUser.name}</Text>
        <Text style={styles.bio}>Are you curious?</Text>
      </View>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{userPosts.length}</Text>
          <Text style={styles.statLabel}>Post</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue}>1.2K</Text>
          <Text style={styles.statLabel}>Followers</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statValue}>318</Text>
          <Text style={styles.statLabel}>Following</Text>
        </View>
      </View>

      <View style={styles.postsHeader}>
        <Text style={styles.postsTitle}>Post</Text>
      </View>

      {userPosts.length ? (
        <View style={styles.grid}>
          {userPosts.map((post) => {
            const imageUri = getPostImageUri(post);

            if (!imageUri) {
              return null;
            }

            return (
              <Pressable
                key={post.id}
                onPress={() => navigation.navigate("PostDetail", { postId: post.id })}
                style={({ pressed }) => [styles.postTile, pressed && styles.pressed]}
              >
                <View style={[styles.filterLayer, getPostImageFilterStyle(post)]}>
                  <Image source={{ uri: imageUri }} style={styles.postImage} />
                </View>
              </Pressable>
            );
          })}
        </View>
      ) : (
        <Text style={styles.emptyText}>Post yang kamu buat akan tampil di sini.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: spacing.xl,
  },
  coverWrap: {
    height: 130,
    backgroundColor: colors.surfaceMuted,
  },
  cover: {
    width: "100%",
    height: "100%",
  },
  profileHeader: {
    marginHorizontal: spacing.lg,
    marginTop: -42,
    alignItems: "flex-start",
  },
  name: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "900",
    marginTop: spacing.sm,
  },
  bio: {
    color: colors.textMuted,
    lineHeight: 20,
    marginTop: 2,
  },
  stats: {
    marginHorizontal: spacing.lg,
    marginTop: spacing.lg,
    marginBottom: spacing.md,
    flexDirection: "row",
  },
  stat: {
    flex: 1,
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
  },
  statValue: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "900",
  },
  statLabel: {
    color: colors.textMuted,
  },
  postsHeader: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  postsTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  postTile: {
    width: "33.3333%",
    aspectRatio: 1,
    padding: 1,
  },
  postImage: {
    width: "100%",
    height: "100%",
  },
  filterLayer: {
    width: "100%",
    height: "100%",
  },
  emptyText: {
    color: colors.textMuted,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  pressed: {
    opacity: 0.75,
  },
});
