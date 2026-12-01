export type Coordinates = {
  latitude: number;
  longitude: number;
};

type GoogleMapLocationProps = {
  origin: Coordinates;
  destination?: Coordinates | null;
  title: string;
};

const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() ?? "";

function coordinatesQuery(coordinates: Coordinates): string {
  return `${coordinates.latitude},${coordinates.longitude}`;
}

export default function GoogleMapLocation({
  origin,
  destination,
  title,
}: GoogleMapLocationProps) {
  const originQuery = coordinatesQuery(origin);
  const destinationQuery = destination ? coordinatesQuery(destination) : null;
  const embedUrl = mapsApiKey
    ? destinationQuery
      ? `https://www.google.com/maps/embed/v1/directions?key=${encodeURIComponent(mapsApiKey)}&origin=${encodeURIComponent(originQuery)}&destination=${encodeURIComponent(destinationQuery)}&mode=driving`
      : `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(mapsApiKey)}&q=${encodeURIComponent(originQuery)}&zoom=16`
    : null;
  const mapsLink = destinationQuery
    ? `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(originQuery)}&destination=${encodeURIComponent(destinationQuery)}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(originQuery)}`;

  return (
    <div className="google-map-location">
      {embedUrl ? (
        <iframe
          title={title}
          src={embedUrl}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <a href={mapsLink} target="_blank" rel="noopener noreferrer">
          Abrir ubicación en Google Maps
        </a>
      )}
    </div>
  );
}
