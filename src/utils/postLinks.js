function normalizeShareDomain(domain) {
  const value = String(domain || "").trim();

  if (!value) {
    return null;
  }

  return value
    .replace(/\/post\/?$/i, "")
    .replace(/\/+$/, "");
}

const DEFAULT_POST_SHARE_ORIGIN = "https://pacenook.app";

export const POST_SHARE_ORIGIN =
  normalizeShareDomain(process.env.EXPO_PUBLIC_SHARE_DOMAIN) || DEFAULT_POST_SHARE_ORIGIN;
export const POST_SHARE_BASE_URL = POST_SHARE_ORIGIN ? `${POST_SHARE_ORIGIN}/post` : null;
export const POST_DEEP_LINK_BASE_URL = "myapp://post";

function getSafePostId(postId) {
  return encodeURIComponent(String(postId || "").trim());
}

export function createPostShareUrl(postId) {
  if (!POST_SHARE_BASE_URL) {
    return createPostDeepLink(postId);
  }

  return `${POST_SHARE_BASE_URL}/${getSafePostId(postId)}`;
}

export function createPostDeepLink(postId) {
  return `${POST_DEEP_LINK_BASE_URL}/${getSafePostId(postId)}`;
}

function getUrlPath(url) {
  const value = String(url || "").trim();

  if (!value) {
    return "";
  }

  try {
    const parsedUrl = new URL(value);
    const hashPath = parsedUrl.hash.replace(/^#/, "");

    if (hashPath.startsWith("/post/")) {
      return hashPath;
    }

    if (parsedUrl.protocol === "myapp:") {
      return `/${[parsedUrl.hostname, parsedUrl.pathname.replace(/^\/+/, "")]
        .filter(Boolean)
        .join("/")}`;
    }

    return parsedUrl.pathname;
  } catch {
    return value.replace(/^#/, "");
  }
}

export function getPostIdFromUrl(url) {
  const path = getUrlPath(url);
  const match = path.match(/^\/?post\/([^/?#]+)/);

  if (!match?.[1]) {
    return null;
  }

  return decodeURIComponent(match[1]);
}
