# Remote inspection

Inspected 2026-12-22 before preparing the public release:

- Repository: [ish3-is/ProjectNetwork](https://github.com/ish3-is/ProjectNetwork)
- GitHub API: public, size 0, default branch `main`, `has_pages: false`.
- `git ls-remote`: succeeded with no branch/tag refs returned.
- Git clone: succeeded, reporting an empty repository.
- Isolated preparation branch: `codex/nexus-v1-release`.
- No existing remote files, commits or branches were available to overwrite at inspection time.
- No push, force-push, Pages activation, tag or GitHub Release was performed.

The remote must be rechecked immediately before an approved push. If content appears, preserve and integrate it; this inspection is not authorization to replace later work.

## Later observation — 2026-12-22 12:12 UTC

The remote changed during preparation, without a push or Pages activation by this preparation agent. Local reflog and remote refs now show `main` at `36d1f0b9d1d87a64d8bbfa89757c92eec7eb9e1d` (Initial release). This contains an earlier snapshot of the public candidate. The history is preserved; subsequent reviewed fixes remain local worktree changes. The actor responsible is not inferred.

- Existing [custom workflow run](https://github.com/ish3-is/ProjectNetwork/actions/runs/51030117652) failed at Prettier lint; later checks and build were skipped.
- Existing [built-in Pages run](https://github.com/ish3-is/ProjectNetwork/actions/runs/51030167708) succeeded, but this is not functional acceptance.
- A real Edge visit to the target URL returned HTTP 200 with no `h1`, and 404 responses for `/site/main.tsx` and `/n.svg`. The deployed page exposes source-entry paths rather than the prepared Vite artifact. Acceptance: **FAILED**.
- The candidate uses `/ProjectNetwork/` and deploys `dist` through Actions. After approval, configure Pages to use GitHub Actions and verify the actual HTTPS deployment.
- No GitHub Release exists at inspection. Gitleaks scanned the observed one-commit history with zero findings.
- Approval is requested for the reviewed update and official v1.0.0 release, not to overwrite the existing history.

## Approved publication follow-up

The owner explicitly approved publication. Normal fast-forward pushes retained the initial commit. Pages was changed from `legacy` branch publishing to `workflow`. Revision `5c4f919` passed verification and deployment in run `51153132793`; the actual HTTPS site passed browser acceptance with no source-path 404s. See [post-deployment results](POST-DEPLOYMENT.md). The first approved workflow run exposed an IndexedDB incident-save race; the subsequent fix awaits transaction completion before closing the dialog and passed both CI and deployed browser tests.
