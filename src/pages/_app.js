// src/pages/_app.js
import React, { useEffect, useState, useRef } from 'react';
import Head from 'next/head';
import { ChakraProvider, extendTheme } from '@chakra-ui/react';
import { Inter, Merriweather, Plus_Jakarta_Sans, Sora, Work_Sans } from 'next/font/google';
import { AnimatePresence } from 'framer-motion';
import GarcyHyperspaceLoader, {
  preloadTunnelPhotos,
} from '@/components/garcy/GarcyHyperspaceLoader';
import { RoomNavbarProvider } from '@/components/archive/RoomNavbarContext';
import { applyTheme, getStoredTheme } from '@/lib/themeConfig';
import '../styles/globals.css';
import '../styles/gprime2026-results.css';
import '../styles/garcy.css';

// Import styles for Swiper
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

const workSans = Work_Sans({
  subsets: ['latin'],
  variable: '--font-work-sans',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const merriweather = Merriweather({
  subsets: ['latin'],
  weight: ['300', '400', '700', '900'],
  variable: '--font-merriweather',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

const sora = Sora({
  subsets: ['latin'],
  variable: '--font-sora',
  display: 'swap',
});

const theme = extendTheme({
  colors: {
    brand: {
      50: '#fbf5f1',
      100: '#f3e3d8',
      200: '#e6c5b0',
      300: '#F2C15A',
      400: '#d0926f',
      500: '#E5A93C',
      600: '#88543f',
      700: '#643d2d',
      800: '#42281e',
      900: '#111317',
    },
  },
  fonts: {
    heading: 'var(--font-work-sans), var(--font-sora), var(--font-merriweather)',
    body: 'var(--font-work-sans), var(--font-inter), var(--font-jakarta)',
  },
  components: {
    Button: {
      baseStyle: {
        fontWeight: 'medium',
        borderRadius: 'full',
      },
    },
  },
});

const TOP_NAV_ROUTES = [
  '/Research',
  '/projects',
  '/Events',
  '/News',
  '/Achievements',
  '/Administration',
  '/About',
];

function MyApp({ Component, pageProps, router }) {
  const [loading, setLoading] = useState(false);
  const startTimeRef = useRef(0);
  const hideTimerRef = useRef(null);
  const safetyTimerRef = useRef(null);
  const rafRef = useRef(null);
  const routerRef = useRef(router);
  routerRef.current = router;

  useEffect(() => {
    preloadTunnelPhotos();

    // Restore persisted multi-theme palette & Light/Dark mode cleanly
    const { palette, mode } = getStoredTheme();
    applyTheme(palette, mode);

    // Warm up primary navigation routes quietly in production (skip in dev so JIT compilation stays responsive)
    let idleCallbackId = null;
    let idleTimerId = null;
    const staggerTimers = [];
    const prefetchTopRoutes = () => {
      if (process.env.NODE_ENV !== 'production') return;
      TOP_NAV_ROUTES.forEach((route, idx) => {
        const t = setTimeout(() => {
          try {
            routerRef.current.prefetch(route);
          } catch (e) {}
        }, idx * 140);
        staggerTimers.push(t);
      });
    };
    if (process.env.NODE_ENV === 'production') {
      if ('requestIdleCallback' in window) {
        idleCallbackId = window.requestIdleCallback(prefetchTopRoutes, { timeout: 2500 });
      } else {
        idleTimerId = setTimeout(prefetchTopRoutes, 1200);
      }
    }

    const clearTimers = () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };

    const startLoader = () => {
      clearTimers();
      startTimeRef.current = performance.now();
      setLoading(true);
      // Long safety timeout (20s) so slow dev compiles stay covered until destination mounts
      safetyTimerRef.current = setTimeout(() => setLoading(false), 20000);
    };

    const finishLoader = () => {
      if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);
      const elapsed = performance.now() - startTimeRef.current;
      const minDisplayMs = 240;
      const waitMs = Math.max(0, minDisplayMs - elapsed);

      hideTimerRef.current = setTimeout(() => {
        // Wait for React commit + browser paint frame of the new route before revealing
        rafRef.current = requestAnimationFrame(() => {
          rafRef.current = requestAnimationFrame(() => {
            setLoading(false);
          });
        });
      }, waitMs);
    };

    const handleRouteStart = (_url, options) => {
      if (options?.shallow) return;
      startLoader();
    };

    const handleRouteComplete = (_url, options) => {
      if (options?.shallow) return;
      finishLoader();
    };

    const handleRouteError = (err, _url, options) => {
      if (options?.shallow || err?.cancelled) return;
      finishLoader();
    };

    const handleImmediateNav = () => {
      startLoader();
    };

    window.addEventListener('aac:nav-start', handleImmediateNav);
    router.events.on('routeChangeStart', handleRouteStart);
    router.events.on('routeChangeComplete', handleRouteComplete);
    router.events.on('routeChangeError', handleRouteError);

    return () => {
      clearTimers();
      if ('cancelIdleCallback' in window && idleCallbackId !== null) {
        window.cancelIdleCallback(idleCallbackId);
      }
      if (idleTimerId !== null) {
        clearTimeout(idleTimerId);
      }
      staggerTimers.forEach(clearTimeout);
      window.removeEventListener('aac:nav-start', handleImmediateNav);
      router.events.off('routeChangeStart', handleRouteStart);
      router.events.off('routeChangeComplete', handleRouteComplete);
      router.events.off('routeChangeError', handleRouteError);
    };
  }, [router.events]);

  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      window.console.warn = () => {};
    }
  }, []);

  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta
          name="description"
          content="Advanced Academic Center (AAC) at GRIET, Hyderabad - An inter-disciplinary research centre focused on innovation and excellence"
        />
        <link rel="icon" href="/images/logo.png" />
      </Head>

      <main className={`${inter.variable} ${merriweather.variable} ${jakarta.variable} ${sora.variable} ${workSans.variable} font-sans`}>
        <ChakraProvider theme={theme}>
          <RoomNavbarProvider>
            <AnimatePresence>
              {loading && <GarcyHyperspaceLoader key="hyperspace-loader" />}
            </AnimatePresence>

            <Component {...pageProps} key={router.route} />
          </RoomNavbarProvider>
        </ChakraProvider>
      </main>
    </>
  );
}

export default MyApp;
