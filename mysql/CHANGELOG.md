# Changelog

## [0.3.1](https://github.com/aicore8/aicore-packages/compare/mysql-v0.3.0...mysql-v0.3.1) (2026-12-16)


### Bug Fixes

* **mysql:** no misleading SCRIPT ERROR when a caller's callback reference fails, as in oxmysql ([c219900](https://github.com/aicore8/aicore-packages/commit/c2199004b6ecbc43ec1539b0ebdf00230c65f396))

## [0.3.0](https://github.com/aicore8/aicore-packages/compare/mysql-v0.2.1...mysql-v0.3.0) (2026-11-28)


### New Features

* **mysql:** database health watch, query answer timeout, writes kept through an outage ([eda4443](https://github.com/aicore8/aicore-packages/commit/eda444335ca33e105d2b3a3fa57970a6d57f8ecc))


### Bug Fixes

* **lib:** count WriteQueue timeouts after the probe answered; build the probe options once ([5e9ff2c](https://github.com/aicore8/aicore-packages/commit/5e9ff2c6a0eb7eec1ed4bfdc60cc5013f53e7105))
* **mysql:** drop a timed-out statement's connection, probe outside the pool, watch COMMIT ([5c84b4c](https://github.com/aicore8/aicore-packages/commit/5c84b4c96d40d2196ff1fd5f2777467915e376d9))
* **mysql:** stop timed-out statements with KILL QUERY, time out START TRANSACTION / COMMIT, own connection for timed prepared statements ([7977050](https://github.com/aicore8/aicore-packages/commit/7977050ea7ca93b59c671e57af25a55a79c90d2c))
* **mysql:** time out START TRANSACTION / COMMIT of interactive transactions too ([7aa84a9](https://github.com/aicore8/aicore-packages/commit/7aa84a9afbf1cc46b4e112590f2c12d19491c36b))

## [0.2.1](https://github.com/aicore8/aicore-packages/compare/mysql-v0.2.0...mysql-v0.2.1) (2026-11-18)


### Miscellaneous Chores

* rename aifivem to aicore8 (aicore8.com, github.com/aicore8, [@aicore8](https://github.com/aicore8) npm scope) ([4a8b17b](https://github.com/aicore8/aicore-packages/commit/4a8b17b2368a42ad9b9f1df85ca7dc2fa91dbec2))

## [0.2.0](https://github.com/aicore8/aicore-packages/compare/mysql-v0.1.0...mysql-v0.2.0) (2026-11-02)


### ⚠ BREAKING CHANGES

* @aicore-fivem/build, lib, mysql and shared are now @aicore8/build, lib, mysql and shared; change the imports and package.json dependencies.

### Code Refactoring

* publish the packages under the [@aicore8](https://github.com/aicore8) npm scope ([b061db9](https://github.com/aicore8/aicore-packages/commit/b061db9a1bc2cffe2ba915d2c99e9592dd11df3e))
