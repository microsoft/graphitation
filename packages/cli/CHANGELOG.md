# Change Log - @graphitation/cli

<!-- This log was last generated on Thu, 03 Dec 2026 15:08:39 GMT and should not be manually modified. -->

<!-- Start content -->

## 3.5.1

Thu, 03 Dec 2026 15:08:39 GMT

### Patches

- Update CLI snapshots for the closed resolver type aliases emitted by ts-codegen; no CLI implementation changes. (jakubvejr@microsoft.com_msteamsmdb)
- Bump @graphitation/ts-codegen to v5.8.0

## 3.5.0

Thu, 22 Oct 2026 09:31:02 GMT

### Minor changes

- Add --generate-type-map to opt in to public GraphQL payload TypeMap generation in legacy interfaces. (jakubvejr@microsoft.com_msteamsmdb)
- Bump @graphitation/ts-codegen to v5.7.0

## 3.4.0

Mon, 19 Oct 2026 16:34:37 GMT

### Minor changes

- Update interface generation to consume generated TypeScript file contents directly. (jakubvejr@microsoft.com_msteamsmdb)
- Bump @graphitation/ts-codegen to v5.6.0

## 3.3.5

Tue, 14 Jul 2026 09:11:43 GMT

### Patches

- yarn upgrade (pavelglac@gmail.com)
- Bump @graphitation/supermassive-extractors to v2.3.1
- Bump @graphitation/ts-codegen to v5.5.2

## 3.3.4

Wed, 28 Jan 2026 12:22:13 GMT

### Patches

- Bump @graphitation/ts-codegen to v5.5.1

## 3.3.3

Thu, 06 Nov 2025 11:02:27 GMT

### Patches

- Bump @graphitation/ts-codegen to v5.5.0

## 3.3.2

Thu, 02 Oct 2025 09:46:49 GMT

### Patches

- Bump @graphitation/ts-codegen to v5.4.2

## 3.3.1

Fri, 22 Aug 2025 16:40:17 GMT

### Patches

- [HOTFIX] group isLegacy param renamed to useLegacy (77059398+vejrj@users.noreply.github.com)
- Bump @graphitation/ts-codegen to v5.4.1

## 3.3.0

Fri, 22 Aug 2025 16:00:19 GMT

### Minor changes

- support legacy base context in groups (77059398+vejrj@users.noreply.github.com)
- Bump @graphitation/ts-codegen to v5.4.0

## 3.2.3

Thu, 14 Aug 2025 10:10:19 GMT

### Patches

- Bump @graphitation/ts-codegen to v5.3.0

## 3.2.2

Mon, 30 Jun 2025 10:45:07 GMT

### Patches

- Bump @graphitation/ts-codegen to v5.2.2

## 3.2.1

Fri, 27 Jun 2025 11:21:36 GMT

### Patches

- Bump @graphitation/ts-codegen to v5.2.1

## 3.2.0

Thu, 19 Jun 2025 11:34:51 GMT

### Minor changes

- Codegen support resolver context conditionality and creating groups in input file (77059398+vejrj@users.noreply.github.com)
- Bump @graphitation/ts-codegen to v5.2.0

## 3.1.2

Thu, 05 Jun 2025 08:39:11 GMT

### Patches

- ts-codegen resolver context types will be defined explicitly in the input file (77059398+vejrj@users.noreply.github.com)
- Bump @graphitation/ts-codegen to v5.1.2

## 3.1.1

Tue, 03 Jun 2025 11:06:26 GMT

### Patches

- [HOTFIX] resolver context types generation fixed (77059398+vejrj@users.noreply.github.com)
- Bump @graphitation/ts-codegen to v5.1.1

## 3.1.0

Mon, 02 Jun 2025 12:26:31 GMT

### Minor changes

- Resolver context subtypes added (77059398+vejrj@users.noreply.github.com)
- Bump @graphitation/ts-codegen to v5.1.0

## 3.0.0

Thu, 29 May 2025 15:22:30 GMT

### Major changes

- feat(ts-codegen): use IterableOrAsyncIterable for return type of list field resolvers (dsamsonov@microsoft.com)
- Bump @graphitation/ts-codegen to v5.0.0

## 2.1.1

Tue, 08 Apr 2025 15:39:00 GMT

### Patches

- Bump @graphitation/ts-codegen to v4.0.0

## 2.1.0

Wed, 02 Apr 2025 11:43:32 GMT

### Minor changes

- Changed build target from ES6 to ES2018 (vrazuvaev@microsoft.com_msteamsmdb)
- Bump @graphitation/supermassive-extractors to v2.3.0
- Bump @graphitation/ts-codegen to v3.2.0

## 2.0.1

