# Public release checklist

Use this repository as a release destination. Keep development, review, drafts and private implementations in a separate restricted system. Changes to previously allowed files can disclose confidential information just as easily as new files.

## In the release checkout

Use a clean clone and a trusted copy of the release tools. Review hooks before enabling them on each checkout.

    git config --local core.hooksPath .githooks
    node scripts/check-public.mjs

The index must match the reviewed paths, modes and SHA-256 digests. The push hook allows one commit directly above the existing public main branch. It rejects merges, new branches, tags, replacements and deletions. Use a public-safe author identity and commit message. This hook does not inspect metadata. It does not run on browser uploads, API writes or machines without the hook.

## Approving a change

1. Start from the current public main branch. In private, assemble only the intended public files. Never merge private Git history. Review the complete diff, including metadata, generated output, images and dependency changes.
2. A separate reviewer must approve each change. Record the exact Git blob SHA-256 and six-digit file mode in scripts/reviewed.json. Reconcile the path list and package inventories when needed. Hash generated outputs from a clean locked build. Keep the release record UTF-8 with two-space indentation and a final LF. Do not blindly refresh hashes to fix a failing check.
3. Run the file check and tests. Pack from a clean build with lifecycle checks enabled. Compare final archive contents and hashes with the independent approval before upload. Keep all credentials outside this checkout. If any reviewed bytes change, stop and repeat review.
4. Only the restricted publisher should have write access. Protect its approval record and GitHub permissions separately. A contributor who can replace both files and policy can defeat repository-only checks. Public CI runs after upload. Never submit proprietary changes as a public pull request.
