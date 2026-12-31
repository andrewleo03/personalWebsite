# Andrew Leonard · Academic website

A static homepage and a standalone page for [Oscilledger](oscilledger.html). The repository root is the web root. The site uses local fonts, SVG illustrations, CSS and JavaScript. It needs no package installation, build step, API keys, database or server-side code.

## Publish with GitHub Pages

1. Create a GitHub repository named `andrewleo03.github.io` under [andrewleo03](https://github.com/andrewleo03). If using GitHub Free, use a public repository.
2. Extract the archive and place its **contents** at the top level of the repository. The file `index.html` must be beside `assets/`, `files/`, `oscilledger.html` and the hidden `.nojekyll` file. Keep the filename capitalization as supplied.
3. Commit the files on the `main` branch. Review the PDFs before publishing. Both the résumé and the author manuscript will be downloadable on a public site.
4. Open **Settings → Pages**. Select **Deploy from a branch**, choose **main** and **/ (root)**, then save.
5. When the deployment finishes, visit [the GitHub Pages address](https://andrewleo03.github.io/). Test the résumé, paper, citation and contact links on the live page.

A differently named project repository also works. All local links are relative and will follow the repository subdirectory. See the [GitHub Pages quickstart](https://docs.github.com/en/pages/quickstart).

### Connecting a domain managed by Squarespace

GitHub Pages serves the website. Squarespace can remain the registrar and DNS provider.

1. [Verify the domain with GitHub](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages).
2. Set the chosen hostname under **Settings → Pages → Custom domain** in the repository before switching its DNS. Keep the `CNAME` file GitHub adds to the publishing branch.
3. In the domain’s DNS settings, follow [GitHub’s current record instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site). A `www` CNAME points to `andrewleo03.github.io` without any path. For an apex domain, use the apex records listed in GitHub’s guide. Preserve unrelated email and verification records.
4. When GitHub finishes checking the DNS and issues the certificate, enable **Enforce HTTPS**.

Once the permanent domain is known, use the full HTTPS URL for `og:image` in both HTML files to make social sharing previews reliable. The included image is `assets/images/social.png`. You can add a canonical link to each page and a `citation_pdf_url` meta tag on the paper page using the full published address of `files/oscilledger.pdf`.

## Add a photo

Replace `assets/images/headshot.jpg` with a square JPEG of the same name. A centered, 600 × 600 pixel portrait works well. The homepage shows it above the introduction in a circular crop. A one-pixel JPEG keeps the portrait hidden by default. To hide it again, restore that original file from Git. A hard refresh may be needed after replacement.

## Update the content

| To change | Edit |
| --- | --- |
| Biography, research, projects, teaching and honors | The corresponding sections of `index.html` |
| Email, GitHub or footer | Both HTML files, including the contact links and the structured data in `index.html` |
| Résumé | Replace `files/andrew-leonard-resume.pdf` |
| Manuscript | Replace `files/oscilledger.pdf` and check the abstract and metadata in `oscilledger.html` |
| BibTeX | Keep `files/oscilledger.bib` and the two `pre` elements with ID `cite-source` identical |
| Colors and typography | The light and dark theme variables at the top of `assets/css/site.css` |
| Interactive sphere | `assets/js/network.js` contains the renderer and controls. `assets/images/peers.webp` is the still version |
| Menu, themes, citation controls and paper explainer | `assets/js/site.js` |

For a new paper, create a new HTML page using the publication page as a starting point. Give it its own title, authors, abstract, citation, metadata and files. Add a corresponding entry to the publications section. The existing homepage citation dialog belongs to Oscilledger. Point other citation links at the new page’s `#citation` section.

## Preview and accessibility

Open `index.html` locally to review the site. To test with HTTP from the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [the local preview](http://127.0.0.1:8000/). Stop the local preview with Control+C. Clipboard access works best on localhost or HTTPS.

- Drag the sphere, or focus it and use the arrow keys. Space and Enter toggle motion.
- The animation starts paused when the device requests reduced motion. It also stops when the sphere leaves the viewport or the tab is hidden.
- The theme switch stores a light or dark preference in the current browser. There is no analytics script or contact form.
- Without JavaScript, the page still includes the text, links, static artwork, both protocol explanations and a downloadable citation.

## Credits

The manuscript is by Andrew Leonard, Joseph Oglio, Mikhail Nesterenko and Gokarna Sharma. DM Sans, DM Mono and Fraunces are bundled with their respective SIL Open Font Licenses in `assets/fonts/`. GitHub’s mark identifies links to GitHub.
