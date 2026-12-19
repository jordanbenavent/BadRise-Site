# BadUp-Site

Public pages of the BadUp app, served by GitHub Pages from `main` / `docs` (plain HTML, `.nojekyll`).

Two pages, sharing `docs/assets/` (style sheet, Space Grotesk, logo, icons, app screenshots):

- [docs/index.html](docs/index.html): the site, https://badup.jbnvt.com/ (what the app does, how to install it, FAQ).
  The iPhone section is https://badup.jbnvt.com/#iphone; the web app itself is https://badup.jbnvt.com/app/
  (`docs/app`, built by `app/tool/publish_web.sh` in the app repository: do not edit by hand).
- [docs/confidentialite/index.html](docs/confidentialite/index.html): privacy policy and deletion, the links to give to
  the Play Store:
  - Privacy policy: https://badup.jbnvt.com/confidentialite/
  - Account deletion: https://badup.jbnvt.com/confidentialite/#suppression
  - Data deletion (without deleting the account): https://badup.jbnvt.com/confidentialite/#donnees

  The old links (`/#confidentialite`, `/#suppression`, `/#donnees`) are sent there by a script in `index.html`.

Screenshots (`docs/assets/shots/`) come from `SCREENSHOTS=<folder> flutter test test_screenshots` in the app
repository, converted with `cwebp -q 82 -resize 600 0`. Never one that shows a real first name.

Update the privacy page's "Mis à jour le" date when its content changes.

Keep it in step with the app: what the server stores (`supabase/schema.sql` in the app repository), the phone
permissions, and the services used. To revisit when session sharing and invitations reach the server.
