# LUMEN LIBRARY — The World of Books

An atmospheric, browser-based 3D library built with Three.js. Explore the reading hall, discover real public-domain books, read them in an in-page reader, save favorites and listen with browser text-to-speech.

## Run locally
This is a static site. You can open `index.html` directly in some browsers, but a local web server is recommended because browser module imports and fetch requests may be restricted from `file://`.

For example, use any static server or the VS Code Live Server extension. No build step or API key is required.

## Publish with GitHub Pages
1. Create a GitHub repository.
2. Upload all files and folders from this project to the repository root.
3. Open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**.
5. Select `main` and `/ (root)`, then Save.
6. Wait for GitHub Pages to publish the site.

The site uses relative asset paths and is designed for GitHub Pages project URLs.

## Book sources
- Project Gutenberg catalog via [Gutendex](https://gutendex.com/).
- Original source pages and available formats at [Project Gutenberg](https://www.gutenberg.org/).
- Book legality and availability can vary by country. The project links to source-provided files and does not bypass DRM or access restrictions.

## Audio
- Browser speech synthesis (`speechSynthesis`) reads loaded text aloud.
- This is not an MP3 audiobook download. Real audiobook playback can be added using a source that exposes suitable audio files and metadata, such as LibriVox.

## Current prototype scope
- Three.js first-person 3D reading hall.
- Movement with WASD and mouse pointer lock.
- Gutendex search and book metadata.
- Reader for available plain-text Gutenberg books.
- Source-provided downloads/open-source fallback.
- Browser text-to-speech.
- Local favorites, reading progress and bookmarks.
- Responsive panels and reading view.

## Known limitations / next improvements
- The initial 3D environment is a single hall; themed rooms, upper gallery, stairs and richer object interactions are planned improvements.
- The current audio ambience is a subtle synthesized tone, not recorded rain/fireplace audio.
- The current shelf interaction opens the discovery catalog; individual book-to-shelf 3D placement can be added in a later iteration.
- PDF/EPUB are offered only when the source provides them; the in-page reader currently handles plain text.
- External APIs require an internet connection. Some sources may apply browser CORS restrictions.
