import { servicesContents } from '../gallery/services.js';
import serviceGroups from '../data/service-groups.js';

export default function Services({ pageHeading = false }) {
  return <section className="section reading service-editorial" id="services" aria-labelledby="services-title" dangerouslySetInnerHTML={{ __html: servicesContents(serviceGroups, pageHeading) }} />;
}
