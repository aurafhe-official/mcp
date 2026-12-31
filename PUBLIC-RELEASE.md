# Public client release checks

Review the two hooks in this checkout, then enable them before contributing.

    git config --local core.hooksPath .githooks
    node scripts/check-public.mjs

Use Node 18 or later. The commit check reads the Git index. The push check also scans new commits, including intermediate snapshots. The package check runs before npm packing and validates the reviewed output inventory. CI detects problems after publication. Local hooks are optional and must be enabled separately on every checkout.

Only add reviewed public client files to scripts/public-files.json. Keep private implementation work in a separate restricted repository. Require another reviewer for policy, code, image or build changes. Never put sensitive data in paths, commit messages, test fixtures, issues or diagnostic logs. File checks cannot establish that source code is safe to disclose. Inspect content and review package contents before publishing.

If a sensitive artifact has already been pushed, stop distribution, notify the project owner privately and revoke any affected credentials. Deleting a file in a later commit leaves older copies accessible.
