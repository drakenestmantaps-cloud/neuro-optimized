import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { AnimatePresence, LazyMotion, MotionConfig, domMax } from 'framer-motion';
import { SplashScreen } from './screens/SplashScreen';
import { LoginScreen } from './screens/LoginScreen';
import { useNeuroStore, type HomeTab } from './store/useNeuroStore';
import { soundEngine } from './utils/soundEngine';

const OnboardingScreen = lazy(() =>
  import('./screens/OnboardingScreen').then((m) => ({ default: m.OnboardingScreen }))
);
const HomeScreen = lazy(() =>
  import('./screens/HomeScreen').then((m) => ({ default: m.HomeScreen }))
);
const LessonScreen = lazy(() =>
  import('./screens/LessonScreen').then((m) => ({ default: m.LessonScreen }))
);

type ParsedRoute =
  | { kind: 'splash' }
  | { kind: 'login' }
  | { kind: 'onboarding' }
  | { kind: 'home'; tab: HomeTab }
  | { kind: 'lesson'; lessonId: string; xpAward?: number; isDrill?: boolean };

const TAB_TO_PATH: Record<HomeTab, string> = {
  learn: '/home',
  practice: '/practice',
  quests: '/quests',
  profile: '/profile',
};

function parsePathname(pathname: string): ParsedRoute {
  if (pathname === '/login') return { kind: 'login' };
  if (pathname === '/onboarding') return { kind: 'onboarding' };
  if (pathname === '/home') return { kind: 'home', tab: 'learn' };
  if (pathname === '/practice') return { kind: 'home', tab: 'practice' };
  if (pathname === '/quests') return { kind: 'home', tab: 'quests' };
  if (pathname === '/profile') return { kind: 'home', tab: 'profile' };
  if (pathname.startsWith('/lesson/')) {
    const id = decodeURIComponent(pathname.slice('/lesson/'.length)).trim();
    if (id) return { kind: 'lesson', lessonId: id };
  }
  return { kind: 'splash' };
}

function routeToPath(route: ParsedRoute): string {
  switch (route.kind) {
    case 'splash':
      return '/splash';
    case 'login':
      return '/login';
    case 'onboarding':
      return '/onboarding';
    case 'home':
      return TAB_TO_PATH[route.tab];
    case 'lesson':
      return `/lesson/${encodeURIComponent(route.lessonId)}`;
  }
}

export const App: React.FC = () => {
  const [route, setRoute] = useState<ParsedRoute>(() =>
    typeof window === 'undefined'
      ? { kind: 'splash' }
      : parsePathname(window.location.pathname)
  );
  const [homeFocusLessonId, setHomeFocusLessonId] = useState<string | null>(null);

  const soundEnabled = useNeuroStore((s) => s.soundEnabled);
  const hapticsEnabled = useNeuroStore((s) => s.hapticsEnabled);
  const setActiveTab = useNeuroStore((s) => s.setActiveTab);
  const resetDemoFlow = useNeuroStore((s) => s.resetDemoFlow);

  // Idle-prefetch heavy screens right after first paint so navigation is instant
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void import('./screens/OnboardingScreen');
      void import('./screens/HomeScreen');
    }, 350);
    return () => window.clearTimeout(timer);
  }, []);

  const navigate = useCallback(
    (next: ParsedRoute, replace = false) => {
      if (next.kind === 'home') {
        setActiveTab(next.tab);
      }
      setRoute(next);
      const targetPath = routeToPath(next);
      if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
        if (replace) {
          window.history.replaceState({}, '', targetPath);
        } else {
          window.history.pushState({}, '', targetPath);
        }
      }
    },
    [setActiveTab]
  );

  useEffect(() => {
    if (route.kind === 'home') {
      setActiveTab(route.tab);
    }
    if (typeof window === 'undefined') return;
    const expected = routeToPath(route);
    if (window.location.pathname === '/' || window.location.pathname === '') {
      window.history.replaceState({}, '', expected);
    }
  }, [route, setActiveTab]);

  useEffect(() => {
    const onPopState = () => {
      const parsed = parsePathname(window.location.pathname);
      if (parsed.kind === 'home') setActiveTab(parsed.tab);
      setRoute(parsed);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [setActiveTab]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
    StatusBar.setStyle({ style: Style.Light }).catch(() => {});
    StatusBar.setBackgroundColor({ color: '#FAF8F3' }).catch(() => {});
  }, []);

  useEffect(() => {
    soundEngine.setEnabled(soundEnabled);
    soundEngine.setHapticsEnabled(hapticsEnabled);

    const handleFirstGesture = () => {
      soundEngine.unlock();
    };

    window.addEventListener('touchstart', handleFirstGesture, { passive: true });
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    return () => {
      window.removeEventListener('touchstart', handleFirstGesture);
      window.removeEventListener('pointerdown', handleFirstGesture);
    };
  }, [soundEnabled, hapticsEnabled]);

  return (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">
        <div className="app-shell-outer">
          <main className="app-shell-frame">
            <Suspense fallback={<div className="w-full h-full neuro-canvas" />}>
              <AnimatePresence mode="wait">
                {route.kind === 'splash' && (
                  <SplashScreen
                    key="splash"
                    onContinue={() => navigate({ kind: 'login' }, true)}
                  />
                )}
                {route.kind === 'login' && (
                  <LoginScreen
                    key="login"
                    onSuccess={() => navigate({ kind: 'onboarding' })}
                  />
                )}
                {route.kind === 'onboarding' && (
                  <OnboardingScreen
                    key="onboarding"
                    onFinish={() => navigate({ kind: 'home', tab: 'learn' })}
                  />
                )}
                {route.kind === 'home' && (
                  <HomeScreen
                    key="home"
                    focusLessonId={homeFocusLessonId}
                    onTabRouteChange={(tab) => {
                      const targetPath = TAB_TO_PATH[tab];
                      if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
                        window.history.replaceState({}, '', targetPath);
                      }
                    }}
                    onStartLesson={(lessonId, options) =>
                      navigate({
                        kind: 'lesson',
                        lessonId,
                        xpAward: options?.xpAward,
                        isDrill: options?.isDrill,
                      })
                    }
                    onProgressReset={() => setHomeFocusLessonId(null)}
                    onReplayFlow={() => {
                      setHomeFocusLessonId(null);
                      resetDemoFlow();
                      navigate({ kind: 'splash' });
                    }}
                  />
                )}
                {route.kind === 'lesson' && (
                  <LessonScreen
                    key={`lesson-${route.lessonId}`}
                    lessonId={route.lessonId}
                    xpAward={route.xpAward}
                    isDrill={route.isDrill}
                    onExit={(focusId) => {
                      setHomeFocusLessonId(focusId ?? null);
                      navigate({ kind: 'home', tab: 'learn' });
                    }}
                  />
                )}
              </AnimatePresence>
            </Suspense>
          </main>
        </div>
      </MotionConfig>
    </LazyMotion>
  );
};

export default App;
