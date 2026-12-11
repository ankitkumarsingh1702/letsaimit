import { resultsContents } from '../gallery/results.js';
import { results, personio } from '../data/results-data.js';

export default function Results() {
  return <section className="section reading results-editorial" id="proof" aria-labelledby="proof-title" dangerouslySetInnerHTML={{ __html: resultsContents(results, personio) }} />;
}
