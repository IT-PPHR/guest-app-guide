Guest App Guide V1.0 — Phi Phi Holiday Resort

1. Extract ZIP. Put actual files in assets/ using names guide.pdf, tutorial.mp4, logo.png (optional). No real media are included. If names differ, edit config.js.
2. Test locally: open a terminal in this folder, run python -m http.server 8000, then open http://localhost:8000/ . Stop with Ctrl+C.
3. Create a public GitHub repository guest-app-guide. Upload index.html, style.css, app.js, config.js and assets folder contents, keeping the same structure.
4. Settings > Pages > Deploy from a branch > main > /(root) > Save. Open the actual published URL shown by GitHub.
5. Test PDF and video on iPhone/Android using mobile data. Generate a QR code from the published URL, not the PDF or video URL. Scan before printing.

Video: use MP4 H.264 + AAC for broad compatibility. GitHub browser upload has a 25 MiB per-file limit; for larger videos consider a dedicated video host with a direct HTTPS MP4 URL in config.js. GitHub Pages is not a dedicated streaming service. A YouTube watch link is not a direct MP4 URL and will not work in this video player. PDF preview is optional because mobile browsers vary; View PDF opens separately. Cross-origin download behavior depends on host/browser. Public hosting is only for guest-facing non-confidential material. Update files without changing the published URL to retain the same QR code.
