import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { initAnalytics, track } from './core/analytics';
import { recordVisit } from './core/storage';
import { todayChicago } from './core/today';

initAnalytics();
if (recordVisit(todayChicago())) track('return_visit');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
