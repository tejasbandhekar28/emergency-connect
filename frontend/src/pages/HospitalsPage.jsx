import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getPosition } from '../utils/helpers';
import { fetchNearbyHospitals, directionsUrl, mapUrl } from '../services/hospitals';
import HospitalMap from '../components/map/HospitalMap';
import Spinner from '../components/common/Spinner';
import SpotlightCard from '../components/ui/SpotlightCard';
import { PageTransition, Reveal } from '../components/common/Motion';
import { Hospital, MapPin, Navigation, Phone } from '../components/common/Icons';

export default function HospitalsPage() {
  const [coords, setCoords] = useState(null);
  const [hospitals, setHospitals] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getPosition()
      .then((pos) => {
        const c = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCoords(c);
        return fetchNearbyHospitals(c.lat, c.lng, 7).then(setHospitals);
      })
      .catch((e) => {
        setError(
          e?.code === 1
            ? 'Location permission denied. Please allow location access in your browser settings and reload.'
            : 'Could not load nearby hospitals. Please try again.'
        );
      });
  }, []);

  return (
    <PageTransition>
      <h1 className="font-display text-2xl font-bold sm:text-3xl">Nearby Hospitals</h1>
      <p className="mt-1 text-sm text-zinc-500">
        Powered by OpenStreetMap — hospitals and clinics within ~7 km of your current location.
      </p>

      {error ? (
        <div className="card mt-8 py-14 text-center">
          <MapPin className="mx-auto mb-4 size-8 text-primary-600" />
          <p className="mx-auto max-w-md text-sm text-zinc-500">{error}</p>
        </div>
      ) : !coords || !hospitals ? (
        <Spinner label={coords ? 'Finding hospitals near you…' : 'Getting your location…'} />
      ) : (
        <>
          <Reveal className="card mt-8 !p-0 overflow-hidden">
            <HospitalMap center={coords} hospitals={hospitals} height={420} />
          </Reveal>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {hospitals.length === 0 && (
              <p className="col-span-full py-8 text-center text-sm text-zinc-400">
                No hospitals found on OpenStreetMap within this radius.
              </p>
            )}
            {hospitals.map((h, i) => (
              <Reveal key={h.id} delay={(i % 3) * 0.06}>
                <SpotlightCard className="flex h-full flex-col">
                  <div className="flex items-start gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-900/30">
                      <Hospital className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate font-semibold" title={h.name}>{h.name}</h3>
                      <span className="text-xs font-semibold text-primary-600">
                        {h.distance.toFixed(1)} km away
                      </span>
                    </div>
                  </div>
                  <p className="mt-3 flex-1 text-sm text-zinc-500">{h.address}</p>
                  {h.phone && (
                    <a href={`tel:${h.phone}`} className="mt-2 flex items-center gap-1.5 text-sm text-zinc-500 hover:text-primary-600">
                      <Phone className="size-3.5" /> {h.phone}
                    </a>
                  )}
                  <div className="mt-4 flex gap-2">
                    <a
                      href={directionsUrl(coords.lat, coords.lng, h.lat, h.lng)}
                      target="_blank" rel="noreferrer"
                      className="btn-primary flex-1 !py-2 !text-xs"
                    >
                      <Navigation className="size-3.5" /> Directions
                    </a>
                    <a
                      href={mapUrl(h.lat, h.lng)}
                      target="_blank" rel="noreferrer"
                      className="btn-ghost flex-1 !py-2 !text-xs"
                    >
                      <MapPin className="size-3.5" /> Open in Maps
                    </a>
                  </div>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </>
      )}
    </PageTransition>
  );
}
