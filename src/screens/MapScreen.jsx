import { useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import MapView, { Circle, Marker, PROVIDER_GOOGLE } from "react-native-maps";
import Button from "../components/Button";
import CustomMarker from "../components/CustomMarker";
import { useLocation } from "../hooks/useLocation";
import { getAddressFromCoordinate } from "../utils/locationHelper";
import { colors, radius, spacing } from "../constants/theme";
import { CONTACT_USERS, CURRENT_USER } from "../data/mockData";

const nearbyOffsets = [
  { distanceMeters: 420, north: 360, east: 210 },
  { distanceMeters: 900, north: -520, east: 720 },
  { distanceMeters: 1800, north: 1600, east: -700 },
];

function offsetCoordinate(origin, northMeters, eastMeters) {
  const latitudeOffset = northMeters / 111320;
  const longitudeOffset =
    eastMeters / (111320 * Math.cos((origin.latitude * Math.PI) / 180));

  return {
    latitude: origin.latitude + latitudeOffset,
    longitude: origin.longitude + longitudeOffset,
  };
}

export default function MapScreen() {
  const { loc, error, status } = useLocation();
  const [address, setAddress] = useState(null);
  const [addressError, setAddressError] = useState(null);

  const nearbyUsers = useMemo(() => {
    if (!loc) {
      return [];
    }

    return CONTACT_USERS.map((user, index) => {
      const offset = nearbyOffsets[index % nearbyOffsets.length];

      return {
        ...user,
        ...offset,
        coordinate: offsetCoordinate(loc, offset.north, offset.east),
      };
    });
  }, [loc]);

  useEffect(() => {
    let isMounted = true;

    async function loadAddress() {
      if (!loc) {
        return;
      }

      try {
        const nextAddress = await getAddressFromCoordinate(loc.latitude, loc.longitude);

        if (isMounted) {
          setAddress(nextAddress);
          setAddressError(null);
        }
      } catch (reverseError) {
        if (isMounted) {
          setAddressError(reverseError.message || "Gagal membaca alamat.");
        }
      }
    }

    loadAddress();

    return () => {
      isMounted = false;
    };
  }, [loc]);

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Lokasi tidak tersedia</Text>
        <Text style={styles.helpText}>{error}</Text>
      </View>
    );
  }

  if (!loc) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Mengambil lokasi...</Text>
        <Text style={styles.helpText}>Status: {status}</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={StyleSheet.absoluteFill}
        showsUserLocation
        showsMyLocationButton
        region={{
          latitude: loc.latitude,
          longitude: loc.longitude,
          latitudeDelta: 0.065,
          longitudeDelta: 0.065,
        }}
      >
        <Marker
          coordinate={{ latitude: loc.latitude, longitude: loc.longitude }}
          title={CURRENT_USER.name}
          description={address || "Posisi saya"}
        />
        {nearbyUsers.map((user) => (
          <CustomMarker key={user.id} user={user} />
        ))}
        <Circle
          center={{ latitude: loc.latitude, longitude: loc.longitude }}
          radius={5000}
          fillColor="rgba(24,119,242,0.10)"
          strokeColor={colors.primary}
          strokeWidth={2}
        />
      </MapView>

      <View style={styles.panel}>
        <Text style={styles.title}>Nearby Users</Text>
        <Text style={styles.helpText}>
          {nearbyUsers.length} user dalam radius 5 km diperbarui mengikuti GPS.
        </Text>
        <Text style={styles.address}>{addressError || address || "Membaca alamat..."}</Text>
        <Button
          title="Koordinat"
          icon="navigate-outline"
          variant="secondary"
          onPress={() => setAddress(`${loc.latitude.toFixed(5)}, ${loc.longitude.toFixed(5)}`)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xl,
    backgroundColor: colors.background,
    gap: spacing.md,
  },
  panel: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    bottom: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    gap: spacing.sm,
  },
  title: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "900",
  },
  helpText: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
  },
  address: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 19,
  },
});
