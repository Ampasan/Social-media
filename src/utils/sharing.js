import { Platform, Share as ReactNativeShare } from "react-native";
import { getPostImageUri, getShareableMediaUriAsync, isRemoteUri } from "./mediaCache";
import { createPostShareUrl } from "./postLinks";

function getCaption(post) {
  const caption = String(post?.caption || "").trim();
  return caption || "Lihat post ini di PaceNook.";
}

function getImageMimeType(uri) {
  const cleanUri = String(uri || "").split("?")[0].toLowerCase();

  if (cleanUri.endsWith(".png")) {
    return "image/png";
  }

  if (cleanUri.endsWith(".webp")) {
    return "image/webp";
  }

  if (cleanUri.endsWith(".gif")) {
    return "image/gif";
  }

  return "image/jpeg";
}

async function getShareImageUri(post) {
  const imageUri = getPostImageUri(post);

  if (!imageUri) {
    return null;
  }

  try {
    return await getShareableMediaUriAsync(imageUri);
  } catch {
    return null;
  }
}

async function sharePostOnWeb({ title, message, postUrl }) {
  if (typeof navigator !== "undefined" && navigator.share) {
    try {
      await navigator.share({
        title,
        text: message,
        url: postUrl,
      });

      return "Dialog share dibuka.";
    } catch (error) {
      if (error?.name === "AbortError") {
        return "Dialog share ditutup.";
      }

      throw error;
    }
  }

  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(message);
    return "Caption dan link post disalin.";
  }

  if (typeof window !== "undefined" && window.open) {
    window.open(postUrl, "_blank", "noopener,noreferrer");
    return "Link post dibuka di tab baru.";
  }

  return "Link post siap dibagikan.";
}

function getNativeShareModule() {
  try {
    const nativeShare = require("react-native-share");
    return nativeShare?.default || nativeShare;
  } catch {
    return null;
  }
}

function isMissingNativeShareModule(error) {
  return String(error?.message || error).includes("RNShare");
}

async function openFallbackShare({ title, message, postUrl }) {
  await ReactNativeShare.share(
    {
      title,
      message,
      url: postUrl,
    },
    {
      dialogTitle: title,
      subject: "Post PaceNook",
    },
  );
}

function isShareableImageUri(uri) {
  const value = String(uri || "").trim();

  if (!value || isRemoteUri(value)) {
    return false;
  }

  return /^(file|content):\/\//i.test(value) || /^data:image\//i.test(value);
}

async function openNativeShare(shareOptions, fallbackOptions) {
  const NativeShare = getNativeShareModule();

  if (NativeShare?.open) {
    try {
      await NativeShare.open(shareOptions);
      return "Dialog share dibuka.";
    } catch (error) {
      const fallbackMessage = isMissingNativeShareModule(error)
        ? "Dialog share dibuka."
        : "Dialog share dibuka tanpa lampiran gambar.";

      await openFallbackShare(fallbackOptions);
      return fallbackMessage;
    }
  }

  await openFallbackShare(fallbackOptions);

  return "Dialog share dibuka.";
}

export async function sharePostLink(post) {
  if (!post?.id) {
    return {
      ok: false,
      message: "Post belum memiliki ID untuk dibagikan.",
    };
  }

  const postUrl = post?.shareUrl || createPostShareUrl(post.id);
  const caption = getCaption(post);
  const message = [caption, postUrl].filter(Boolean).join("\n\n");
  const title = "Bagikan post PaceNook";

  if (Platform.OS === "web") {
    const webMessage = await sharePostOnWeb({ title, message, postUrl });

    return {
      ok: true,
      imageUrl: getPostImageUri(post),
      postUrl,
      message: webMessage,
    };
  }

  const imageUri = await getShareImageUri(post);
  const canAttachImage = isShareableImageUri(imageUri);
  const shareOptions = {
    title,
    subject: "Post PaceNook",
    message,
    failOnCancel: false,
  };

  if (canAttachImage) {
    shareOptions.url = imageUri;
    shareOptions.type = getImageMimeType(imageUri);
    shareOptions.filename = `pacenook-post-${post.id}`;
    shareOptions.useInternalStorage = true;
  } else {
    shareOptions.url = postUrl;
  }

  const shareMessage = await openNativeShare(shareOptions, {
    title,
    message,
    postUrl,
  });

  return {
    ok: true,
    imageUrl: imageUri,
    postUrl,
    message: shareMessage,
  };
}
