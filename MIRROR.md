# Keeping Dstack in sync

Dstack tracks [`backnotprop/pstack`](https://github.com/backnotprop/pstack) and adds a product workflow in the `dstack-*` skills, this README's Dstack introduction, and the plugin metadata.

The clone has two remotes. `origin` is `regyee/dstack`. `upstream` is `backnotprop/pstack`. Keep custom product skills and Dstack metadata on `main`.

To bring in pstack changes, fetch `upstream`, inspect the changes, merge `upstream/main` into `main`, resolve any conflicts while preserving Dstack's additions, run the skill validation checks, and push `main` to `origin`. Do not push to the `upstream` remote.

The `dstack-*` skills support independent installation. Preserve the four checks, human confirmation and handoff in `dstack-mode` when syncing. The Dstack additions in `architect`, `poteto-mode`, Feature, usability review and session pickup carry product constraints into implementation. Verify the integration with `node --test tests/product-workflow.test.cjs` and the optional browser run in the README.
