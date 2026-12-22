# Build, review and publish

1. Use Node.js 24 and `npm ci`. Edit the public fork only. Keep source inventory and evidence classifications consistent.
2. Run `npm run docs` when public editorial content changes. Run `npm run build` and `npm run preview`; then `npm run docs:pdf`. Rebuild so regenerated PDFs are included in `dist`.
3. Inspect every generated PDF page and AR/EN desktop/mobile screen. Do not copy private documents into `public`.
4. Run formatting, types, unit tests, disclosure scan, `npm audit --audit-level=moderate`, Gitleaks and `npm run test:e2e`. Review binaries/PDF metadata separately. Use `npm run format` for the formatter.
5. Run `npm run manifest`. Review the exact file list, exclusions and checks with the owner before the first publication. Recheck the remote with `git fetch` and `git ls-remote`; preserve new remote content if it appeared during review.
6. After explicit owner approval, recheck the remote, commit the reviewed changes on the existing history and push without force. The remote now contains an initial `main` commit; preserve it. If new changes appear, integrate them or prepare a compatible branch/PR before publishing.
7. In repository Settings → Pages, choose GitHub Actions. The workflow deploys only `main`, after all checks pass. Optional environment protection can gate subsequent deployments.
8. Open `https://ish3-is.github.io/ProjectNetwork/` in a real browser. Run the same browser test with `NEXUS_TEST_URL` set to that URL and inspect it manually. Validate mobile navigation, both languages/themes, a fault/recovery, import and all exports. Do not claim success based only on a workflow badge.
9. Create tag `v1.0.0` only after deployed acceptance. Create the release titled **NEXUS v1.0.0**, use `RELEASE-NOTES.md`, and attach the approved archive and `RELEASE-MANIFEST.json`. A new release requires a new version; never move the tag with force.

For rollback, revert the faulty commit normally and let the same checks deploy the revert. Do not rewrite history. GitHub authentication is used only through the operator's existing secure session; no token belongs in this repository.

The local preview script binds to loopback and is only a development convenience. The built application contains no localhost dependency. The pipeline uses a loopback preview on its runner solely to test the production build.

## Maintenance details

- `site/`: bilingual portfolio, interactive topology, growth and policy explorers.
- `noc-platform/src/`: public NOC; `model.ts` is simulation, `review.ts` is historical/design review.
- `public/docs/`: generated HTML/PDF documents and document styles; `scripts/documents.mjs` is the editorial generator.
- `scripts/slide-visuals.mjs` and `public/docs/slides.css`: presentation visuals.
- `tests/`: public invariants and browser acceptance.
- `public/reports/`: reviewed machine-readable results; update only with actual outputs.
- `.github/workflows/pages.yml`: pinned actions and deployment policy.

Archive only manifest-listed files; do not package `.git`, `.qa`, `dist`, `node_modules` or private tool directories. The source archive is designed to rebuild with `npm ci`.
