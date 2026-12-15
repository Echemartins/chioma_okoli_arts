# Artwork dashboard guide

## Where to manage content
Sign in at /login, then open /admin/manageartworks. Upload Artwork at /admin/upload opens the same full editor for a new work.

The editor supports:
- Title, year, medium/materials, dimensions, series, category and theme.
- Conceptual description.
- Main image, alt text, and up to 24 additional images with captions and types (detail, process, light study, installation, full work). Upload JPEG, PNG or WebP files under 5 MB directly, or use existing Cloudinary/local image URLs.
- Reordering additional images.
- Up to 8 YouTube/Vimeo process video links. Video files should first be uploaded to the artist's video account.
- Exhibition history, process notes and EVA research observations.
- Explicit related artwork selections.
- Selected portfolio, homepage feature and EVA research placement.
- Display order (lower numbers appear first), acquisition availability, optional private reference price.
- Draft/published and reversible archive controls.

Save artwork after uploading images or changing fields. Unsaved image uploads may remain in Cloudinary; removal from a work does not delete the stored original.

## Visibility
A published, unarchived work appears in the public portfolio or archive. Selected portfolio marks the curated selection. Homepage displays the first eight published featured works in display order; its hero uses the first feature, otherwise the first selected work, otherwise the first public work. EVA marking includes the work on the research page, linking to its full documentation.
Drafts and archived works are hidden from public lists and detail pages. Archive does not permanently delete a record.
A description is required before publishing a newly edited work. Existing filename-based entries are retained until reviewed. Dates and materials are never invented.
Acquisition available changes the work's contact link to an acquisition enquiry. Optional internal prices are excluded from public artwork responses.

## Existing portfolio
The original seven curated works appear automatically in the dashboard. The first save stores an override in MongoDB; it is not necessary to edit lib/portfolio.js. Source slugs remain stable after renaming or archiving. Legacy database records matching an original title are adopted rather than duplicated. No production migration or content write was performed during implementation.

## Editor setup
Set CONTENT_EDITOR_EMAILS in .env.local for local use, and in the hosting environment for production:
CONTENT_EDITOR_EMAILS=artist@example.com,editor@example.com

Use existing registered login emails. Restart the local server / redeploy after changing environment variables. Artwork management and media uploads now require a signed login token whose email is on that allowlist, matching the Studio Notes access model. No email address is automatically granted access.
MongoDB stores the content; Cloudinary stores image uploads using the existing environment configuration.
Published edits are read dynamically; they do not require a rebuild. Reload an already-open public page to see saved changes.

## Scope
This dashboard manages artwork content and its placement. Studio Notes remains at /admin/journal. Artist biography, general page text, site-wide exhibition CV and CV PDF are separate from artwork records and are not made editable by this change.

## Validation
Run node --test tests/artworks.test.mjs for schema, URL validation, seed merging, publication/privacy and editor-authorisation checks.
Production build can be isolated from a running developer server by setting NEXT_BUILD_DIR=.next-artwork-check before npm run build; use that same variable with npm run start to preview that build.
Live database saves and Cloudinary uploads still need a check with an authorised editor account. Browser visual verification was unavailable in this session.

## Verified results
- Eight automated artwork tests passed.
- Isolated production build passed; only existing analytics/journal warnings remain.
- /admin/manageartworks, /admin/upload, /selected-works and /research returned HTTP 200.
- Nine unauthorised API checks returned 403, covering artwork list/create/update, both legacy update/upload paths, media upload, latest/top-viewed and request reads.
- Database and Cloudinary environment variables are present. CONTENT_EDITOR_EMAILS is not configured; no account was automatically authorised.
- No live database write or Cloudinary upload test was performed.

## EVA images and aligned image frames
The five artist-supplied EVA images are included as editable portfolio seed records (eva-study-01 through eva-study-05), with local assets under public/eva/. Public EVA Foam Research lists them through the existing artwork API. Temporary archive labels EVA foam study 01–05 are used rather than invented titles; descriptions identify visible subject matter and state that titles, dates and dimensions await confirmation.

