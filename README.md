# Slides site

A minimal static page that embeds a PDF using PDF.js. Prev/next, zoom, keyboard arrows, download link.

## Use it

1. Drop your PDF into this folder and rename it to **`slides.pdf`** (or change the `PDF_URL` constant in `app.js`).
2. Open `index.html` locally to test. **Important:** browsers block PDF loading from `file://`, so don't just double-click — run a local server:
   ```bash
   # any of these work
   python3 -m http.server 8000
   # then visit http://localhost:8000
   ```

## Deploy to GitHub Pages

1. Create a new repo on GitHub (public is easiest; private requires Pro for Pages).
2. From this folder:
   ```bash
   git init
   git add .
   git commit -m "initial"
   git branch -M main
   git remote add origin https://github.com/<you>/<repo>.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / `(root)`** → Save.
4. Wait ~1 minute. Your site appears at `https://<you>.github.io/<repo>/`.

## Edit the look

- Colors and fonts: top of `styles.css` (CSS variables).
- Title in the top bar: edit `<div class="title">Slides</div>` in `index.html`.
- Hide controls you don't want: delete the corresponding `<button>` in `index.html`.

## Notes

- PDF.js loads from a CDN (cdnjs). No build step. If you want everything self-hosted, download `pdf.min.mjs` and `pdf.worker.min.mjs` from the same URLs in `app.js` and point at local copies.
- Large PDFs (>20MB) work but take a moment on first load. GitHub limits files to 100MB.
