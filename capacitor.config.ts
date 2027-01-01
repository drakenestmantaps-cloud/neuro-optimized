import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.neuro.ailearning',
  appName: 'Neuro',
  webDir: 'dist',
  backgroundColor: '#FAF8F3',
  android: {
    backgroundColor: '#FAF8F3',
  },
  plugins: {
    StatusBar: {
      overlaysWebView: false,
      style: 'LIGHT',
      backgroundColor: '#FAF8F3',
    },
  },
};

export default config;
