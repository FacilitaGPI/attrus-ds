import * as React from 'react';
import type { AppSidebarProps } from '../AppSidebar/AppSidebar';
import type { AppTopbarProps } from '../AppTopbar/AppTopbar';

/** Every text the layout writes itself. Override to translate. */
export interface AdminLayoutLabels {
  skip: string;
  /** Name of the navigation landmark and of the drawer. */
  nav: string;
  openMenu: string;
  closeMenu: string;
  loading: string;
  errorTitle: string;
  errorBody: string;
  retry: string;
}

export interface AdminLayoutProps {
  /** AppSidebar props. The drawer state is owned by the layout; choosing an item closes it. */
  sidebar: Omit<AppSidebarProps, 'app' | 'mobileOpen' | 'onMobileClose' | 'className' | 'style'>;
  /** AppTopbar props. The menu button is put before `lead`. */
  topbar?: Omit<AppTopbarProps, 'className'>;
  /** Page heading (h1). */
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Page header actions. Shown only when status is 'ready'. */
  actions?: React.ReactNode;
  /** 'loading' and 'error' replace the content. Default 'ready'. */
  status?: 'ready' | 'loading' | 'error';
  /** Renders the retry button of the error state. */
  onRetry?: () => void;
  labels?: Partial<AdminLayoutLabels>;
  children?: React.ReactNode;
}

export declare const AdminLayout: React.FC<AdminLayoutProps>;
export default AdminLayout;
