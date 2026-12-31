# Pre-release checks

Reproduce the project's CI or deployment build before publishing. Inspect the actual configuration: lockfile, runtime/toolchain version, CI workflows, build command, outputs and documented release targets.

| Common failure | Check before release |
| --- | --- |
| Out-of-sync dependencies | Use the project's locked install command (for example, `pnpm install --frozen-lockfile`, `yarn install --immutable`, or `npm ci`) |
| Runtime/toolchain mismatch | Match the CI versions defined by the project |
| Wrong or missing output | Inspect the expected package artifacts, static files or server build |
| Missing configuration | Verify required configuration is available through approved channels; never copy secrets into the repository or report |
| Case-sensitive imports | Run relevant type checks and builds; inspect paths if necessary |
| Generated or untracked dependencies | Build from a clean checkout or isolated worktree; preserve the user's working changes |
| Runtime or documentation regression | Open the affected route, catalog or documentation build and exercise key flows |
| Packaging mismatch | Inspect the intended package files or distribution manifest before publishing |

Run project-specific formatting, linting, type checks, tests, and accessibility checks as applicable. Record actual commands, results and unavailable checks.

If a hosting platform is used, read its configuration and official documentation. For example, a Vercel project may need to verify its configured install/build commands and output directory; this is not a requirement for projects hosted elsewhere. Avoid pulling or exposing production secrets just to test a build.

After an authorized deployment, verify the status, destination and expected version. For a package release, check the registry version and the published artifact instead.
