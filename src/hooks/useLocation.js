import { useEffect, useState } from "react";
import * as Location from "expo-location";

export function useLocation() {
  const [loc, setLoc] = useState(null);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState("idle");

  useEffect(() => {
    let subscription = null;
    let isMounted = true;

    async function startLocationTracking() {
      setStatus("requesting");

      try {
        const permission = await Location.requestForegroundPermissionsAsync();

        if (permission.status !== "granted") {
          if (isMounted) {
            setError("Izin lokasi ditolak.");
            setStatus("denied");
          }
          return;
        }

        setStatus("loading");

        const position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

        if (isMounted) {
          setLoc(position.coords);
          setStatus("watching");
        }

        const watcher = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Balanced,
            distanceInterval: 10,
            timeInterval: 5000,
          },
          (nextPosition) => {
            setLoc(nextPosition.coords);
          },
        );

        if (!isMounted) {
          watcher.remove();
          return;
        }

        subscription = watcher;
      } catch (locationError) {
        if (isMounted) {
          setError(locationError.message || "Gagal mengambil lokasi.");
          setStatus("error");
        }
      }
    }

    startLocationTracking();

    return () => {
      isMounted = false;
      subscription?.remove();
    };
  }, []);

  return { loc, error, status };
}
