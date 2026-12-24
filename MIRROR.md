# Keeping Dstack in sync

Dstack tracks [`backnotprop/pstack`](https://github.com/backnotprop/pstack) and adds a product workflow in the `dstack-*` skills, this README's Dstack introduction, and the plugin metadata.

The clone has two remotes. `origin` is `regyee/dstack`. `upstream` is `backnotprop/pstack`. Keep custom product skills and Dstack metadata on `main`.

To bring in pstack changes, fetch `upstream`, inspect the changes, merge `upstream/main` into `main`, resolve any conflicts while preserving Dstack's additions, run the skill validation checks, and push `main` to `origin`. Do not push to the `upstream` remote.

The `dstack-*` skills are designed to be installable on their own. `dstack-mode` routes among them and then hands a ready brief to pstack's `/in-your-own-words` and `/poteto-mode` when those skills are available.
