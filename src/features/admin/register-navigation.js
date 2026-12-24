import { BLOG_ATTRIBUTION_PATHS } from '../../lib/blogAttribution.js';

/** Query parameters navigate to saved rows only; they never grant access or save a decision. */
export function readAdminNavigation(search = '') {
  const params = new URLSearchParams(typeof search === 'string' ? search : '');
  const single = key => params.getAll(key).length === 1 ? params.get(key) : null;
  const requested = single('view');
  const view = requested === 'attendance' ? 'students'
    : ['register', 'billing', 'students', 'enquiries', 'parents'].includes(requested) ? requested : 'overview';
  const table = view === 'register' && single('table') === 'trial' ? 'trial' : 'enrol';
  const candidate = view === 'register' ? single('blog') : null;
  return { view, table,
    blog: BLOG_ATTRIBUTION_PATHS.includes(candidate) ? candidate : null,
    followUp: view === 'register' && single('followUp') === 'open' ? 'open' : null,
  };
}