Admin → EVA media (/admin/eva) lists EVA entries, opens the full artwork editor, and defaults new entries to EVA research / Mixed Media. Edit details and publish new entries there. Delete moves an entry to Deleted, hides it from public pages and preserves a tombstone so an original seeded entry cannot reappear. Show → Deleted allows restoring it as an unpublished draft; media originals are retained. Delete/restore use the existing authorised admin API.

Portfolio and admin grids now have equal square image frames. Images are centered and contained at their largest uncropped size, so title/details start at the same height within each row. Documentation thumbnails use the same treatment. Large hero/detail views retain their full image proportions.
The public header name and professional-title text is hidden with scoped CSS; the logo remains visible and the name remains available in the Home link's accessible label.

The unrelated commerce SaaS document was not treated as instructions for this artist website.

Verification: production build and all 27 automated tests passed. All five supplied EVA assets, the public research route and authorised EVA admin page returned 200. Unauthenticated entry removal returned 401; unsupported restore actions returned 400. No live artwork records were changed by verification. The supplied entries are merged into the existing read-time editable portfolio system; edits/deletion tombstones persist to MongoDB on the first admin action. Restart the local app to load the extended Artwork model. Live save/delete and visual browser checks remain pending.

## CV, homepage portrait and navigation icons
The supplied four-page artist CV is available unchanged at /documents/chioma-favour-okoli-cv.pdf, with View PDF and Download controls on /cv. Its copied bytes match the supplied file exactly. Selected education, exhibitions, curatorial experience and research on the CV page now follow that document; the MFA entry retains the document's "in view" qualification.
The original PDF's four pages were rendered and inspected. The source PDF was not edited.

The homepage's main image now uses /chioma_okoli.jpg, the same image used on About, with an artist caption and a link to /about. Featured artworks remain in the selected-works section below.
Home is first in the public navigation. The header's text wordmark remains hidden, as previously requested.
Page-link arrow characters are replaced by Lucide SVG icons across shared links, artwork cards, homepage/exhibition links, admin links, login/recovery links and enquiry submission. Printing uses a printer icon and CV download/open actions have their corresponding icons. Non-navigation text describing the relationship between painting and sculpture is retained.
Temporary PDF inspection dependencies live only under ignored tmp/pdf-review; website package dependencies were not changed.

Verification: production build passed. HTTP checks confirmed the homepage uses the About portrait in its main image, Home is present in navigation, and page-link arrows render as SVG icons. The CV page offers View/Download controls; the served PDF is byte-identical to the supplied file and is served as application/pdf. The homepage check used an isolated unavailable-database preview configuration, with no persistent environment changes or live data writes. Browser visual review remains pending.

## Homepage opening viewport
The small “An evolving artistic practice” and “Identity. Material. Memory.” labels are removed. The opening section is now a two-column desktop composition with the introduction on the left and the full portrait on the right. Its portrait height is tied to the viewport with space reserved for the header and caption.
At 800px and below, the portrait comes first, immediately below the header, followed by a smaller headline and compact introduction. The portrait remains centered and uncropped. Featured artwork fetching is isolated in a Suspense boundary so a slow artwork database does not block the opening portrait and copy.
Browser preview access was attempted but the browser host is unavailable; visual viewport verification remains pending.

Opening-layout verification: production build passed. A streaming HTTP check returned 200, confirmed the portrait appears before the copy in document order, and confirmed both small introductory labels are absent. In an isolated preview with a deliberately slow unavailable database, portrait markup arrived before the artwork response completed (about 1.1s versus 4.0s in that check). No persistent configuration or live data was changed. Responsive visual checks could not run because the browser host is unavailable.


