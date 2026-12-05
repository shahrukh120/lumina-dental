// Native-app-only setup. Loaded lazily from main.tsx, only inside the
// Capacitor app, so none of this ships to website visitors.
import { App } from '@capacitor/app';
import { closeTopOverlay } from './utils/backButton';

export function initNativeApp() {
  document.documentElement.classList.add('native-app');

  // Android hardware/gesture back:
  //   1. close the topmost open overlay (modal, sheet, menu, lightbox, chat)
  //   2. otherwise go back in history (e.g. after tapping a section link)
  //   3. otherwise scroll to the top, and only then leave the app
  App.addListener('backButton', ({ canGoBack }) => {
    if (closeTopOverlay()) return;
    if (canGoBack) {
      window.history.back();
      return;
    }
    if (window.scrollY > 300) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    App.exitApp();
  });
}
