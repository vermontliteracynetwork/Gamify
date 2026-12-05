import { Navigate, useLocation } from 'react-router-dom';
import { SLUGS } from './slugs';

export { gameSlug, gameIdFromSlug, guidePath } from './slugs';

// Sends an old address to its new one, search and hash kept.
export function SlugRedirect() {
  const { pathname, search, hash } = useLocation();
  const to = pathname.split('/').map((part) => SLUGS[part] ?? part).join('/');
  return <Navigate to={`${to}${search}${hash}`} replace />;
}
