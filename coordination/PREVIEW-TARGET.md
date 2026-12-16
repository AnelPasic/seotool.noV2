# SeoTool V2

- GitHub — AnelPasic/seotool.noV2, main
- MedonWebSystem — starter/astro and kits/lead-intake at bef76e20a9cb636e880caa4c31b9c33882045c33
- Cloudflare Workers — seotool-no, preview alias v2
- Norwegian — https://v2-seotool-no.anel.workers.dev/
- English — https://v2-seotool-no.anel.workers.dev/en/

Run `npm ci` and `npm run preview:upload` from the repository root for a manual preview. The command uploads a version with no production traffic. The preview is public with noindex. Upload manually after a CMS commit.

Edit [V2 main in Pages CMS](https://app.pagescms.org/github/AnelPasic/seotool.noV2/main). Use the home hero and ordered Page Builder sections. Keep section IDs stable. H02 uses example data. H04 supports individual card visibility. H05 and H11 use global content. H09 lists published articles. H10 uses the shared FAQ. Use Site Chrome for logo, navigation and footer. Add legal links only when documents are available.

Edit the shared dark daisyUI theme and typography in [Tema og utseende](https://app.pagescms.org/github/AnelPasic/seotool.noV2/main/file/siteAppearance). Compare the result on the SeoTool pages and at `/design-system/mws/`, where the shared MWS components use the same theme.

Keep the price publication approval off until separately approved. Registration is not linked. The first action goes to the analysis guide. Existing English routes remain available without a language switcher.

The Medon adapter is configured for seotool.no with intake disabled. The current shared Worker only allows optimalisering.oslo.no. Register SeoTool with tenant isolation and verified privacy settings before connecting the IntakeService binding. Verify the receipt, mailbox, access controls and both languages before activation.
