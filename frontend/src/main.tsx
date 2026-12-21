import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider } from '@tanstack/react-router';
import { router } from './router';
import { registerPwaServiceWorker } from './lib/pwa';
import { installUiSounds, playSwooshSfx } from './audio/sfx';
import './index.css';

registerPwaServiceWorker();
installUiSounds();

let firstResolve = true;
router.subscribe('onResolved', () => {
  if (firstResolve) {
    firstResolve = false;
    return;
  }
  playSwooshSfx();
});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
