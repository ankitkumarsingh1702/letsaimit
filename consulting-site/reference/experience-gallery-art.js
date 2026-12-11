import {frameArtwork} from './career-art/frame.js';
import personio from './career-art/personio.js';
import pebl from './career-art/pebl.js';
import salesforce from './career-art/salesforce.js';
import docusign from './career-art/docusign.js';
import intuit from './career-art/intuit.js';
import gotransverse from './career-art/gotransverse.js';
import rackspace from './career-art/rackspace.js';
import webex from './career-art/webex.js';
import kt from './career-art/kt.js';
import bristlecone from './career-art/bristlecone.js';
import wipro from './career-art/wipro.js';
const drawings = {personio,pebl,salesforce,docusign,intuit,gotransverse,rackspace,webex,kt,bristlecone,wipro};

export function galleryArtwork(kind, id = kind) {
  return frameArtwork(kind, id, drawings[kind] || personio);
}