Mon, 24 Mar 2025 11:24:11 GMT

### Patches

- Bump @graphitation/ts-codegen to v3.1.0

## 2.0.0

Wed, 19 Feb 2025 14:18:14 GMT

### Major changes

- chore(cli): bump ts-codegen version (dsamsonov@microsoft.com)

## 1.16.2

Wed, 19 Feb 2025 11:31:28 GMT

### Patches

- Bump @graphitation/ts-codegen to v3.0.0

## 1.16.1

Tue, 18 Feb 2025 09:21:15 GMT

### Patches

- Bump @graphitation/ts-codegen to v2.15.1

## 1.16.0

Wed, 12 Feb 2025 12:32:29 GMT

### Minor changes

- feat(ts-codegen): option to generate mandatory resolver types for graphql type extension (dsamsonov@microsoft.com)
- Bump @graphitation/ts-codegen to v2.15.0

## 1.15.0

Thu, 23 Jan 2025 11:35:51 GMT

### Minor changes

- new --generate-resolver-map flag (pavelglac@gmail.com)
- Bump @graphitation/ts-codegen to v2.14.0

## 1.14.0

Fri, 22 Nov 2024 09:11:34 GMT

### Minor changes

- Context type generation re-worked (77059398+vejrj@users.noreply.github.com)
- Bump @graphitation/ts-codegen to v2.13.0

## 1.13.1

Wed, 30 Oct 2024 12:58:29 GMT

### Patches

- Version bump fix (77059398+vejrj@users.noreply.github.com)

## 1.12.1

Thu, 24 Oct 2024 13:15:11 GMT

### Patches

- Bump (77059398+vejrj@users.noreply.github.com)
- Bump @graphitation/ts-codegen to v2.12.1

## 1.11.5

Wed, 23 Oct 2024 09:22:25 GMT

### Patches

- remove dependecy on relay-compiler-language-typescript (pavelglac@microsoft.com)
- Bump @graphitation/supermassive-extractors to v2.2.5
- Bump @graphitation/ts-codegen to v2.11.4

## 1.11.4

Thu, 17 Oct 2024 14:53:14 GMT

### Patches

- bump release version manually (pavelglac@microsoft.com)
- Bump @graphitation/supermassive-extractors to v2.2.4
- Bump @graphitation/ts-codegen to v2.11.3

## 1.11.2

Mon, 14 Oct 2024 07:58:57 GMT

### Patches

- Bump TS version to 5.5 (pavelglac@microsoft.com)
- Bump @graphitation/supermassive-extractors to v2.2.2
- Bump @graphitation/ts-codegen to v2.11.1

## 1.11.1

Mon, 15 Jan 2024 17:55:46 GMT

### Patches

- Bump @graphitation/ts-codegen to v2.11.0

## 1.11.0

Thu, 09 Nov 2023 13:12:42 GMT

### Minor changes

- added parameter to specify GraphQL enums which should remain Typescript enums (jakubvejr@microsoft.com)
- Bump @graphitation/ts-codegen to v2.10.0

## 1.10.0

Mon, 16 Oct 2023 10:17:21 GMT

### Minor changes

- Added possibility to migrate just specified enums to string unions (jakubvejr@microsoft.com)
- Bump @graphitation/ts-codegen to v2.9.0

## 1.9.0

Mon, 16 Oct 2023 09:30:34 GMT

### Minor changes

- ts-codegen can generate only enum files (jakubvejr@microsoft.com)
- Bump @graphitation/ts-codegen to v2.8.0

## 1.8.0

Sun, 08 Oct 2023 15:21:54 GMT

### Minor changes

- Backawrds compatibility changes reverted + added option to enable string unions instead of enums (jakubvejr@microsoft.com)
- Bump @graphitation/ts-codegen to v2.7.0

## 1.7.1

Thu, 21 Sep 2023 06:28:45 GMT

### Patches

- Bump @graphitation/supermassive-extractors to v2.2.1
- Bump @graphitation/ts-codegen to v2.6.1

## 1.7.0

Wed, 02 Aug 2023 12:50:20 GMT

### Minor changes

- enums in types are now string unions by default and added backwards compatibility flag + deprecation fixes (jakubvejr@microsoft.com)
- Bump @graphitation/ts-codegen to v2.6.0

## 1.6.0

Tue, 20 Jun 2023 11:38:47 GMT

### Minor changes

- Bump TS version in dev, move TS to peerDep (mnovikov@microsoft.com)
- Bump @graphitation/supermassive-extractors to v2.2.0
- Bump @graphitation/ts-codegen to v2.5.0

## 1.5.8

Mon, 29 May 2023 13:14:30 GMT

### Patches

- Bump @graphitation/ts-codegen to v2.4.3

