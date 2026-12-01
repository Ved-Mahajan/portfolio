# Photography Portfolio

A static photography portfolio hosted free on **GitHub Pages**, with photos served from **Cloudinary**.
Photos tagged `portfolio` in Cloudinary appear on the site automatically. You don't need to change any code to add one.

## 1. One-time Cloudinary setup

1. Log in to https://console.cloudinary.com.
2. Go to **Settings (gear icon) → Security**.
3. Under **Restricted media types**, **untick "Resource list"**, then **Save**.
   This lets the website ask Cloudinary which photos have the `portfolio` tag.
   It exposes only the list of tagged photos (which are public on the site anyway). It does not expose your account.

## 2. Adding photos

1. Upload photos in **Assets / Media Library** (any folder is fine).
2. Select the photos → **Tag** → add the tag `portfolio`.
3. Put the photo in a category by also adding its category tag: `landscape` or `travel`.
   A photo can have several. Photos without a category tag still show under **All**.
4. *(Optional)* Add a caption: open a photo → **Metadata** → fill in **Caption** (or Alt text).

New photos can take a few minutes to appear because Cloudinary caches the list.
To remove a photo from the site, remove its `portfolio` tag.

Upload full-resolution JPEGs. Cloudinary creates small, fast WebP/AVIF versions automatically.
The free plan limits each image to 10 MB.

## 3. Personalise

Edit `config.js` to set your name, tagline, about text, email and Instagram handle.

**New category:** add a line to `categories` in `config.js`, e.g. `{ name: "Portraits", tag: "portraits" }`,
then tag photos `portraits` in Cloudinary.

The light/dark switch is at the bottom of the sidebar. The site follows the visitor's system setting until they click it.

## 4. Preview locally

```bash
python -m http.server 8000
```
Open http://localhost:8000.

## 5. Publish on GitHub Pages

1. Create a new **public** repository on GitHub, e.g. `portfolio`.
2. Push this folder:
   ```bash
   git add .
   git commit -m "Photography portfolio"
   git branch -M main
   git remote add origin https://github.com/<your-username>/portfolio.git
   git push -u origin main
   ```
3. On GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `(root)` → Save**.
4. After a minute your site is live at `https://<your-username>.github.io/portfolio/`.

To use `https://<your-username>.github.io/` with no `/portfolio`, name the repository `<your-username>.github.io`.
