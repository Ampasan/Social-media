import { Pressable, StyleSheet, Text, View } from "react-native";
import AppIcon from "./AppIcon";
import Avatar from "./Avatar";
import { colors, radius, spacing } from "../constants/theme";
import { APP_USERS } from "../data/mockData";

export function getCommentReplies(comment) {
  return Array.isArray(comment?.replies) ? comment.replies : [];
}

function isOwnComment(comment, currentUser) {
  return (
    comment?.isMine ||
    (!!currentUser?.id && comment?.ownerId === currentUser.id) ||
    (!!currentUser?.name && comment?.user === currentUser.name) ||
    comment?.user === "Saya"
  );
}

function getCommentAvatar(comment, currentUser) {
  if (comment?.avatar) {
    return comment.avatar;
  }

  if (isOwnComment(comment, currentUser)) {
    return currentUser?.avatar;
  }

  return APP_USERS.find((user) => user.name === comment?.user)?.avatar;
}

function CommentItem({
  comment,
  parentId,
  compact = false,
  vote,
  currentUser,
  onReply,
  onVote,
  onOpenMenu,
}) {
  const isUp = vote === "up";
  const isDown = vote === "down";
  const canDelete = isOwnComment(comment, currentUser);
  const avatarUri = getCommentAvatar(comment, currentUser);

  return (
    <View style={[styles.commentRow, compact && styles.replyRow]}>
      <Avatar uri={avatarUri} name={comment.user} size={compact ? 32 : 42} />
      <View style={styles.commentContent}>
        <Text style={[styles.commentName, compact && styles.replyName]}>{comment.user}</Text>
        <Text style={[styles.commentText, compact && styles.replyCommentText]}>{comment.text}</Text>
        <View style={styles.commentMeta}>
          <Pressable
            onPress={() => onReply({ id: comment.id, parentId, user: comment.user })}
            style={({ pressed }) => pressed && styles.pressed}
          >
            <Text style={styles.replyText}>Balas</Text>
          </Pressable>
          {canDelete ? (
            <Pressable
              onPress={() => onOpenMenu(comment.id)}
              hitSlop={8}
              style={({ pressed }) => [styles.moreButton, pressed && styles.pressed]}
            >
              <AppIcon name="ellipsis-vertical" size={18} color={colors.textMuted} />
            </Pressable>
          ) : null}
        </View>
      </View>
      <View style={[styles.commentActions, compact && styles.replyActions]}>
        <Pressable
          onPress={() => onVote(comment.id, "up")}
          style={({ pressed }) => [styles.voteButton, pressed && styles.pressed]}
        >
          <AppIcon
            name={isUp ? "thumbs-up" : "thumbs-up-outline"}
            size={24}
            color={isUp ? colors.primary : colors.textMuted}
          />
        </Pressable>
        <Pressable
          onPress={() => onVote(comment.id, "down")}
          style={({ pressed }) => [styles.voteButton, pressed && styles.pressed]}
        >
          <AppIcon
            name={isDown ? "thumbs-down" : "thumbs-down-outline"}
            size={24}
            color={isDown ? colors.danger : colors.textMuted}
          />
        </Pressable>
      </View>
    </View>
  );
}

export default function CommentThread({
  comment,
  voteMap,
  currentUser,
  onReply,
  onVote,
  onOpenMenu,
}) {
  const replies = getCommentReplies(comment);

  return (
    <View style={styles.thread}>
      <CommentItem
        comment={comment}
        parentId={comment.id}
        vote={voteMap[comment.id]}
        currentUser={currentUser}
        onReply={onReply}
        onVote={onVote}
        onOpenMenu={onOpenMenu}
      />
      {replies.length ? (
        <View style={styles.replies}>
          {replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              parentId={comment.id}
              compact
              vote={voteMap[reply.id]}
              currentUser={currentUser}
              onReply={onReply}
              onVote={onVote}
              onOpenMenu={onOpenMenu}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  thread: {
    gap: spacing.sm,
  },
  commentRow: {
    flexDirection: "row",
    gap: spacing.md,
  },
  replyRow: {
    marginLeft: 54,
    gap: spacing.sm,
  },
  replies: {
    gap: spacing.sm,
  },
  commentContent: {
    flex: 1,
  },
  commentName: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "900",
  },
  replyName: {
    fontSize: 14,
  },
  commentText: {
    color: colors.text,
    fontSize: 20,
    lineHeight: 27,
    marginTop: 2,
  },
  replyCommentText: {
    fontSize: 16,
    lineHeight: 22,
  },
  commentMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
    marginTop: spacing.sm,
  },
  replyText: {
    color: colors.textMuted,
    fontWeight: "900",
  },
  moreButton: {
    minWidth: 28,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.sm,
  },
  commentActions: {
    width: 82,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 52,
  },
  replyActions: {
    width: 72,
    paddingTop: 28,
  },
  voteButton: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  pressed: {
    opacity: 0.72,
  },
});
