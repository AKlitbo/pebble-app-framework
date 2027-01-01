// the modules build-dev.ts points at the face it builds: the face's settings app, from its
// src/settings-app/app.ts, the settings page its src/pkjs/config.ts lists, and its appinfo's providers lists

declare module 'face:setup' {
  export const app: import('../app/app.models').SettingsEntry;
}

declare module 'face:config' {
  const config: unknown[];

  export default config;
}

declare module 'face:providers' {
  const providers: import('../../../ts/face-providers/narrow').WrittenProviders;

  export default providers;
}
