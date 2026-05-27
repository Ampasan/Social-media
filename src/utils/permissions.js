export async function requestNativePermission({ request, deniedMessage, errorMessage }) {
  try {
    const result = await request();
    const granted = result?.granted || result?.status === "granted";

    if (!granted) {
      return {
        granted: false,
        message: deniedMessage || "Izin ditolak.",
      };
    }

    return { granted: true, message: null };
  } catch (error) {
    return {
      granted: false,
      message: errorMessage || error.message || "Gagal meminta izin.",
    };
  }
}
