import { initCookieConsent } from '../ui/cookie-consent';
import { initCopyButtons } from '../ui/copy-buttons';
import { hydrateGoogleReviews } from '../ui/google-reviews';
import { setupLenisSmoothScroll } from '../ui/lenis-scroll';
import { initLinkBioMotion } from '../ui/motion-linkbio';
import { bindSharedDom } from '../ui/shared-dom';

bindSharedDom();
setupLenisSmoothScroll();
initLinkBioMotion();
initCopyButtons();
initCookieConsent();
void hydrateGoogleReviews();
