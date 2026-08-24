declare module '@envModule' {
    export const NEXTAUTH_SECRET: string;
    export const NEXTAUTH_URL: string;
    export const baseURL: string;
    export const API_BaseURLs: string;
    export const IMAGE_BASE_URL: string;
    export const IMAGE_BASE_URl_ACCOUNT: string
}

declare module '*.svg' {
  import React from 'react';
  import { SvgProps } from 'react-native-svg';
  const content: React.FC<SvgProps>;
  export default content;
}

declare module 'react-native-html-to-pdf' {
  const content: any;
  export default content;
}
