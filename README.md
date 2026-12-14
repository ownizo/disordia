# Disordia

Humorous English-language travel insurance **marketing platform** (not an insurer, not a broker).

Built as a static site for **Netlify**. HelloSafe widget slot lives on `/compare.html`.

## Structure

- `/` — Home + sales funnel
- `/compare.html` — Quote zone (HelloSafe embed placeholder)
- `/blog/` — 30 satirical posts (data in `js/posts.js`)
- `/about.html` — Positioning
- `/privacy.html` · `/terms.html` — Legal copy (plain English)
- `/css/styles.css` · `/js/site.js` · `/js/posts.js`

## Deploy on Netlify

1. Connect repo `ownizo/disordia`
2. Publish directory: `.` (site root)
3. No build command required (or use the one in `netlify.toml`)
4. Add custom domain `disordia.com` when ready
5. Paste HelloSafe widget into `#hellosafe-widget-slot` on `compare.html`

## Note

Disordia is a marketing platform. Comparison and purchase are handled by regulated partners.
