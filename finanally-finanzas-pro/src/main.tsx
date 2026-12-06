import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import { AuthGate } from './features/auth/AuthGate';
import { MovementsGate } from './features/movimientos/MovementsGate';
import { FinanceProvider } from './store/FinanceProvider';
import './styles/global.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <FinanceProvider>
      <AuthGate>
        <MovementsGate>
          <App />
        </MovementsGate>
      </AuthGate>
    </FinanceProvider>
  </StrictMode>,
);