## 1.5.7

Wed, 10 May 2023 11:46:01 GMT

### Patches

- Bump @graphitation/ts-codegen to v2.4.2

## 1.5.6

Tue, 09 May 2023 16:38:29 GMT

### Patches

- Bump @graphitation/ts-codegen to v2.4.1

## 1.5.5

Thu, 06 Apr 2023 11:07:30 GMT

### Patches

- Fix missing deps (mnovikov@microsoft.com)

## 1.5.4

Tue, 04 Apr 2023 10:29:16 GMT

### Patches

- Bump @graphitation/supermassive-extractors to v2.1.0

## 1.5.3

Tue, 28 Mar 2023 10:27:19 GMT

### Patches

- Bump @graphitation/ts-codegen to v2.4.0

## 1.5.2

Mon, 27 Mar 2023 13:30:13 GMT

### Patches

- Bump @graphitation/ts-codegen to v2.3.0

## 1.5.1

Thu, 16 Mar 2023 16:44:10 GMT

### Patches

- Fix typo that breaks everything (mnovikov@microsoft.com)

## 1.5.0

Thu, 16 Mar 2023 15:48:01 GMT

### Minor changes

- Add ability to specify model scope (mnovikov@microsoft.com)
- Bump @graphitation/ts-codegen to v2.2.0

## 1.4.1

Mon, 06 Mar 2023 15:25:06 GMT

### Patches

- Bump @graphitation/ts-codegen to v2.1.1

## 1.4.0

Mon, 06 Mar 2023 13:47:36 GMT

### Minor changes

- More legacy options for fun and glory (mnovikov@microsoft.com)
- Bump @graphitation/ts-codegen to v2.1.0

## 1.3.0

Wed, 01 Mar 2023 10:48:32 GMT

### Minor changes

- New codegen and new option (mnovikov@microsoft.com)
- Bump @graphitation/ts-codegen to v2.0.0

## 1.1.0-beta.8

Tue, 21 Feb 2023 14:58:31 GMT

### Changes

- legacy Scalars fixed (jakubvejr@microsoft.com)
- Bump @graphitation/ts-codegen to v2.0.0-beta.9

## 1.1.0-beta.7

Tue, 21 Feb 2023 10:16:35 GMT

### Changes

- Legacy interfaces fix (jakubvejr@microsoft.com)
- Bump @graphitation/ts-codegen to v2.0.0-beta.8

## 1.1.0-6

Mon, 20 Feb 2023 11:17:56 GMT

### Changes

- Models and Inputs exported in LegacyModels (jakubvejr@microsoft.com)
- Bump @graphitation/ts-codegen to v2.0.0-beta.7

## 1.1.0

Fri, 17 Feb 2023 23:47:12 GMT

### Patches

- Bump @graphitation/ts-codegen to v2.0.0-beta.6

### Changes

- [HOTFIX] models and legacyTypes import local enums (jakubvejr@microsoft.com)

## 1.1.0-beta.5

Fri, 17 Feb 2023 17:47:03 GMT

### Changes

- enums exported in LegacyTypes (jakubvejr@microsoft.com)
- Bump @graphitation/ts-codegen to v2.0.0-beta.5

## 1.1.0-beta.4

Thu, 16 Feb 2023 15:13:23 GMT

### Changes

- legacyTypes types export aliasing removed (jakubvejr@microsoft.com)
- Bump @graphitation/ts-codegen to v2.0.0-beta.4

## 1.1.0-beta.1

Thu, 09 Feb 2023 19:29:55 GMT

### Changes

- Added compat mode (jakubvejr@microsoft.com)
- Bump @graphitation/ts-codegen to v2.0.0-beta.1

## 1.0.4

Mon, 12 Dec 2022 15:37:15 GMT

### Patches

- remove unsused imports to be able to remove ts-morph (jakubvejr@microsoft.com)
- Bump @graphitation/ts-codegen to v1.0.2

## 1.0.3

Tue, 06 Dec 2022 07:52:21 GMT

### Patches

- removed unused identifiers in models and removed ts-ignore (jakubvejr@microsoft.com)

## 1.0.2

Mon, 28 Nov 2022 10:02:53 GMT

### Patches

- Import na Model path fixed (jakubvejr@microsoft.com)
- Bump @graphitation/ts-codegen to v1.0.1

## 1.0.1

Fri, 25 Nov 2022 15:30:59 GMT

### Patches

- Hotfix: dependencies fixed after the supermassive split (jakubvejr@microsoft.com)

## 1.0.0

Mon, 21 Nov 2022 14:12:11 GMT

### Major changes

- Supermassive split into multiple packages (jakubvejr@microsoft.com)
