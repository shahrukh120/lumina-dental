import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // Permanent once published to Google Play — do not change after first upload.
  appId: 'in.co.maxodent.app',
  appName: 'MaxoDent',
  webDir: 'dist',
  plugins: {
    // Content stays between the status bar and the navigation bar; dark
    // icons on the light UI.
    SystemBars: {
      insetsHandling: 'native',
      style: 'LIGHT',
    },
    SplashScreen: {
      launchShowDuration: 1200,
      launchAutoHide: true,
      backgroundColor: '#0c1f4a',
      showSpinner: false,
    },
  },
};

export default config;
