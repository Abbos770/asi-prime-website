import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import '@fontsource-variable/playfair-display';
import '@fontsource-variable/manrope';
import './styles/global.css';
import App from './App';
import { I18nProvider } from './i18n/I18nProvider';
import { CartProvider } from './state/cart';
import { UiProvider } from './state/ui';
import { ToastProvider } from './state/toast';
import { AuthProvider } from './state/auth';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <I18nProvider>
          <AuthProvider>
          <CartProvider>
            <UiProvider>
              <ToastProvider>
                <App />
              </ToastProvider>
            </UiProvider>
          </CartProvider>
          </AuthProvider>
        </I18nProvider>
      </MotionConfig>
    </BrowserRouter>
  </StrictMode>,
);
