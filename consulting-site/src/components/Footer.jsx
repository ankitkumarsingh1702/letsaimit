import { footerContents } from '../gallery/page-chrome.js';
import { contact } from '../data/contact-data.js';

export default function Footer() {
  return <footer className="site-footer reading" id="footer" dangerouslySetInnerHTML={{ __html: footerContents(contact) }} />;
}
