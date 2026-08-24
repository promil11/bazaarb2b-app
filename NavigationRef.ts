// navigation.ts
import { NavigationContainerRef } from '@react-navigation/native';
import * as React from 'react';

// This will hold the navigation container reference globally
export const navigationRef = React.createRef<NavigationContainerRef<any>>();

export function navigate(name: string, params?: any) {
    navigationRef.current?.navigate(name, params);
}
