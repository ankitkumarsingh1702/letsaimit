import { hydrateRoot } from 'react-dom/client';
import App from './App.jsx';

// Hydrate the existing body directly. An extra layout wrapper would change the
// original document structure and could affect CSS or margin behavior.
hydrateRoot(document.body, <App />);
