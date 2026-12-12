# SeoTool V2

- GitHub — AnelPasic/seotool.noV2, main
- MedonWebSystem — starter/astro and kits/lead-intake at bef76e20a9cb636e880caa4c31b9c33882045c33
- Cloudflare Workers — seotool-no, preview alias v2
- Norwegian — https://v2-seotool-no.anel.workers.dev/
- English — https://v2-seotool-no.anel.workers.dev/en/

Run `npm ci` and `npm run preview:upload` from the repository root for a manual preview. The command uploads a version with no production traffic. Only the landing routes enter the preview and its Pagefind index. The preview is public with noindex.

Edit "SeoTool – norsk" and "SeoTool – English" in Pages CMS. Authenticated CMS editing and automatic deployment are unverified. The starter's remaining demo pages are for local use.

The Medon adapter is configured for seotool.no with intake disabled. The current shared Worker only allows optimalisering.oslo.no. Register SeoTool with tenant isolation and verified privacy settings before connecting the IntakeService binding. Verify the receipt, mailbox, access controls and both languages before activation.
