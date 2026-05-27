import { useCallback, useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { GestureHandlerRootView, PanGestureHandler, State } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import ActionSheet from "./ActionSheet";
import AppIcon from "./AppIcon";
import CommentThread, { getCommentReplies } from "./CommentThread";
import { usePosts } from "../context/PostsContext";
import { colors, radius, spacing } from "../constants/theme";

export default function CommentsSheet({ post, visible, onClose }) {
  const insets = useSafeAreaInsets();
  const { currentUser } = usePosts();
  const { height } = useWindowDimensions();
  const closeOffset = Math.max(height, 720);
  const sheetTranslateY = useRef(new Animated.Value(closeOffset)).current;
  const dragTranslateY = useRef(new Animated.Value(0)).current;
  const inputRef = useRef(null);
  const [comments, setComments] = useState([]);
  const [draft, setDraft] = useState("");
  const [commentVotes, setCommentVotes] = useState({});
  const [replyTarget, setReplyTarget] = useState(null);
  const [menuCommentId, setMenuCommentId] = useState(null);

  const clampedDragY = dragTranslateY.interpolate({
    inputRange: [0, closeOffset],
    outputRange: [0, closeOffset],
    extrapolate: "clamp",
  });
  const sheetPositionY = Animated.add(sheetTranslateY, clampedDragY);

  const animateClose = useCallback(() => {
    setMenuCommentId(null);
    Animated.timing(sheetTranslateY, {
      toValue: closeOffset,
      duration: 220,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      sheetTranslateY.setValue(closeOffset);
      dragTranslateY.setValue(0);
      onClose?.();
    });
  }, [closeOffset, dragTranslateY, onClose, sheetTranslateY]);

  const handleGesture = Animated.event(
    [{ nativeEvent: { translationY: dragTranslateY } }],
    { useNativeDriver: true },
  );

  const handleGestureStateChange = ({ nativeEvent }) => {
    if (nativeEvent.oldState !== State.ACTIVE) {
      return;
    }

    const shouldClose = nativeEvent.translationY > 120 || nativeEvent.velocityY > 850;

    if (shouldClose) {
      animateClose();
      return;
    }

    Animated.spring(dragTranslateY, {
      toValue: 0,
      speed: 18,
      bounciness: 4,
      useNativeDriver: true,
    }).start();
  };

  useEffect(() => {
    if (visible) {
      setComments(post?.comments || []);
      setDraft("");
      setCommentVotes({});
      setReplyTarget(null);
      setMenuCommentId(null);
      sheetTranslateY.setValue(closeOffset);
      dragTranslateY.setValue(0);
      Animated.timing(sheetTranslateY, {
        toValue: 0,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }
  }, [closeOffset, dragTranslateY, post, sheetTranslateY, visible]);

  const addComment = () => {
    const cleanDraft = draft.trim();

    if (!cleanDraft) {
      return;
    }

    const nextComment = {
      id: `comment-${Date.now()}`,
      ownerId: currentUser?.id,
      user: currentUser?.name || "Saya",
      avatar: currentUser?.avatar,
      text: replyTarget ? `@${replyTarget.user} ${cleanDraft}` : cleanDraft,
      isMine: true,
      replies: [],
    };

    setComments((current) => {
      if (!replyTarget) {
        return [...current, nextComment];
      }

      return current.map((comment) => {
        if (comment.id !== replyTarget.parentId) {
          return comment;
        }

        return {
          ...comment,
          replies: [...getCommentReplies(comment), nextComment],
        };
      });
    });
    setDraft("");
    setReplyTarget(null);
    setMenuCommentId(null);
  };

  const startReply = (target) => {
    setMenuCommentId(null);
    setReplyTarget(target);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const voteComment = (commentId, nextVote) => {
    setMenuCommentId(null);
    setCommentVotes((current) => ({
      ...current,
      [commentId]: current[commentId] === nextVote ? null : nextVote,
    }));
  };

  const openCommentMenu = (commentId) => {
    setMenuCommentId(commentId);
  };

  const deleteComment = (commentId) => {
    setComments((current) =>
      current.reduce((nextComments, comment) => {
        if (comment.id === commentId) {
          return nextComments;
        }

        const replies = getCommentReplies(comment).filter((reply) => reply.id !== commentId);
        nextComments.push(replies.length === getCommentReplies(comment).length ? comment : { ...comment, replies });
        return nextComments;
      }, []),
    );
    setCommentVotes((current) => {
      const nextVotes = { ...current };
      delete nextVotes[commentId];
      return nextVotes;
    });
    setReplyTarget((current) =>
      current?.id === commentId || current?.parentId === commentId ? null : current,
    );
    setMenuCommentId(null);
  };

  const handleDeleteMenuComment = () => {
    if (menuCommentId) {
      deleteComment(menuCommentId);
    }
  };

  const shareCount = post?.ownerId ? 0 : Math.max(12, Math.round((post?.likes || 0) * 0.38));
  const inputBottomPadding = Math.max(insets.bottom + spacing.md, 44);

  return (
    <>
      <Modal
        transparent
        visible={visible}
        animationType="fade"
        onRequestClose={animateClose}
        statusBarTranslucent
      >
        <GestureHandlerRootView style={styles.modalRoot}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={styles.modalRoot}
          >
            <Pressable style={styles.backdrop} onPress={animateClose} />
            <Animated.View style={[styles.sheet, { transform: [{ translateY: sheetPositionY }] }]}>
              <PanGestureHandler
                activeOffsetY={[-8, 8]}
                failOffsetX={[-24, 24]}
                onGestureEvent={handleGesture}
                onHandlerStateChange={handleGestureStateChange}
              >
                <Animated.View style={styles.dragArea}>
                  <View style={styles.handleArea}>
                    <View style={styles.handle} />
                  </View>

                  <View style={styles.summaryRow}>
                    <Text style={styles.summaryText}>{shareCount.toLocaleString("id-ID")} kali dibagikan</Text>
                  </View>
                </Animated.View>
              </PanGestureHandler>

              <FlatList
                data={comments}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <CommentThread
                    comment={item}
                    voteMap={commentVotes}
                    currentUser={currentUser}
                    onReply={startReply}
                    onVote={voteComment}
                    onOpenMenu={openCommentMenu}
                  />
                )}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={<Text style={styles.empty}>Belum ada komentar.</Text>}
              />

              <View style={[styles.inputBar, { paddingBottom: inputBottomPadding }]}>
                {replyTarget ? (
                  <View style={styles.replyingBar}>
                    <Text style={styles.replyingText}>Membalas {replyTarget.user}</Text>
                    <Pressable onPress={() => setReplyTarget(null)} style={({ pressed }) => pressed && styles.pressed}>
                      <AppIcon name="close-circle" size={20} color={colors.textMuted} />
                    </Pressable>
                  </View>
                ) : null}
                <TextInput
                  ref={inputRef}
                  value={draft}
                  onChangeText={setDraft}
                  placeholder={replyTarget ? `Balas ${replyTarget.user}...` : "Tulis komentar..."}
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                  multiline
                />
                <Pressable
                  onPress={addComment}
                  disabled={!draft.trim()}
                  style={({ pressed }) => [styles.sendButton, pressed && styles.pressed, !draft.trim() && styles.disabled]}
                >
                  <AppIcon name="send" size={20} color={colors.primary} />
                </Pressable>
              </View>
            </Animated.View>
          </KeyboardAvoidingView>
        </GestureHandlerRootView>
      </Modal>

      <ActionSheet
        visible={visible && !!menuCommentId}
        onClose={() => setMenuCommentId(null)}
        items={[
          {
            icon: "trash-outline",
            title: "Hapus komentar",
            onPress: handleDeleteMenuComment,
            danger: true,
          },
        ]}
      />
    </>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.32)",
  },
  sheet: {
    height: "88%",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: colors.surface,
    overflow: "hidden",
  },
  dragArea: {
    backgroundColor: colors.surface,
  },
  handleArea: {
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    alignItems: "center",
  },
  handle: {
    width: 64,
    height: 5,
    borderRadius: radius.round,
    backgroundColor: colors.border,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  summaryText: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    gap: spacing.lg,
  },
  empty: {
    color: colors.textMuted,
    textAlign: "center",
    marginTop: spacing.xl,
    fontWeight: "700",
  },
  inputBar: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "flex-end",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
  },
  replyingBar: {
    width: "100%",
    minHeight: 28,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.sm,
  },
  replyingText: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: "700",
  },
  input: {
    flex: 1,
    maxHeight: 112,
    minHeight: 52,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: 26,
    color: colors.text,
    backgroundColor: "#F0F2F5",
    textAlignVertical: "top",
    fontSize: 18,
  },
  sendButton: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
  },
  pressed: {
    opacity: 0.72,
  },
  disabled: {
    opacity: 0.35,
  },
});
