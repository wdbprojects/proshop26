const toRad = (degrees: number) => {
  return (degrees * Math.PI) / 180;
};

// straight-line distance in km
export const distanceKm = (
  aLat: number,
  aLng: number,
  bLat: number,
  bLng: number,
) => {
  const earthRadiusKm = 6371;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * Math.sin(dLng / 2) ** 2;
  return 2 * earthRadiusKm * Math.asin(Math.sqrt(h));
};
