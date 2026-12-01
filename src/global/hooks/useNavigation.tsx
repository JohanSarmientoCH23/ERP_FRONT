import React, { createContext, useCallback, useContext, useState } from 'react';

export const ACTIVE_VIEW_STORAGE_KEY = 'erp-minero-active-view';

export type AppViewKey = 'users' | 'roles' | 'account';

const VALID_VIEWS: ReadonlySet<AppViewKey> = new Set<AppViewKey>(['users', 'roles', 'account']);

function readSavedView(defaultView: AppViewKey): AppViewKey {
  try {
    const saved = window.localStorage.getItem(ACTIVE_VIEW_STORAGE_KEY);
    if (saved && VALID_VIEWS.has(saved as AppViewKey)) {
      return saved as AppViewKey;
    }
  } catch {
    // Ignorar fallos de almacenamiento restringido
  }
  return defaultView;
}

export interface NavigationContextValue {
  activeView: AppViewKey;
  navigate: (view: AppViewKey) => void;
  resetNavigation: (fallback?: AppViewKey) => void;
}

const NavigationContext = createContext<NavigationContextValue | null>(null);

export interface NavigationProviderProps {
  defaultView?: AppViewKey;
  children: React.ReactNode;
}

export function NavigationProvider({ defaultView = 'users', children }: NavigationProviderProps) {
  const [activeView, setActiveView] = useState<AppViewKey>(() => readSavedView(defaultView));

  const navigate = useCallback((view: AppViewKey) => {
    setActiveView(view);
    try {
      window.localStorage.setItem(ACTIVE_VIEW_STORAGE_KEY, view);
    } catch {
      // Ignorar fallos de almacenamiento
    }
  }, []);

  const resetNavigation = useCallback(
    (fallback: AppViewKey = defaultView) => {
      setActiveView(fallback);
      try {
        window.localStorage.removeItem(ACTIVE_VIEW_STORAGE_KEY);
      } catch {
        // Ignorar fallos de almacenamiento
      }
    },
    [defaultView]
  );

  return (
    <NavigationContext.Provider value={{ activeView, navigate, resetNavigation }}>
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigation(): NavigationContextValue {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error('useNavigation debe utilizarse dentro de un NavigationProvider.');
  }
  return context;
}
