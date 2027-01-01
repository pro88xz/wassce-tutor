import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.wasscetutor.app',
  appName: 'WASSCE Tutor',
  webDir: 'dist/android', // lean SPA shell (scripts/android-webdir.mjs); content is fetched online
  backgroundColor: '#fafbff',
  plugins: {
    SocialLogin: {
      providers: { google: true, facebook: false, apple: false, twitter: false },
      logLevel: 1,
    },
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: '#fafbff',
      showSpinner: false,
      androidScaleType: 'CENTER_CROP',
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#fafbff',
      overlaysWebView: false,
    },
    Keyboard: {
      resize: 'native',
    },
  },
}

export default config
