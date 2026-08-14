interface ImportMetaEnv {
  readonly VITE_APP_TITLE: string;
  readonly VITE_APP_ENV: 'development' | 'production' | 'testone' | 'testSecond' | 'testThird';
  readonly VITE_APP_CONTEXT_PATH: string;
  readonly VITE_APP_MONITOR_ADMIN: string;
  readonly VITE_APP_XXL_JOB_ADMIN: string;
  readonly VITE_SERVICE_API: string;
  readonly VITE_BACKEND_API: string;
  readonly VITE_APP_BASE_API: string;
  readonly VITE_APP_WS_API: string;
  readonly VITE_BUILD_COMPRESS: 'gzip' | 'brotli' | 'none';
  readonly VITE_APP_PORT: string;
  readonly VITE_APP_RSA_PUBLIC_KEY: string;
  readonly VITE_APP_RSA_PRIVATE_KEY: string;
  readonly VITE_APP_FILE_PRIVATE_KEY: string;
  readonly VITE_APP_CAPTCHA_ID: string;
}

declare const __DEV__: boolean;
