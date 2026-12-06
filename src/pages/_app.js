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
      300: '#ddaf8d',
      400: '#d0926f',
      500: '#b97858',
      600: '#88543f',
      700: '#643d2d',
      800: '#42281e',
      900: '#242521',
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

    // Clear any stale dark attribute on document root
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.classList.remove('dark');

    // Warm up primary navigation routes quietly during idle time
    const prefetchTopRoutes = () => {
      TOP_NAV_ROUTES.forEach((route) => {
        try {
          routerRef.current.prefetch(route);
        } catch (e) {}
      });
    };
    let idleCallbackId = null;
    let idleTimerId = null;
    if ('requestIdleCallback' in window) {
      idleCallbackId = window.requestIdleCallback(prefetchTopRoutes, { timeout: 2500 });
    } else {
      idleTimerId = setTimeout(prefetchTopRoutes, 1200);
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
      // Generous failsafe (8s) so heavy compilation in dev never drops the loader mid-flight
      safetyTimerRef.current = setTimeout(() => setLoading(false), 8000);
    };

    const finishLoader = () => {
      if (safetyTimerRef.current) clearTimeout(safetyTimerRef.current);
      const elapsed = performance.now() - startTimeRef.current;
      const minDisplayMs = 240;
      const waitMs = Math.max(0, minDisplayMs - elapsed);

      hideTimerRef.current = setTimeout(() => {
        // Wait one animation frame after React commits the new page before revealing
        rafRef.current = requestAnimationFrame(() => {
          setLoading(false);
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

    const handleImmediateNav = () => {
      startLoader();
    };

    window.addEventListener('aac:nav-start', handleImmediateNav);
    router.events.on('routeChangeStart', handleRouteStart);
    router.events.on('routeChangeComplete', handleRouteComplete);
    router.events.on('routeChangeError', handleRouteComplete);

    return () => {
      clearTimers();
      if ('cancelIdleCallback' in window && idleCallbackId !== null) {
        window.cancelIdleCallback(idleCallbackId);
      }
      if (idleTimerId !== null) {
        clearTimeout(idleTimerId);
      }
      window.removeEventListener('aac:nav-start', handleImmediateNav);
      router.events.off('routeChangeStart', handleRouteStart);
      router.events.off('routeChangeComplete', handleRouteComplete);
      router.events.off('routeChangeError', handleRouteComplete);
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

            <Component {...pageProps} />
          </RoomNavbarProvider>
        </ChakraProvider>
      </main>
    </>
  );
}

export default MyApp;
