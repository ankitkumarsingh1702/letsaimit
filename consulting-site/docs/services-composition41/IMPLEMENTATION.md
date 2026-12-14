# Final implementation contract — Services v41 candidate

24 reference/design readers have completed actual-image reviews. Latest user correction takes precedence over previous inline-category/narrow-prose/no-annotation rules. Current sourcebaseline v40 commit4c7b1c6b444111b10ac944ac3ba728035080c2fc. Scope #services on /services/ only. Four spacing reviewers are separately assigned. No content.js edits: all9paragraphs,9titles,27originalbullets exact.

## DOM/API contract (native services.js, identical React mirror)

Retain servicesContents/servicesSection/serviceStory API and sectionTitle mainh1/h2. Three article.service-story.service-story--CATEGORY aria-labelledby=service-CATEGORY-title. Each article first has h2.category-title (h3 where pageHeading=false), exact categoryname andexistingtitleID, ABOVE composition.

Then div.service-composition with:
1. div.service-notes-top aria-hidden=true containing figure.service-note.service-note--one and --two. Each includes svg.service-schematic viewBox="0 0 220 64" aria-hidden=true focusable=false plus figcaption.service-note-label exactservicename. Diagramcontainsnoessentialtext; allcapabilitiesalreadyintheprose. Eachfigure/data-service-tone= honey/orchid accordingly.
2. div.service-quote-opening aria-hidden=true withsvg.service-connectors.service-connectors--top viewBox="0 0 1000 44" preserveAspectRatio=none andtwo elbowpaths M200 0 H270 V42 andM800 0 H730 V42; plus span.service-quote openingcurlyquote. Thin dashedlines occupythisownrow, notparagraphs.
3. div.service-prose id=service-CATEGORY-detail containing exactly3 p.service-paragraph. Eachpstarts span.service-name data-service-tone=honey/orchid/blush with exactexistingtitle followedbyperiod+space+exactcanonicalparagraph. Allpblock, no categoryinline orseparator. No manualbr/nowrap/fixedtextheight.
4. div.service-quote-ending aria-hidden=true withclosing span.service-quote andsvg.service-connectors.service-connectors--bottom viewBoxsame, pathM730 0 V42 H800.
5. div.service-notes-bottom aria-hidden=true withfigure.service-note.service-note--three (blush), same structureasabove, alignedright.

Useoriginal9differentSVGschematics withsimpleprecisestrokes, broadflatpastelshapes, andbaseline. No fabricateddatagraphs,numbers,axesoroutcomeclaims. Motifs: segmenttomotionbranches;threepricingmodels;partnernetwork;opportunityapprovalorder;quoteapprovalworkflow;invoicereconciliation;recordmigration;entitymerging;systemconnections. LabelsoutsideSVGareexactnames, repeatcapabilitiesnotnewclaims. No cards/shadows/illustrateddashboardcontainers. Figuresaredecorative duplicatedinformation, hiddenfromAT; all9parasremainaccessible.

## CSS contract (only dist/services-editorial.css)

Use [data-page="services"] #main > #services.service-editorial to override laterpages.css. Maxstage1120px, viewport-aware widthcalc100vw-64px; max-width:none; centered on.paper axis withleft50%/translateX(-50%) andmargin-inline0. Do not change.paper,headerorothersections. Tablet availablewidth. At<=560px resetleft/transform,widthauto,max-widthnone andmargin-inline16px. This usesdocumentcontentarea, notscrollbargutter ascenter.

Category16px/600 with24px lineheight and14–16px gapbelow. Optional quietbracketpseudo-elements echoreferencewithoutalteringheadingtext. Body14px desktop (0.875rem),12px phone(.75rem),line-height1.65–1.75. Annotation12px/600,labelnaturallywraps. AllPJS, existingpaper/ink/palette. Mainsectionh124/22 unchanged.

Prosewidth min(84%, 60rem) desktop (about840–940of1120); setreasonablemax~840px ifneededaftermeasure, definitelyremove480cap. Atphone100%width, zeroadditionalinnergutters. Threeparagraphs12pxgap. text-wrap:balance/pretty withnaturalwrap. Categoryabove+articleboundaryfinerule+32–40px totalverticalseparation givesexplicitgroupidentity.

Topnotesdisplayflexspacebetween (this isonlygraphicannotations, notleft-text/right-card). Figurewidth min(24%,220px)desktop;phone44%. SVGwidth100%,heightauto;noSVGtext. Baselineandlargefilledshapeskeepreferencevisualweight. Bottomnotealignright. Allfigurestransparent,border0,margin0;noheightclipping. Quoterows40–44px maxdesktop,28–32phone;quotes40–48pxdecorative center. Leaders1pxdashedvar(--editorial-rule), noopacityontext. No leaderoverprose/captions. Reservedrowsauto/carefulheightonlyforgraphics, neverfixedparagraphheight.

Honey/orchid/blush appliesperfirst/second/thirdservice WITHINEACHgroup. Matchinginlinehighlight,artfills andlineaccent tokens inlightdark. Keepfullinkopacity. Quoteinkmuted. Inlinehighlightsflat-square,box-decoration-breakclone. ForcedcolorsCanvasText,hide purelydecorativegraphicsifneeded. Printreadable;nonewmotion.

## Ownership and gates

Rendererowner changesONLYnative services.js. CSSowner changesONLYnative dist/services-editorial.css. No builds/git/publish/browser byagents. RootsyncsReact,updatesexistingtests/scopegate andguidelines,buildsandverifies.

Native/React2routeparity,56sharedfiles;all55unaffectedassets/styles remainbyteexacttov40. EntireHomebody andServicesoutside#servicesexact. Mainh1exact. All9paragraphsfull,6anchors;categoryfirst abovecomposition.9notes/9schematics/9leaderpaths onlyinside#services. No collapsedcontent/cards. Actualwidths3203907681280 bothmodes plusenlargedtext. Importantnewgate:stageandproseexpanded,allnotes/prosevisiblewithoutoverlap,categoryABOVEitscompositionandpreviousgroupendsbeforethenextheading.
