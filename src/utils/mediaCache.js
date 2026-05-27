import { Directory, File, Paths } from "expo-file-system";

export function isRemoteUri(uri) {
  return /^https?:\/\//i.test(String(uri || ""));
}

function isLocalFileUri(uri) {
  return /^file:\/\//i.test(String(uri || ""));
}

function getExtension(uri) {
  const cleanUri = String(uri || "").split("?")[0];
  const match = cleanUri.match(/\.([a-z0-9]+)$/i);
  return match?.[1] || "jpg";
}

function getSafeFileName(uri) {
  const extension = getExtension(uri);
  const encoded = encodeURIComponent(String(uri || "image")).replace(/%/g, "");
  return `pacenook-${encoded.slice(-48)}.${extension}`;
}

export async function getLocalMediaUriAsync(uri) {
  if (!uri) {
    throw new Error("Gambar post tidak ditemukan.");
  }

  if (!isRemoteUri(uri)) {
    return uri;
  }

  const file = new File(Paths.cache, getSafeFileName(uri));

  if (file.exists) {
    return file.uri;
  }

  const downloadedFile = await File.downloadFileAsync(uri, file, { idempotent: true });
  return downloadedFile.uri;
}

export async function getShareableMediaUriAsync(uri) {
  if (!uri) {
    return null;
  }

  if (isRemoteUri(uri)) {
    return getLocalMediaUriAsync(uri);
  }

  if (!isLocalFileUri(uri)) {
    return uri;
  }

  try {
    const directory = new Directory(Paths.cache, "share-images");
    directory.create({ intermediates: true, idempotent: true });

    const source = new File(uri);
    const destination = new File(directory, getSafeFileName(`${Date.now()}-${uri}`));

    source.copy(destination);
    return destination.uri;
  } catch {
    return null;
  }
}

export function getPublicImageUri(post) {
  const imageUri = post?.shareImageUrl || post?.imageUrl;

  if (isRemoteUri(imageUri)) {
    return imageUri;
  }

  return null;
}

export function getPostImageUri(post) {
  return post?.imageUri || post?.shareImageUrl || post?.imageUrl || null;
}

export async function persistPostImageAsync(uri, postId) {
  if (!uri || isRemoteUri(uri)) {
    return uri;
  }

  try {
    const directory = new Directory(Paths.document, "post-images");
    directory.create({ intermediates: true, idempotent: true });

    const extension = getExtension(uri);
    const source = new File(uri);
    const destination = new File(directory, `${postId}.${extension}`);

    if (destination.exists) {
      destination.delete();
    }

    source.copy(destination);
    return destination.uri;
  } catch {
    return uri;
  }
}
