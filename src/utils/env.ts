export const env = {
  title: import.meta.env.VITE_APP_TITLE as string,
  environment: import.meta.env.VITE_APP_ENV as 'development' | 'test' | 'production',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL as string,
  debug: import.meta.env.VITE_APP_DEBUG === 'true',
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
}