## CV uploads ? 27 November 2026
The supplied DOC-20261031-WA0004.pdf replaces the included CV at public/documents/chioma-favour-okoli-cv.pdf, unchanged byte-for-byte. The previous included PDF is retained as chioma-favour-okoli-cv-previous.pdf.
Open Admin > Artist CV (/admin/cv), choose a PDF up to 4 MB, then select Upload and publish CV. This publishes immediately. Authorized editor access is required; the existing admin session and origin checks apply.
The replacement PDF is saved atomically in MongoDB as the ArtistCV current record. Uploads survive Vercel redeploys. /api/cv serves the current PDF for inline viewing or download (?download=1), without caching. It falls back to the included PDF when no upload is saved or the database is unavailable.
The public /cv page now previews the current PDF instead of maintaining a separate static summary, so later uploads update the complete public CV. No changes to the original PDF contents were made.
Validation: production build and targeted lint passed; nine CV-validation and admin-session tests passed. Route checks confirmed the public PDF matches the supplied file, anonymous admin requests are gated, signed-in editors can open the upload screen, and invalid PDF uploads are rejected. Route checks used an isolated unavailable database and performed no live writes.


## Promo sales - 14 December 2026

Artwork enquiries: Enquire to purchase opens /contact with the chosen artwork image, title, year, medium, dimensions and series where available. Campaign enquiries also include the active sale name and current sale price. Artwork acquisition and a short opening message are prefilled; the visitor adds their details/questions and sends the form. These enquiries appear in Admin > Contact Messages with artwork context included. Existing title-based contact links remain supported. Expired or unavailable sale selections show a notice and omit the old promotional price.

Enquire on WhatsApp opens WhatsApp directly from artwork pages and sale cards, addressed to the confirmed +2348165685370 with artwork details, the listed sale price when applicable, the public artwork link and the visitor's message. Name/email are required for website submission and optional for the WhatsApp handoff. The visitor must press Send inside WhatsApp; opening it does not create a website enquiry or send a message automatically. The confirmed destination is centralized in lib/contact-details.js.

Website promotion controls are in each sale's editor. Announcement bar, homepage feature, navigation highlight and dismissible popup are enabled by default, including for the existing End of Year Sale. Each can be switched off independently. The homepage feature follows the opening introduction and shows up to three available artworks. For multiple active campaigns, the lowest Navigation order receives each enabled spotlight. Promotion data refreshes every minute and when the browser regains focus; ending a sale or reaching its end date removes its highlights on refresh.

The popup appears after five seconds on public pages, excluding sale pages, and defaults to once every 12 hours per browser. Choose Every 24 hours (daily) for a daily interval. The display timestamp is stored locally when shown, so dismissing or following its link does not cause it to reappear on every page. Escape, the close icon, clicking the backdrop and Continue browsing dismiss it. Browser storage clearing or private browsing resets this frequency. No extra customer data is collected for popup timing.

Open Admin > Promo sales (/admin/promos) to create, edit, schedule or end a campaign. Add existing artworks through the searchable picker, or choose Add new artwork to create one without losing the campaign form. Reorder selected works, choose the hero image, and edit each reference price, sale price and availability. Campaign prices are separate from the artwork's USD reference price; both remain editable. Saving an artwork does not silently change another campaign's prices.

Set the campaign to Active and save to show it publicly and in the navigation. Optional start/end dates control when it appears. With multiple active campaigns, navigation groups them under Promo sales. End sale removes the campaign from navigation while retaining its record. Renaming a campaign preserves its URL. Preview shows the saved campaign to signed-in editors; save changes before previewing.

End of Year Sale was created at /promos/end-of-year-sale with the three visually matched existing artworks: The Waiting ($2,700 reference / $1,350 sale), The Choir ($400 / $280), and 4th Generation ($2,700 / $1,350). The database artwork reference prices were updated as requested. Other existing metadata and images were retained. Complimentary worldwide shipping, certificate details and terms follow the supplied design and can be edited. Unconfirmed fundraising text was omitted. The previous /studio-sale path redirects to this campaign.

