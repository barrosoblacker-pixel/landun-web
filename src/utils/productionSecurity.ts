import { router } from '@/router';

const PROTECTED_ROUTE_NAMES = new Set(['QUESTION']);

function isProductionEnvironment() {
  return import.meta.env.VITE_APP_ENV === 'production';
}

function isProtectedQuestionBankRoute() {
  return PROTECTED_ROUTE_NAMES.has(String(router.currentRoute.value.name || ''));
}

function preventDefault(event: Event) {
  event.preventDefault();
  event.stopPropagation();
}

export function setupProductionSecurityGuard() {
  if (!isProductionEnvironment()) return;

  document.addEventListener(
    'contextmenu',
    (event) => {
      if (!isProtectedQuestionBankRoute()) return;
      preventDefault(event);
    },
    true
  );
}
