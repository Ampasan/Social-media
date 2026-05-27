import * as MediaLibrary from "expo-media-library";
import { getLocalMediaUriAsync } from "./mediaCache";

export const APP_ALBUM_NAME = "PaceNook";

function isPermissionGranted(permission) {
  return permission.granted || permission.status === "granted" || permission.accessPrivileges === "limited";
}

export async function saveToAppAlbumAsync(imageUri) {
  const permission = await MediaLibrary.requestPermissionsAsync(false, ["photo"]);

  if (!isPermissionGranted(permission)) {
    return {
      ok: false,
      message: "Izin media library ditolak.",
    };
  }

  const localUri = await getLocalMediaUriAsync(imageUri);
  const asset = await MediaLibrary.createAssetAsync(localUri);
  const album = await MediaLibrary.getAlbumAsync(APP_ALBUM_NAME);

  if (album) {
    await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
  } else {
    await MediaLibrary.createAlbumAsync(APP_ALBUM_NAME, asset, false);
  }

  return { ok: true, asset };
}
