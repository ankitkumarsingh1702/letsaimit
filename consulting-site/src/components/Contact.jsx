import { contactContents } from '../gallery/contact.js';
import { contact } from '../data/contact-data.js';

export default function Contact() {
  return <section className="section reading contact-section contact-editorial" id="contact" aria-labelledby="contact-title" dangerouslySetInnerHTML={{ __html: contactContents(contact) }} />;
}
