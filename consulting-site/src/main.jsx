import { hydrateRoot } from 'react-dom/client';
import App from './App.jsx';
import { pageForPath } from './gallery/page-navigation.js';

// Hydrate the existing body directly. An extra layout wrapper would change the
// original document structure and could affect CSS or margin behavior.
hydrateRoot(document.body, <App page={pageForPath(window.location.pathname)} />);
