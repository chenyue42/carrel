# Private website

Optional. The library is plain files, so any static host works; this is the
recipe the tools automate: a **private GitHub repo** mirrors the library, a
GitHub Actions workflow builds `_site/` with `bin/km-site` on every push to
`main`, **Cloudflare Pages** hosts it, and **Cloudflare Access** puts an
email-OTP login in front of it so only the addresses you list can open it.

## Keys

Create `~/.config/LIBRARY/secrets.env`, where LIBRARY is the name of the library's folder. You can point `CARREL_SECRETS` at another path instead. Run `chmod 600` on it and never commit it. It holds these keys.

```
GITHUB_TOKEN=            fine-grained PAT: Administration RW (to create the repo), Contents RW, Secrets RW, Variables RW
GITHUB_REPO=my-library   repo name under your account
CLOUDFLARE_ACCOUNT_ID=
CLOUDFLARE_API_TOKEN=    permissions: Cloudflare Pages: Edit; Access: Apps and Policies: Edit
CF_PAGES_PROJECT=my-library
ACCESS_EMAILS=you@example.com,friend@example.com
```

Cloudflare Zero Trust must be switched on once in the dashboard (the free plan
is enough). The `gh` CLI must be installed.

## Commands

```
bin/site-setup check    validates the keys and reports what exists; changes nothing
bin/site-setup apply    creates the private repo, the Actions secrets and variable,
                        the Pages project and the Access policy + app, then pushes main
bin/site-setup status   lists the latest Pages deployments and whether HEAD is live
```

`apply` also installs a repo-local git credential helper that reads
`GITHUB_TOKEN` from the secrets file at push time, so `git push` works without
storing the token in git config. Everything is idempotent; run `apply` again
after changing `ACCESS_EMAILS`.

The workflow (`.github/workflows/deploy-site.yml`) does nothing until the
`CF_PAGES_PROJECT` repository variable exists, so a clone that never publishes
does not see failed runs.

## Limits

Cloudflare Pages skips files over 25 MiB (`km-site` warns and leaves them out
of the site; they stay in the repo) and allows 20,000 files per deployment.
The site sends `noindex` headers and a `robots.txt` disallow in addition to
the login.
