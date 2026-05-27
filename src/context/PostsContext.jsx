import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { CURRENT_USER, POSTS } from "../data/mockData";

const PostsContext = createContext(null);
const USER_POSTS_STORAGE_KEY = "pacenook:user-posts";
const LIKED_POSTS_STORAGE_KEY = "pacenook:liked-posts";

function makeUserPost(post) {
  return {
    ...post,
    ownerId: CURRENT_USER.id,
    author: CURRENT_USER.name,
    authorAvatar: CURRENT_USER.avatar,
    location: post.location || "PaceNook",
    time: post.time || "Baru saja",
    likes: post.likes || 0,
    comments: Array.isArray(post.comments) ? post.comments : [],
  };
}

export function PostsProvider({ children }) {
  const [userPosts, setUserPosts] = useState([]);
  const [likedPostIds, setLikedPostIds] = useState([]);
  const [hasLoadedPosts, setHasLoadedPosts] = useState(false);
  const [hasLoadedLikes, setHasLoadedLikes] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadUserPosts() {
      try {
        const storedPosts = await AsyncStorage.getItem(USER_POSTS_STORAGE_KEY);
        const parsedPosts = storedPosts ? JSON.parse(storedPosts) : [];

        if (isMounted && Array.isArray(parsedPosts)) {
          setUserPosts(parsedPosts.map(makeUserPost));
        }
      } catch {
        if (isMounted) {
          setUserPosts([]);
        }
      } finally {
        if (isMounted) {
          setHasLoadedPosts(true);
        }
      }
    }

    loadUserPosts();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hasLoadedPosts) {
      return;
    }

    AsyncStorage.setItem(USER_POSTS_STORAGE_KEY, JSON.stringify(userPosts)).catch(() => {});
  }, [hasLoadedPosts, userPosts]);

  useEffect(() => {
    let isMounted = true;

    async function loadLikedPosts() {
      try {
        const storedLikes = await AsyncStorage.getItem(LIKED_POSTS_STORAGE_KEY);
        const parsedLikes = storedLikes ? JSON.parse(storedLikes) : [];

        if (isMounted && Array.isArray(parsedLikes)) {
          setLikedPostIds(parsedLikes.map(String));
        }
      } catch {
        if (isMounted) {
          setLikedPostIds([]);
        }
      } finally {
        if (isMounted) {
          setHasLoadedLikes(true);
        }
      }
    }

    loadLikedPosts();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hasLoadedLikes) {
      return;
    }

    AsyncStorage.setItem(LIKED_POSTS_STORAGE_KEY, JSON.stringify(likedPostIds)).catch(() => {});
  }, [hasLoadedLikes, likedPostIds]);

  const addPost = useCallback((post) => {
    const nextPost = makeUserPost(post);
    setUserPosts((posts) => [nextPost, ...posts]);
    return nextPost;
  }, []);

  const deletePost = useCallback((postId) => {
    setUserPosts((posts) => posts.filter((post) => post.id !== postId));
    setLikedPostIds((postIds) => postIds.filter((id) => id !== String(postId)));
  }, []);

  const isPostLiked = useCallback(
    (postId) => likedPostIds.includes(String(postId)),
    [likedPostIds],
  );

  const togglePostLike = useCallback((postId) => {
    const safePostId = String(postId || "");

    if (!safePostId) {
      return false;
    }

    let nextLiked = false;

    setLikedPostIds((postIds) => {
      if (postIds.includes(safePostId)) {
        nextLiked = false;
        return postIds.filter((id) => id !== safePostId);
      }

      nextLiked = true;
      return [...postIds, safePostId];
    });

    return nextLiked;
  }, []);

  const getPostLikeCount = useCallback(
    (post) => (post?.likes || 0) + (isPostLiked(post?.id) ? 1 : 0),
    [isPostLiked],
  );

  const value = useMemo(() => {
    const posts = [...userPosts, ...POSTS];

    return {
      currentUser: CURRENT_USER,
      posts,
      userPosts,
      likedPostIds,
      addPost,
      deletePost,
      isPostLiked,
      togglePostLike,
      getPostLikeCount,
      getPostById: (postId) => posts.find((post) => post.id === postId),
    };
  }, [
    addPost,
    deletePost,
    getPostLikeCount,
    isPostLiked,
    likedPostIds,
    togglePostLike,
    userPosts,
  ]);

  return <PostsContext.Provider value={value}>{children}</PostsContext.Provider>;
}

export function usePosts() {
  const context = useContext(PostsContext);

  if (!context) {
    throw new Error("usePosts harus dipakai di dalam PostsProvider.");
  }

  return context;
}
