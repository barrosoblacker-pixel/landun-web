import type { Component } from 'vue';

export type NavMenuMenuItem =
  | {
      label: string | Component;
      icon?: Component;
      path: string;
    }
  | {
      label: string | Component;
      icon?: Component;
      path: string;
      groupLabel?: string | Component;
      children: NavMenuMenuItem[];
      leaf?: boolean;
    };

export type NavMenuMenu = NavMenuMenuItem[];
