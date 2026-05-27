import { useState } from "react";
import * as ImagePicker from "expo-image-picker";
import { manipulateAsync, SaveFormat } from "expo-image-manipulator";

function buildResizeAction(asset, maxSize = 800) {
  const largestSide = Math.max(asset.width || maxSize, asset.height || maxSize);

  if (largestSide <= maxSize) {
    return null;
  }

  if ((asset.width || 0) >= (asset.height || 0)) {
    return { resize: { width: maxSize } };
  }

  return { resize: { height: maxSize } };
}

async function prepareImage(asset) {
  const resizeAction = buildResizeAction(asset);
  const actions = resizeAction ? [resizeAction] : [];

  return manipulateAsync(asset.uri, actions, {
    compress: 0.78,
    format: SaveFormat.JPEG,
  });
}

export function useImagePicker() {
  const [image, setImage] = useState(null);
  const [error, setError] = useState(null);
  const [isPicking, setIsPicking] = useState(false);

  const pickFromGallery = async () => {
    setError(null);
    setIsPicking(true);

    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (permission.status !== "granted") {
        setError("Izin galeri ditolak.");
        return null;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [4, 5],
        quality: 1,
      });

      if (result.canceled) {
        return null;
      }

      const preparedImage = await prepareImage(result.assets[0]);
      setImage(preparedImage);
      return preparedImage;
    } catch (pickerError) {
      setError(pickerError.message || "Gagal memilih gambar.");
      return null;
    } finally {
      setIsPicking(false);
    }
  };

  const pickFromCamera = async () => {
    setError(null);
    setIsPicking(true);

    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();

      if (permission.status !== "granted") {
        setError("Izin kamera ditolak.");
        return null;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        quality: 1,
      });

      if (result.canceled) {
        return null;
      }

      const preparedImage = await prepareImage(result.assets[0]);
      setImage(preparedImage);
      return preparedImage;
    } catch (pickerError) {
      setError(pickerError.message || "Gagal membuka kamera.");
      return null;
    } finally {
      setIsPicking(false);
    }
  };

  return {
    image,
    error,
    isPicking,
    setImage,
    pickFromGallery,
    pickFromCamera,
  };
}
