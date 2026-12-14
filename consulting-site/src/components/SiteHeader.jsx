import { headerContents } from '../gallery/page-chrome.js';
import { contact } from '../data/contact-data.js';

export default function SiteHeader({ page = 'home' }) {
  return <header className="site-header" dangerouslySetInnerHTML={{ __html: headerContents(page, contact) }} />;
}
