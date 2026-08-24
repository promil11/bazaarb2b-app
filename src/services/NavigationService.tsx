import { NavigationContainerRef, Route } from '@react-navigation/native';
import React, { createRef, MutableRefObject } from 'react';

type RootNavigationRef = NavigationContainerRef<ReactNavigation.RootParamList>;
type RouteRef = Route<string> | undefined;

export const navigationRef: MutableRefObject<RootNavigationRef | null> = createRef();
export const previousRouteRef: any = createRef();
export const prePreviousRouteRef: any = React.createRef<any>();
