// Decorative, native SVG diagrams. Service titles and descriptions carry the meaning.
const diagrams = {
  'lead-to-cash': '<path d="M52 38h20m48 0h20m48 0h20M66 33l6 5-6 5m68-10 6 5-6 5m68-10 6 5-6 5"/>' +
    '<rect x="8" y="14" width="44" height="48" rx="9"/><path d="M19 27h22l-8 10v10h-6V37z"/>' +
    '<rect x="76" y="14" width="44" height="48" rx="9"/><path d="M88 26h20m-20 8h20m-20 8h12"/>' +
    '<rect x="144" y="14" width="44" height="48" rx="9"/><path d="M156 25h20m-20 8h20m-20 8h11m-11 9h20"/>' +
    '<circle cx="222" cy="38" r="14"/><path d="m216 38 4 4 8-9M30 70v10h192V58M78 76v8m48-8v8m48-8v8"/>',
  'product-leadership': '<path d="M12 19h215M29 13v13m61-13v13m61-13v13m61-13v13M12 43h215M12 68h215"/>' +
    '<rect class="service-illustration-fill" x="24" y="34" width="61" height="18" rx="5"/><rect x="98" y="34" width="52" height="18" rx="5"/>' +
    '<rect x="66" y="59" width="74" height="18" rx="5"/><rect class="service-illustration-fill" x="154" y="59" width="61" height="18" rx="5"/>' +
    '<path d="m185 43 9 9 22-24m-22 0h22v22M12 87h215"/>',
  cpq: '<path d="M21 13h63l15 15v55H21zM84 13v16h15M34 39h49m-49 11h32m-32 11h20m15 0h14M34 72h49"/>' +
    '<path d="M112 48h24m-6-6 6 6-6 6M161 17h49M161 28h35"/>' +
    '<rect x="149" y="39" width="66" height="39" rx="10"/><circle cx="182" cy="58" r="12"/><path d="m176 58 4 4 8-9M149 86h66"/>',
  billing: '<path d="M42 21a29 29 0 1 1-13 33M17 27l12-6 6 13M19 36a29 29 0 0 1 23-15"/>' +
    '<path d="M52 32v30m8-24H48a6 6 0 0 0 0 12h7a6 6 0 0 1 0 12H42M91 48h22m-6-6 6 6-6 6"/>' +
    '<path d="M129 12h71l15 15v57l-8-4-8 4-8-4-8 4-8-4-8 4-8-4-8 4-8-4-14 4zM200 12v16h15M144 38h55m-55 11h38m-38 12h55m-55 11h25"/>',
  migration: '<ellipse cx="37" cy="18" rx="25" ry="8"/><path d="M12 18v31c0 11 50 11 50 0V18M12 33c0 11 50 11 50 0"/>' +
    '<ellipse cx="37" cy="70" rx="25" ry="8"/><path d="M12 70v13c0 11 50 11 50 0V70"/>' +
    '<path d="M76 32h25l22 20h27M76 77h25l22-25m20-6 7 6-7 6"/>' +
    '<ellipse cx="194" cy="32" rx="28" ry="9"/><path d="M166 32v43c0 12 56 12 56 0V32M166 48c0 12 56 12 56 0"/>' +
    '<path d="m184 65 7 7 13-15"/>',
  'ai-revenue': '<rect x="9" y="13" width="43" height="29" rx="7"/><path d="M19 24h23m-23 8h15"/>' +
    '<rect x="9" y="58" width="43" height="25" rx="7"/><path d="m20 70 5 5 12-13M52 28h25l18 20m-43 22h25l18-22"/>' +
    '<rect x="95" y="23" width="54" height="50" rx="13"/><path d="m122 32 4 11 11 5-11 4-4 12-4-12-11-4 11-5zM149 48h22m-6-6 6 6-6 6"/>' +
    '<path d="M181 18h47m-47 30h47m-47 30h47"/><circle cx="190" cy="18" r="4"/><circle cx="213" cy="48" r="4"/><circle cx="202" cy="78" r="4"/>',
};

export function serviceIllustration(kind) {
  const diagram = diagrams[kind];
  if (!diagram) throw new Error('Missing service illustration');
  return '<svg class="service-illustration" data-service-illustration="' + kind + '" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 96" width="240" height="96" aria-hidden="true" focusable="false">' +
    '<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + diagram + '</g></svg>';
}
