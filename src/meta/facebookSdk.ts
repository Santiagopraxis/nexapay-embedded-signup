import { GRAPH_API_VERSION } from '../config';
import type { EmbeddedSignupLoginOptions } from './loginOptions';

export interface FacebookAuthResponse {
  code?: string;
  accessToken?: string;
  userID?: string;
  expiresIn?: number;
}

export interface FacebookLoginStatus {
  status?: string;
  authResponse?: FacebookAuthResponse | null;
}

export interface FacebookSDK {
  init: (params: {
    appId: string;
    autoLogAppEvents: boolean;
    xfbml: boolean;
    version: string;
  }) => void;
  login: (callback: (response: FacebookLoginStatus) => void, options: EmbeddedSignupLoginOptions) => void;
}

declare global {
  interface Window {
    FB?: FacebookSDK;
    fbAsyncInit?: () => void;
  }
}

const SDK_SRC = 'https://connect.facebook.net/en_US/sdk.js';

let sdkPromise: Promise<FacebookSDK> | null = null;

export function loadFacebookSdk(appId: string): Promise<FacebookSDK> {
  if (sdkPromise) return sdkPromise;

  sdkPromise = new Promise((resolve, reject) => {
    const finish = () => {
      const sdk = window.FB;
      if (!sdk) {
        sdkPromise = null;
        reject(new Error('Facebook SDK missing after init'));
        return;
      }
      sdk.init({
        appId,
        autoLogAppEvents: true,
        xfbml: true,
        version: GRAPH_API_VERSION,
      });
      resolve(sdk);
    };

    if (window.FB) {
      finish();
      return;
    }

    window.fbAsyncInit = finish;

    if (document.getElementById('facebook-jssdk')) return;

    const script = document.createElement('script');
    script.id = 'facebook-jssdk';
    script.async = true;
    script.defer = true;
    script.crossOrigin = 'anonymous';
    script.src = SDK_SRC;
    script.onerror = () => {
      sdkPromise = null;
      reject(new Error('Facebook SDK failed to load'));
    };
    document.body.appendChild(script);
  });

  return sdkPromise;
}
