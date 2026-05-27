function getValidDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function getPostTimeLabel(post) {
  const createdAt = post?.createdAt ? getValidDate(post.createdAt) : null;

  if (!createdAt) {
    return post?.time || "Baru saja";
  }

  const diffMs = Math.max(Date.now() - createdAt.getTime(), 0);
  const diffMinutes = Math.floor(diffMs / 60000);

  if (diffMinutes < 1) {
    return "Baru saja";
  }

  if (diffMinutes < 60) {
    return `${diffMinutes} menit`;
  }

  const diffHours = Math.floor(diffMinutes / 60);

  if (diffHours < 24) {
    return `${diffHours} jam`;
  }

  const diffDays = Math.floor(diffHours / 24);

  if (diffDays === 1) {
    return "Kemarin";
  }

  if (diffDays < 7) {
    return `${diffDays} hari`;
  }

  return createdAt.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: createdAt.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
  });
}
