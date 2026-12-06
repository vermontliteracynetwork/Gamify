import { Navigate, useLocation } from 'react-router-dom';
import { OLD_ADDRESS, SLUGS } from './slugs';

export { gameSlug, gameIdFromSlug, guidePath } from './slugs';

// Sends an old address to its new one, search and hash kept.
export function SlugRedirect() {
  const { pathname, search, hash } = useLocation();
  const to = pathname.split('/').map((part) => SLUGS[OLD_ADDRESS[part] ?? part] ?? OLD_ADDRESS[part] ?? part).join('/');
  return <Navigate to={`${to}${search}${hash}`} replace />;
}
