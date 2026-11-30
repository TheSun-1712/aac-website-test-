// src/pages/_app.js
import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { ChakraProvider, extendTheme } from '@chakra-ui/react';
import { Inter, Merriweather, Plus_Jakarta_Sans, Sora, Work_Sans } from 'next/font/google';
import { AnimatePresence, motion } from 'framer-motion';
import GarcyHyperspaceLoader, {
  preloadTunnelPhotos,
} from '@/components/garcy/GarcyHyperspaceLoader';
import '../styles/globals.css';
import '../styles/gprime2026-results.css';
import '../styles/garcy.css';

// Import styles for Swiper
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';

// Load Work Sans Variable font
const workSans = Work_Sans({
  subsets: ['latin'],
  variable: '--font-work-sans',
  display: 'swap',
});

// Load other modern fonts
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

// Custom Chakra theme
const theme = extendTheme({
  colors: {
    brand: {
      50: '#e6eeff',
      100: '#b3cdff',
      200: '#80abff',
      300: '#4d8aff',
      400: '#1a68ff',
      500: '#0052e6',
      600: '#0041b3',
      700: '#003180',
      800: '#00204d',
      900: '#00101a',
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

function MyApp({ Component, pageProps, router }) {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    preloadTunnelPhotos();

    let hideTimer;
    let safetyTimer;
    const handleStart = () => {
      if (hideTimer) clearTimeout(hideTimer);
      if (safetyTimer) clearTimeout(safetyTimer);
      setLoading(true);
      // Failsafe: never allow photo tunnel overlay to stay stuck
      safetyTimer = setTimeout(() => setLoading(false), 1800);
    };
    const handleComplete = () => {
      if (safetyTimer) clearTimeout(safetyTimer);
      hideTimer = setTimeout(() => setLoading(false), 420);
    };

    router.events.on('routeChangeStart', handleStart);
    router.events.on('routeChangeComplete', handleComplete);
    router.events.on('routeChangeError', handleComplete);

    return () => {
      if (hideTimer) clearTimeout(hideTimer);
      if (safetyTimer) clearTimeout(safetyTimer);
      router.events.off('routeChangeStart', handleStart);
      router.events.off('routeChangeComplete', handleComplete);
      router.events.off('routeChangeError', handleComplete);
    };
  }, [router]);

  // Prevent Lottie console warnings in development
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      window.console.warn = () => {};
    }
  }, []);

  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="description" content="Advanced Academic Center (AAC) at GRIET, Hyderabad - An inter-disciplinary research centre focused on innovation and excellence" />
        <link rel="icon" href="/images/logo.png" />
      </Head>
      
      <main className={`${inter.variable} ${merriweather.variable} ${jakarta.variable} ${sora.variable} ${workSans.variable} font-sans`}>
        <ChakraProvider theme={theme}>
          <AnimatePresence>
            {loading && <GarcyHyperspaceLoader key="hyperspace-loader" />}
          </AnimatePresence>
          
          <motion.div
            key={router.asPath}
            initial={{ opacity: 0, scale: 0.99 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            <Component {...pageProps} />
          </motion.div>
        </ChakraProvider>
      </main>
    </>
  );
}

export default MyApp;
