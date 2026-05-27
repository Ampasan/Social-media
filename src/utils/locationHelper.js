import * as Location from "expo-location";

const addressCache = new Map();

function buildAddress(result) {
  if (!result) {
    return "Alamat tidak tersedia";
  }

  return [
    result.street,
    result.district,
    result.city || result.subregion,
    result.region,
    result.country,
  ]
    .filter(Boolean)
    .join(", ");
}

export async function getAddressFromCoordinate(latitude, longitude) {
  const cacheKey = `${latitude.toFixed(4)},${longitude.toFixed(4)}`;

  if (addressCache.has(cacheKey)) {
    return addressCache.get(cacheKey);
  }

  const results = await Location.reverseGeocodeAsync({ latitude, longitude });
  const address = buildAddress(results[0]);

  addressCache.set(cacheKey, address);
  return address;
}
