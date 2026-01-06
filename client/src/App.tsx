import { useEffect } from 'react';
import { Toaster } from 'sonner';
import { AppRouter } from '@/routes';
import { usePreferencesStore } from '@/stores';

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================

function App() {
  const { theme } = usePreferencesStore();

  // Apply theme class to document
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  return (
    <>
      <AppRouter />
      <Toaster
        position="top-right"
        expand={false}
        richColors
        closeButton
        toastOptions={{
          duration: 4000,
          className: 'font-sans',
        }}
      />
    </>
  );
}

export default App;
