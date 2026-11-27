import { initCookieConsent } from '../ui/cookie-consent';
import { hydrateGoogleReviews } from '../ui/google-reviews';
import { initHeaderNav } from '../ui/header-nav';
import { setupLenisSmoothScroll } from '../ui/lenis-scroll';
import { initHomeMotion } from '../ui/motion-home';
import { initQuoteForm } from '../ui/quote-form';
import { bindSharedDom } from '../ui/shared-dom';

bindSharedDom();
setupLenisSmoothScroll();
initHeaderNav();
initHomeMotion();
initQuoteForm();
initCookieConsent();
void hydrateGoogleReviews();
