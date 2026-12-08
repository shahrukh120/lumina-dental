import React, { useEffect, useState } from 'react';
import { WifiOff, Wifi } from 'lucide-react';
import { Network } from '@capacitor/network';

// Tells the user when the connection drops (services, gallery and reviews
// load from the server), and offers a refresh once it's back.
// Uses Capacitor's Network plugin: inside the Android app the browser's own
// online/offline events don't fire; on the website it falls back to them.
const OfflineBanner: React.FC = () => {
  const [state, setState] = useState<'offline' | 'restored' | null>(null);

  useEffect(() => {
    let hideTimer: number | undefined;
    let offlineTimer: number | undefined;
    let wasOffline = false;

    const apply = (connected: boolean) => {
      window.clearTimeout(hideTimer);
      if (!connected) {
        // Ignore brief blips (e.g. Wi-Fi handover, app start-up): only
        // announce "offline" if the connection stays down for 1.5s.
        if (offlineTimer === undefined) {
          offlineTimer = window.setTimeout(() => {
            offlineTimer = undefined;
            wasOffline = true;
            setState('offline');
          }, 1500);
        }
      } else {
        if (offlineTimer !== undefined) {
          window.clearTimeout(offlineTimer);
          offlineTimer = undefined;
        }
        if (wasOffline) {
          wasOffline = false;
          setState('restored');
          hideTimer = window.setTimeout(() => setState(null), 8000);
        }
      }
    };

    Network.getStatus().then((s) => apply(s.connected)).catch(() => {});
    const listener = Network.addListener('networkStatusChange', (s) => apply(s.connected));

    return () => {
      window.clearTimeout(hideTimer);
      window.clearTimeout(offlineTimer);
      listener.then((l) => l.remove());
    };
  }, []);

  if (!state) return null;

  const offline = state === 'offline';
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed top-0 inset-x-0 z-[120] flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white shadow-lg ${
        offline ? 'bg-slate-900' : 'bg-green-700'
      }`}
    >
      {offline ? <WifiOff size={16} className="shrink-0" /> : <Wifi size={16} className="shrink-0" />}
      <span>{offline ? "You're offline — some sections need internet." : "You're back online."}</span>
      <button onClick={() => window.location.reload()} className="underline underline-offset-2 font-semibold shrink-0">
        {offline ? 'Retry' : 'Refresh'}
      </button>
    </div>
  );
};

export default OfflineBanner;
