import { StyleSheet, Text, View } from "react-native";
import { Marker } from "react-native-maps";
import Avatar from "./Avatar";
import { colors } from "../constants/theme";

export default function CustomMarker({ user }) {
  return (
    <Marker
      coordinate={user.coordinate}
      title={user.name}
      description={`${user.distanceMeters} m dari posisi kamu`}
    >
      <View style={styles.marker}>
        <Avatar name={user.name} uri={user.avatar} size={34} />
        <Text style={styles.badge}>{user.distanceMeters}m</Text>
      </View>
    </Marker>
  );
}

const styles = StyleSheet.create({
  marker: {
    alignItems: "center",
  },
  badge: {
    marginTop: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: colors.surface,
    color: colors.primary,
    fontSize: 10,
    fontWeight: "800",
  },
});