Verification: production build and 21 targeted tests passed. Local production route checks against the connected database confirmed public prices/images, editor access protection, invalid-edit rejection and the legacy redirect. These checks performed no writes; the initial campaign creation and three reference-price updates were the only intended database changes. Desktop visual review confirmed navigation fit, uncropped images and aligned artwork cards. Push and redeploy the code to expose the new pages and controls on the hosted website.

## Online CV editor - 28 November 2026
Admin > Artist CV now includes an online editor with collapsible sections, profile/contact fields, and dated entries. Sections and entries can be added, removed and moved up or down. The initial private draft is transcribed from DOC-20261031-WA0004.pdf; review it before first publication.
Save draft persists content in the CVEditor singleton without changing the public CV. Preview PDF generates a private, uncached PDF without saving or publishing. Publish CV saves the draft and atomically replaces the public ArtistCV record with matching structured content and generated PDF bytes. The public /cv page renders the published sections; its View/Download links serve that same saved PDF.
Upload a PDF instead remains available and immediately selects the uploaded document for the public page. Uploads do not import text into the online editor or delete its saved draft. Publish the draft again to return to the online version. Existing PDF uploads and the included source file are not converted automatically.
The generated PDF uses bundled, unmodified Noto Sans fonts under the included SIL Open Font License. Font assets are explicitly included in Vercel function traces. PDF generation uses pdf-lib and @pdf-lib/fontkit. Input validation bounds section/entry counts and text size, rejects unsafe website URLs and control characters, and reports characters unavailable in the PDF font. Existing editor authorization and origin protections cover all new endpoints.
Verification: production build and targeted lint passed. Fifteen CV, PDF and admin-session tests passed, including multi-page generation, Igbo characters, long entries and validation failures. All six pages of the populated PDF were rendered and inspected. Production-server smoke checks covered private preview generation, authentication and invalid-input rejection, and verified that previewing did not replace the public CV. These checks performed no live database writes or public CV publication.

Promotion highlights verification: production build, targeted lint and all 23 targeted tests passed, including placement defaults, disabled settings, persistence and exact popup interval boundaries. Connected local production route checks verified the End of Year Sale highlight payload and existing access/price checks without database writes. Visual verification of these new placements could not be completed reliably because the computer-use preview returned an incorrect window capture.

Artwork enquiry verification: production build and targeted lint passed; all 16 targeted enquiry, promo and admin-session tests passed. Connected production route checks verified selected artwork metadata, the $280 Choir sale price, both enquiry links, preselected acquisition type/message, the confirmed WhatsApp number and encoded message, legacy URLs, general contact, and expired/missing selections. These checks submitted no enquiries and sent no WhatsApp messages. Browser visual verification was not repeated.

## Analytics repair - 14 December 2026
The website tracker records public page paths without query strings, retries temporarily failed submissions from a browser-session queue, and uses unique event IDs to avoid duplicate records on retry. Admin/login navigation is no longer added as new public traffic. Visits are saved before optional background IP geolocation; Vercel country/city headers are preferred and encoded city names are decoded. Missing or private IPs never fall back to the server?s own location.

Admin > Website analytics refreshes every 30 seconds and on focus. Choose Today, 7/30/90 days, All recorded history or custom dates. Date boundaries and displayed timestamps use Africa/Lagos. Counts distinguish pageviews, browser-cookie visitors, first-seen browsers and location coverage. Browser identifiers do not identify people; old ?sessions? were actually persistent browser cookies. Unknown locations and historical missing browser IDs are explicitly reported. Older admin/login visits and detected bots can be included with separate checkboxes. History is paginated instead of stopping at 50 records; errors are shown without replacing the last successful report with zeros.

