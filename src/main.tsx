import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/chakra-petch/500.css';
import '@fontsource/chakra-petch/700.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/600.css';
import './styles.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Saca la pantalla de arranque con un fundido corto.
const boot = document.getElementById('boot');
if (boot) {
  requestAnimationFrame(() => {
    boot.style.opacity = '0';
    setTimeout(() => boot.remove(), 220);
  });
}
