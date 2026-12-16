# Changelog

## [0.11.1](https://github.com/aicore8/aicore-packages/compare/lib-v0.11.0...lib-v0.11.1) (2026-12-16)


### Bug Fixes

* **lib:** readVec3 and readVec4 read Lua vectors, which reach JS as msgpack extensions ([8876b47](https://github.com/aicore8/aicore-packages/commit/8876b47ce8bcca3746be0a96b763e370204e025b))
* **lib:** readZoneShape reads Lua vectors, new readVec2 for ground points ([5f96cd0](https://github.com/aicore8/aicore-packages/commit/5f96cd04d35e0b95f12c5b7ce3104567200dfc48))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @aicore8/mysql bumped from ^0.3.0 to ^0.3.1

## [0.11.0](https://github.com/aicore8/aicore-packages/compare/lib-v0.10.0...lib-v0.11.0) (2026-12-10)


### New Features

* **admin:** dry-run check of a panel edit ([2b43462](https://github.com/aicore8/aicore-packages/commit/2b434624b7096f77426a50fac74399eac13ac3d7))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @aicore8/shared bumped from ^0.9.0 to ^0.10.0

## [0.10.0](https://github.com/aicore8/aicore-packages/compare/lib-v0.9.1...lib-v0.10.0) (2026-11-28)


### New Features

* inventory.save writes one player's inventory now ([33c6402](https://github.com/aicore8/aicore-packages/commit/33c6402e7737637aed4481c6851de82f50f4c915))
* **lib:** hands.free / onBlocked / handsFree guard: not cuffed and not downed, from the player bags ([a04eaf6](https://github.com/aicore8/aicore-packages/commit/a04eaf619977b15cb525659a26b658bb8dc0a3e5))
* **lib:** inHours and pickWeighted ([89178d0](https://github.com/aicore8/aicore-packages/commit/89178d0cfe28d874b4af33b59aede13dabca1af0))
* **lib:** inventory.onCount and reportsCounts, item total changes from the inventory ([e56e915](https://github.com/aicore8/aicore-packages/commit/e56e9154213dfec5ba101978a20d73e6d1843400))
* **lib:** onWeaponDamage, one read of every weapon hit with filters and cancel ([05fdde6](https://github.com/aicore8/aicore-packages/commit/05fdde6008d7672970751f68235be7516e70f9c7))
* **lib:** per-player rate limit on commands (default 3 a second) ([dace24a](https://github.com/aicore8/aicore-packages/commit/dace24a5bf92a3e0b3f12833535a8d118635644a))
* **lib:** routing bucket change events for players and entities, with filters ([25a4b06](https://github.com/aicore8/aicore-packages/commit/25a4b06c9fc35b99234dac6ac0b1e8b66ac4188b))
* **mysql:** database health watch, query answer timeout, writes kept through an outage ([eda4443](https://github.com/aicore8/aicore-packages/commit/eda444335ca33e105d2b3a3fa57970a6d57f8ecc))


### Bug Fixes

* **lib:** count WriteQueue timeouts after the probe answered; build the probe options once ([5e9ff2c](https://github.com/aicore8/aicore-packages/commit/5e9ff2c6a0eb7eec1ed4bfdc60cc5013f53e7105))
* **lib:** one playerDropped listener for every command's rate limit ([86e9286](https://github.com/aicore8/aicore-packages/commit/86e9286075b0206f2f23a86681b1af9f59db505c))
* **lib:** onWeaponDamage victim filters match every entity the hit is for, not only the first ([e4e4403](https://github.com/aicore8/aicore-packages/commit/e4e44035ad72d3b400400b5e15b626ab2392db90))
* **mysql:** drop a timed-out statement's connection, probe outside the pool, watch COMMIT ([5c84b4c](https://github.com/aicore8/aicore-packages/commit/5c84b4c96d40d2196ff1fd5f2777467915e376d9))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @aicore8/shared bumped from ^0.8.1 to ^0.9.0
    * @aicore8/mysql bumped from ^0.2.1 to ^0.3.0

## [0.9.1](https://github.com/aicore8/aicore-packages/compare/lib-v0.9.0...lib-v0.9.1) (2026-11-18)


### Miscellaneous Chores

* rename aifivem to aicore8 (aicore8.com, github.com/aicore8, [@aicore8](https://github.com/aicore8) npm scope) ([4a8b17b](https://github.com/aicore8/aicore-packages/commit/4a8b17b2368a42ad9b9f1df85ca7dc2fa91dbec2))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @aicore8/shared bumped from ^0.8.0 to ^0.8.1
    * @aicore8/mysql bumped from ^0.2.0 to ^0.2.1

## [0.9.0](https://github.com/aicore8/aicore-packages/compare/lib-v0.8.0...lib-v0.9.0) (2026-11-16)


### New Features

* **lib:** Enhanced server helpers (colshapes, vehicle damage read/restore, server repair), vehicleCondition, spawnVehicle damage ([4d91cbe](https://github.com/aicore8/aicore-packages/commit/4d91cbeedd9f53d9c1bb07746a5b21f5e343b598))
* **lib:** FiveM colshapes on both sides (createColshape, onColshape); ai-lib's zone engine uses them after a live test ([f734c02](https://github.com/aicore8/aicore-packages/commit/f734c02fd836f1ead117ad138ca39a16df92268b))


### Bug Fixes

* **lib:** colshape zones re-checked after hand-over, ped change and id reuse; interval limits how often a zone fires ([7423f2b](https://github.com/aicore8/aicore-packages/commit/7423f2bbd3c2020ced1cc61e7d25e19ac04ec449))
* **lib:** Enhanced BOOL results read as truthy, throw-based probe, damage read waits for the owner's first sync, every wheel index ([6b341ae](https://github.com/aicore8/aicore-packages/commit/6b341ae7f3899019bbb79d19f348dee0c040a9d5))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @aicore8/shared bumped from ^0.7.0 to ^0.8.0

## [0.8.0](https://github.com/aicore8/aicore-packages/compare/lib-v0.7.0...lib-v0.8.0) (2026-11-02)


### New Features

* **lib:** add illegal status, characters.idOf and paycheck and export types ([0f34765](https://github.com/aicore8/aicore-packages/commit/0f34765109482eed892fa94b34d5066c5a567f0b))
* **lib:** add mdt.hasWarrant for the active MDT's warrant check ([16b3fda](https://github.com/aicore8/aicore-packages/commit/16b3fdaa3775e97a1bb83a6a56c3ca9cae7e03d7))
* **lib:** add needs.set and type ai-hud's stress relief export ([531c402](https://github.com/aicore8/aicore-packages/commit/531c40292fcdde8a0097017a40dfdcabd7d9b337))
* **lib:** add phone.onUsed on both sides ([2ce688a](https://github.com/aicore8/aicore-packages/commit/2ce688a9e16211de6253a1200f5e87995ba85737))
* **lib:** add warrants for ai-core's own wanted system ([7b72635](https://github.com/aicore8/aicore-packages/commit/7b726359000c0e892e1a07fab80fbbf737afcbb7))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @aicore8/shared bumped from ^0.6.0 to ^0.7.0

## [0.7.0](https://github.com/aicore8/aicore-packages/compare/lib-v0.6.0...lib-v0.7.0) (2026-11-02)


### ⚠ BREAKING CHANGES

* @aicore-fivem/build, lib, mysql and shared are now @aicore8/build, lib, mysql and shared; change the imports and package.json dependencies.

### Code Refactoring

* publish the packages under the [@aicore8](https://github.com/aicore8) npm scope ([b061db9](https://github.com/aicore8/aicore-packages/commit/b061db9a1bc2cffe2ba915d2c99e9592dd11df3e))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @aicore8/shared bumped from ^0.5.0 to ^0.6.0
    * @aicore8/mysql bumped from ^0.1.0 to ^0.2.0

## [0.6.0](https://github.com/aicore8/aicore-packages/compare/lib-v0.5.0...lib-v0.6.0) (2026-11-02)


### New Features

* **lib:** online countMembers, membersOf and onJobState for job counts ([cc3308c](https://github.com/aicore8/aicore-packages/commit/cc3308c5d7c5fda02b38968f80082472b9b20df3))

## [0.5.0](https://github.com/aicore8/aicore-packages/compare/lib-v0.4.0...lib-v0.5.0) (2026-11-01)


### New Features

* **inventory:** client item list and item count events in the inventory contract and lib ([31eb748](https://github.com/aicore8/aicore-packages/commit/31eb74875fa323896ae9594abf35ca2bccf86649))
* **lib:** character search, ledger history, money and jobs helpers ([6400abc](https://github.com/aicore8/aicore-packages/commit/6400abcc2a66f1a843938fb3c8b809cc831e5f25))
* **lib:** every item definition on both sides ([847960d](https://github.com/aicore8/aicore-packages/commit/847960d3dbc8d2c16f943092ebacf41cc4525871))
* **lib:** inventory.canCarryItems, jobs.unemployed and characters.hasJobMember ([f75f1e8](https://github.com/aicore8/aicore-packages/commit/f75f1e8bf1f8e2a0f39b2c0fa27c59b0f67874be))
* **lib:** needs.add ([5c809f5](https://github.com/aicore8/aicore-packages/commit/5c809f59008c4d722f69bc39f7db891288b0c3e2))
* **lib:** online.sourceOf / characters, inventory itemsBySlot / firstStack ([56581e9](https://github.com/aicore8/aicore-packages/commit/56581e93f1b57d072b0629dffba2290e70bc600b))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @aicore-fivem/shared bumped from ^0.4.0 to ^0.5.0

## [0.4.0](https://github.com/aicore8/aicore-packages/compare/lib-v0.3.0...lib-v0.4.0) (2026-11-01)


### New Features

* **lib:** ban history, search and edits; open the admin panel on a section ([4db9b2d](https://github.com/aicore8/aicore-packages/commit/4db9b2daa00004eaeafe37de8da99767f5f3dea0))
* **lib:** entity searches, scaleform loader, spawn by model hash, players near a point and notification titles ([f508483](https://github.com/aicore8/aicore-packages/commit/f508483e0c78e3b300ff7c8a45d3e984c5818017))
* **lib:** item metadata, weight limits, client item definitions and client key checks ([f6db5da](https://github.com/aicore8/aicore-packages/commit/f6db5da7a69b79dd81bd42f318284f1c74644765))
* **lib:** offline characters, bans and script job definitions ([4e7d18c](https://github.com/aicore8/aicore-packages/commit/4e7d18cffd90fa32f221200797142ca7d6ccca3c))


### Code Refactoring

* split the packages into concept files and folders; public API unchanged ([c80a9ee](https://github.com/aicore8/aicore-packages/commit/c80a9ee8464711295d2703039e024c0b227398e2))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @aicore-fivem/shared bumped from ^0.3.0 to ^0.4.0

## [0.3.0](https://github.com/aicore8/aicore-packages/compare/lib-v0.2.0...lib-v0.3.0) (2026-10-31)


### New Features

* **lib:** needs.refill fills hunger and thirst through ai-core's HUD layer ([6584552](https://github.com/aicore8/aicore-packages/commit/6584552a7b2e0556a359e696552d9c1f4a0f575e))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @aicore-fivem/shared bumped from ^0.2.0 to ^0.3.0

## [0.2.0](https://github.com/aicore8/aicore-packages/compare/lib-v0.1.0...lib-v0.2.0) (2026-10-31)


### New Features

* **banking:** banking adapter accounts contract for linked job and gang money ([a98edae](https://github.com/aicore8/aicore-packages/commit/a98edaefbee02a94a24690c4544685497224054a))
* **billing:** bill contract for database-backed bills ([7bc582b](https://github.com/aicore8/aicore-packages/commit/7bc582b2788783ea6e534830dd190d4d4f59bcbe))
* **lib:** fuel, doors, garages, billing, banking, MDT, EMS, seat belt, stress, emote and clothing menu wrappers; target adapters; model points hosted by ai-lib ([fc4a13a](https://github.com/aicore8/aicore-packages/commit/fc4a13a50b30d31c92dda6162549fbe8a8f776b3))


### Bug Fixes

* **lib:** a target that is not ready yet keeps points as prompts instead of breaking the script ([385c85e](https://github.com/aicore8/aicore-packages/commit/385c85ebdee80cbe8f5b59c6d0dad90e568d1c04))
* **lib:** one drop listener for every PlayerState ([0c693f2](https://github.com/aicore8/aicore-packages/commit/0c693f2b3eda49f24c7519fb164036d8d901db9d))
* **lib:** teleports find the lowest ground outside interiors; NUI layers ([e6581bf](https://github.com/aicore8/aicore-packages/commit/e6581bf3611eff08427add5a839d5787b1b18bce))
* **lib:** world prompts follow entity spots; detect the target by ox_target or ai-target ([c434a69](https://github.com/aicore8/aicore-packages/commit/c434a69e24c8e447fab3d7f65f6c15fb8bb11447))


### Performance

* **lib:** ai-lib checks every resource's zones, so idle resources hold no timer ([960b1a2](https://github.com/aicore8/aicore-packages/commit/960b1a2ce17165370b942dce2eb4d27721d827a6))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @aicore-fivem/shared bumped from ^0.1.0 to ^0.2.0