Admin > Artwork visitors now reads current artwork pageviews from the same visit tracker, including previously recorded /selected-works/ and /gallery/ paths. Earlier and current artwork view records are displayed together in one history, with date and artwork filters. The archive selector has been removed. Filters and pagination are server-side; reset clears the actual filters.

The read-only database audit found 538 pageviews and 147 legacy artwork visitor records. 158 pageviews lacked location data and had no usable public visitor IP; those locations cannot be reliably recovered. Their visits remain available as Unknown. Visits that never reached any tracking endpoint cannot be reconstructed from this database. No historical visitor records were deleted, relabelled with invented locations or merged into fabricated counts. The changes require deployment to affect hosted tracking.

Analytics verification: the final production build passed, with only the pre-existing Journal image warning. Eleven analytics/admin-session tests passed, including same-origin local/proxy requests, Lagos date boundaries, private-IP rejection and failed geolocation. Production-server checks passed for authenticated reports, current artwork visits, the 147-record legacy archive, pagination, invalid date rejection, persisted pageviews, first-visit cookie consistency, duplicate event IDs, decoded platform locations, query/referrer sanitization and bot filtering. A labelled test record was created and removed in each recording check; historical records were not removed. The final check also passed through the alternate 127.0.0.1 local origin. Browser visual verification was not performed.

Artwork history/date-filter update: /admin/visitors now combines earlier and current artwork records into one date-filtered, paginated list. No records are migrated or deleted, and source collections remain unchanged. Website pageview totals are not increased by the older artwork records, since a view may have been tracked in both systems. Artwork ID/slug filters resolve aliases across both sources. From/To inputs are always visible in website analytics and apply to all pageview, visitor, location, popular-page and history reports; editing a date selects Custom dates. Artwork history defaults to all dates, and end-only filtering includes earlier history.

Unified-history verification: production build, targeted lint and all 11 analytics/admin-session tests passed. Read-only production route checks confirmed combined totals across both artwork data sources, ID/slug matching, Lagos start/end boundaries, end-only filtering, history pagination, date-filtered page visits and visible From/To controls without the archive selector. No historical records were changed by these checks.

## Acquisition enquiry dates and filters
Admin > Acquisition enquiries now displays each enquiry?s submitted date/time in Africa/Lagos, newest first. From/To filters cover full selected days and can be combined with All, Pending, Settled or Declined status. Leaving both dates empty shows the full recorded history; Reset filters restores that view. Dates come from existing createdAt timestamps; missing dates are labelled Not recorded. No enquiry dates/statuses were rewritten. The existing Mark as settled action refreshes the filtered list, and its route now correctly awaits Next.js params and validates status-only updates. Contact Messages is unchanged.

Acquisition enquiry verification: production build and targeted lint passed, with eight filter/admin-session tests passing. Read-only production route checks verified editor access protection, status filtering, combined date/status results against recorded enquiries, invalid date/status rejection and visible admin controls. No customer records/statuses were changed and no messages were sent.

## Restarting an ended promo sale - 15 December 2026
Admin > Promo sales now shows Restart sale on both manually ended and date-expired campaigns. Click it to resume immediately while retaining the saved URL, artwork selection, prices, copy, shipping terms and promotion settings. A future start date is cleared so it can resume now; past start dates are retained. Expired end dates are cleared; future end dates remain. Use Edit sale afterwards to set a new end date if needed. Content is validated before restart; missing/deleted selections or a selection with no published artwork must be corrected in the editor first. Concurrent edits are protected by an updatedAt check.

The client asked to restart sales themselves. No saved sale was restored during this task; all existing campaign statuses were left unchanged.

Restart-sale verification: production build and targeted lint passed; all 16 promo/restart/admin-session tests passed. Read-only production route checks verified authentication, missing-sale handling, invalid/ambiguous action rejection and admin access, and confirmed saved campaign snapshots were unchanged. No saved sale was restarted, ended, or otherwise edited.
