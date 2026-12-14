# Upgrading

> Draft. This file is for the 1.0 release and will be finished when 1.0 is tagged. Until then, check the [changelog](CHANGELOG.md) for changes.

## From 0.x to 1.0

Strand follows semantic versioning from 1.0: removals and renamed classes only in major versions, with a deprecation note in a minor version first.

Changes so far that may need a markup update:

| Before | After | Why |
|---|---|---|
| Step-by-step navigation `.st-steps` from the nav module | `.st-stepnav` | `.st-steps` is the core progress indicator |
| Six classes defined differently by core and a module ([#16](https://github.com/nixbys/strand/issues/16)) | To be decided before 1.0 | One owner per class |

How to check a site: search your templates for the classes in the "Before" column, and run `tools/check-classes.mjs` if you extend Strand with your own modules.
