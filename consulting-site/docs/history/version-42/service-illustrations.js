/* Original editorial paper objects. All capability meaning stays in the HTML copy. */
const shape = (tone, d, extra = '') => '<path class="service-art-' + tone + '" d="' + d + '"' + extra + '/>';
const knockout = ' fill-rule="evenodd"';

export const serviceIllustrations = {
  strategy: [
    // A folded map: three market approaches connected by one deliberate route.
    shape('honey', 'M32 26L86 10V74L32 90Z') +
    shape('plum', 'M86 10L146 28V92L86 74Z') +
    shape('coral', 'M146 28L208 12V76L146 92Z') +
    '<path class="service-art-cut" d="M52 62L74 45L116 62L155 44L187 49"/>',

    // Three deliberately unequal, unprinted pricing tags share one opening.
    shape('honey', 'M40 52L61 34L178 9L190 43L66 70Z M66 52A7 7 0 1 1 52 52A7 7 0 1 1 66 52Z', knockout) +
    shape('plum', 'M39 52L64 29L202 31L200 70L65 76Z M66 52A7 7 0 1 1 52 52A7 7 0 1 1 66 52Z', knockout) +
    shape('violet', 'M40 52L69 31L197 49L188 91L62 75Z M66 52A7 7 0 1 1 52 52A7 7 0 1 1 66 52Z', knockout),

    // Three broad strips make a cyclic weave: plum over honey, honey over coral,
    // coral over plum. Interrupted underpasses leave at least eight units of paper.
    shape('plum', 'M81.84 54L139 7L151 21L110.86 54Z M42.92 86H71.95L62.22 94H33.19Z') +
    shape('honey', 'M89 21L101 7L113.14 16.98L98.62 28.91Z M141.51 40.31L191 81L179 95L127 52.24Z') +
    shape('coral', 'M36 62H125L144.46 78H36Z M181.76 62H214V78H201.22Z'),
  ],
  systems: [
    // A broad open cradle holds customer records without miniature UI detail.
    shape('honey', 'M61 26H88V12H118V26H126V21H156V31H176V79H61Z') +
    shape('coral', 'M146 17L178 12L187 69L155 74Z') +
    shape('plum', 'M36 43L55 35L64 59Q120 81 176 59L185 35L204 43L192 90H48Z'),

    // A contract holds changing terms together: one fold, one binding, two cuts.
    shape('plum', 'M42 13H157L198 47V87H42Z M97 33H142V45H97Z M97 59H154V71H122V76H97Z', knockout) +
    shape('violet', 'M157 13V47H198Z') +
    shape('coral', 'M58 11H78V89H58Z'),

    // A receipt ribbon folds across a ledger, with one plain seal.
    shape('plum', 'M70 30H212V86H70Z M82 73H120V80H82Z', knockout) +
    shape('coral', 'M26 16H142L202 74L182 94L122 54H26L34 46L26 36L34 26Z M138 24L143 29L129 51L123 48Z', knockout) +
    '<circle class="service-art-honey" cx="171" cy="65" r="10"/>',
  ],
  transformation: [
    // The same record stack travels through a single open gateway.
    shape('honey', 'M28 40H150L161 58H39Z M18 68H141L152 88H29Z') +
    shape('coral', 'M143 47L209 34L221 54L155 67Z') +
    shape('plum', 'M118 88V12H188V88H172V30H134V88Z'),

    // Unequal structures share one new architectural opening.
    shape('violet', 'M32 88V52C32 29 63 15 109 17L122 20V40C98 38 83 51 83 71V88Z') +
    shape('plum', 'M122 20C162 24 190 44 194 68H208V88H147V70C147 53 137 43 122 40Z') +
    shape('honey', 'M108 16L137 23L130 46L113 42Z'),

    // Two paper bands weave over and under each other, with open ends.
    shape('coral', 'M50 8L178 20V32H154L74 24V32H50Z M50 72H74V94H50Z M154 72H178V90H154Z') +
    shape('plum', 'M28 40H146V64H28Z M186 40H212V64H186Z') +
    shape('violet', 'M154 32H178V72H154Z'),
  ],
};
