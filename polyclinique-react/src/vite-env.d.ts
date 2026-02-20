/// <reference types="vite/client" />

interface ImportMetaEnv {
  // API Configuration
  readonly VITE_API_BASE_URL: string;
  
  // Application Configuration
  readonly VITE_APP_NAME: string;
  readonly VITE_APP_ENV: 'development' | 'staging' | 'production';
  
  // Authentication
  readonly VITE_TOKEN_KEY: string;
  readonly VITE_REFRESH_TOKEN_KEY: string;
  
  // Session timeout in minutes
  readonly VITE_SESSION_TIMEOUT: string;
  
  // Feature flags
  readonly VITE_ENABLE_2FA: string;
  readonly VITE_ENABLE_MOCK_DATA: string;
  
  // Development flag (automatically set by Vite)
  readonly DEV: boolean;
  readonly PROD: boolean;
  readonly MODE: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
