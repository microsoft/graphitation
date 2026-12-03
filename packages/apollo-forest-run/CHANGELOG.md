# Change Log - @graphitation/apollo-forest-run

<!-- This log was last generated on Thu, 03 Dec 2026 13:41:33 GMT and should not be manually modified. -->

<!-- Start content -->

## 0.26.0

Thu, 03 Dec 2026 13:41:33 GMT

### Minor changes

- @defer support: ForestRun.writeExecutionResult writes complete and incremental delivery results (2022 draft format), splicing subsequent results into the stored result (vrazuvaev@microsoft.com_msteamsmdb)

## 0.25.14

Thu, 26 Nov 2026 14:10:59 GMT

### Patches

- Refactor: discriminate operation descriptor and indexed tree kinds (Operation | DetachedFragment); add optimizeDescriptorShape flag (default on) for stable descriptor object shape (vrazuvaev@microsoft.com_msteamsmdb)

## 0.25.13

Mon, 16 Nov 2026 20:10:07 GMT

### Patches

- Add optimizeIncompleteChunkInvalidation flag: avoid re-hydrating pending partial watches when an incoming result brings the same node without their missing fields (vrazuvaev@microsoft.com_msteamsmdb)

## 0.25.12

Mon, 16 Nov 2026 12:18:04 GMT

### Patches

- Perf: targeted hot-path optimizations and per-document descriptor cache (vrazuvaev@microsoft.com_msteamsmdb)

## 0.25.11

Thu, 08 Oct 2026 13:41:06 GMT

### Patches

- Repair shared composite references before indexing results and add the default-off honorKeyFieldsFalse flag to honor literal keyFields: false without changing legacy identity behavior by default. (vrazuvaev@microsoft.com_msteamsmdb)

## 0.25.10

Thu, 08 Oct 2026 08:53:21 GMT

### Patches

- Upgrade brace-expansion to 1.1.20 to fix recursion DoS (CVE-2026-102278) (celiac@microsoft.com_msteamsmdb)

## 0.25.9

Mon, 05 Oct 2026 12:42:05 GMT

### Patches

- Upgrade brace-expansion to 1.1.19 to fix stack-exhaustion DoS (CVE-2026-102276) (celiac@microsoft.com_msteamsmdb)

## 0.25.8

Wed, 30 Sep 2026 12:54:52 GMT

### Patches

- Upgrade js-yaml to fix CPU-DoS vulnerability (CVE-2026-84375) (celiac@microsoft.com_msteamsmdb)

## 0.25.7

Mon, 14 Sep 2026 08:31:26 GMT

### Patches

- Upgrade browserslist to 4.28.7 to fix DoS vulnerabilities (CVE-2026-73088, CVE-2026-73089) (celiac@microsoft.com_msteamsmdb)

## 0.25.6

Tue, 08 Sep 2026 09:04:10 GMT

### Patches

- Upgrade brace-expansion to 1.1.18 in compat lockfile to fix DoS vulnerabilities (celiac@microsoft.com_msteamsmdb)

## 0.25.5

Wed, 26 Aug 2026 17:08:34 GMT

### Patches

- fix(apollo-forest-run): resolve out-of-range list items to an undefined chunk instead of caching a hole (vrazuvaev@microsoft.com_msteamsmdb)

## 0.25.4

Tue, 25 Aug 2026 13:33:47 GMT

### Patches

- Upgrade js-yaml and brace-expansion in compat lockfile to fix security vulnerabilities (celiac@microsoft.com_msteamsmdb)

## 0.25.3

Fri, 21 Aug 2026 08:18:48 GMT

### Patches

- fix(apollo-forest-run): gate divergent chunk reconciliation behind the reconcileDivergentChunks flag (disabled by default) (vrazuvaev@microsoft.com_msteamsmdb)

## 0.25.2

Thu, 20 Aug 2026 13:52:47 GMT

### Patches

- fix(apollo-forest-run): report every occurrence of a divergent list in the malformed payload error, not just the damaged one. Also reports the slot/hole shape of the corrupted list, and never throws from the reporting itself (vrazuvaev@microsoft.com_msteamsmdb)

## 0.25.1

Thu, 06 Aug 2026 11:08:15 GMT

### Patches

- fix(apollo-forest-run): report a descriptive error instead of 'Cannot read properties of undefined (reading value)' when re-indexing a corrupted list. No behavior change - the malformed write is still accepted, it is only reported better when it is hit (vrazuvaev@microsoft.com_msteamsmdb)

## 0.25.0

Wed, 05 Aug 2026 17:17:27 GMT

### Minor changes

- Release descriptors of non-cacheable operations (opt-in via cleanupNonCacheableOperations) (vrazuvaev@microsoft.com)

## 0.24.5

Fri, 17 Jul 2026 12:07:00 GMT

### Patches

- fix(apollo-forest-run): reconcile divergent null and missing chunks during diffing (vrazuvaev@microsoft.com_msteamsmdb)

## 0.24.4

Tue, 14 Jul 2026 09:11:43 GMT

### Patches

- yarn upgrade (pavelglac@gmail.com)

## 0.24.3

Wed, 01 Jul 2026 08:15:20 GMT

### Patches

- Tolerate an explicit null embedded parent when applying a merge policy at write time (vrazuvaev@microsoft.com_msteamsmdb)

## 0.24.2

Fri, 26 Jun 2026 09:51:44 GMT

### Patches

- Enrich incompatible update invariant violation messages with operation, path, and type diagnostics (vrazuvaev@microsoft.com_msteamsmdb)

## 0.24.1

Tue, 09 Jun 2026 15:15:31 GMT

### Patches

- fix(apollo-forest-run): do not throw on empty covers value (vrazuvaev@microsoft.com_msteamsmdb)

## 0.24.0

Thu, 30 Apr 2026 12:37:52 GMT

### Minor changes

- rename conflicting API (pavelglac@gmail.com)

## 0.23.2

Mon, 13 Apr 2026 14:54:21 GMT

### Patches

- updating lodash version (celiac@microsoft.com)

## 0.23.1

Mon, 13 Apr 2026 10:14:02 GMT

### Patches

- fix perf regression on auto eviction (vrazuvaev@microsoft.com_msteamsmdb)
- update of picomatch and path-to-regexp (celiac@microsoft.com)
- fix(apollo-forest-run): index covered operations (vrazuvaev@microsoft.com_msteamsmdb)

## 0.23.0

Fri, 27 Mar 2026 15:51:00 GMT

### Minor changes

- feat(apollo-forest-run): per-partition auto-eviction (joeflateau@microsoft.com)

## 0.22.1

Tue, 24 Mar 2026 14:39:48 GMT

### Patches

- update of minimatch and immutable dependencies (celiac@microsoft.com)

## 0.22.0

Mon, 23 Mar 2026 14:19:47 GMT

### Minor changes

- optimize a "preloader pattern" where one operation explicitly covers selection of several other operations (vrazuvaev@microsoft.com_msteamsmdb)

## 0.21.1

Mon, 16 Mar 2026 14:29:08 GMT

### Patches

- fix enqueueListItem deleting instead of adding to itemQueue (vrazuvaev@microsoft.com_msteamsmdb)

## 0.21.0

Fri, 06 Mar 2026 20:27:05 GMT

### Minor changes

- Support "filter" and "filters" argument variants on Apollo "connection" directive (vrazuvaev@microsoft.com_msteamsmdb)

## 0.20.6

Fri, 06 Mar 2026 15:33:57 GMT

### Patches

- upgrade minimatch 3.1.3 (celiac@microsoft.com)

## 0.20.5

Fri, 30 Jan 2026 11:13:23 GMT

### Patches

- fix(apollo-forest-run): apollo-compatible behavior for corrupt writes (vrazuvaev@microsoft.com_msteamsmdb)

## 0.20.4

Thu, 04 Dec 2025 13:24:07 GMT

### Patches

- strip ids from keys. (pavelglac@gmail.com)

## 0.20.3

Mon, 01 Dec 2025 16:44:02 GMT

### Patches

- fix cross-spawn and image-size (pavelglac@gmail.com)

## 0.20.2

Fri, 28 Nov 2025 10:37:16 GMT

### Patches

- fix optimistic updates for array modifications (pavelglac@gmail.com)

## 0.20.1

Tue, 25 Nov 2025 15:38:25 GMT

### Patches

- Add exports and fix missing fields array to not contain empty entries. (pavelglac@gmail.com)

## 0.20.0

Fri, 21 Nov 2025 14:29:17 GMT

### Minor changes

- Operation history for trees (pavelglac@gmail.com)

## 0.19.1

Tue, 30 Sep 2025 06:26:46 GMT

### Patches

- Update @apollo/client to a semver version (dake.3601@gmail.com)

## 0.19.0

Tue, 22 Jul 2025 13:29:50 GMT

### Minor changes

- feat(apollo-forest-run): add partitioning for evictions (joe@joeflateau.net)

## 0.18.0

Fri, 18 Jul 2025 08:40:56 GMT

### Minor changes

- report path in unexpect refetch (pavelglac@gmail.com)

## 0.17.1

Wed, 02 Jul 2025 13:07:00 GMT

### Patches

- fix(apollo-forest-run): optimize reads for nonreactive fragments only (vrazuvaev@microsoft.com_msteamsmdb)

## 0.17.0

Fri, 27 Jun 2025 17:19:04 GMT

### Minor changes

- feat(apollo-forest-run): read and watch fragments (vrazuvaev@microsoft.com_msteamsmdb)

## 0.16.0

Mon, 23 Jun 2025 11:26:46 GMT

### Minor changes

- refactor(apollo-forest-run): various refactors necessary for future fragment watching (vrazuvaev@microsoft.com_msteamsmdb)

## 0.15.0

Thu, 19 Jun 2025 21:09:57 GMT

### Minor changes

- perf: store operations by key constructed from variables (vladimir.razuvaev@gmail.com)

## 0.14.1

Thu, 19 Jun 2025 15:37:11 GMT

### Patches

- new package release (pavelglac@gmail.com)

## 0.14.0

Thu, 19 Jun 2025 09:02:13 GMT

### Minor changes

- fix(apollo-forest-run): apply optimistic fragment writes correctly (vladimir.razuvaev@gmail.com)

## 0.13.3

Wed, 18 Jun 2025 11:30:48 GMT

### Patches

- fix type for ascendants (pavelglac@microsoft.com)

## 0.13.2

Wed, 18 Jun 2025 08:27:35 GMT

### Patches

- fix(apollo-forest-run): interface selection should be completed once (vrazuvaev@microsoft.com_msteamsmdb)

## 0.13.1

Tue, 17 Jun 2025 14:28:26 GMT

### Patches

- fix(apollo-forest-run): fix bogus optimistic data extract (vrazuvaev@microsoft.com_msteamsmdb)
- log number of notified watchers (pavelglac@microsoft.com)

## 0.13.0

Mon, 16 Jun 2025 10:23:51 GMT

### Minor changes

- log update stats (pavelglac@microsoft.com)

## 0.12.4

Thu, 05 Jun 2025 08:25:20 GMT

### Patches

- fix(apollo-forest-run): fix bogus operation id in extract (vrazuvaev@microsoft.com_msteamsmdb)

## 0.12.3

Wed, 21 May 2025 21:51:44 GMT

### Patches

- fix(apollo-forest-run): correctly write fragments on abstract types (vladimir.razuvaev@gmail.com)

## 0.12.2

Mon, 28 Apr 2025 15:16:24 GMT

### Patches

- fix(apollo-forest-run): use other approach for consistent root-level __typename (vrazuvaev@microsoft.com_msteamsmdb)

## 0.12.1

Fri, 25 Apr 2025 14:47:47 GMT

### Patches

- fix(apollo-forest-run): keep root-level __typename in sync when reading (vladimir.razuvaev@gmail.com)

## 0.12.0

Fri, 11 Apr 2025 16:00:56 GMT

### Minor changes

- feat(apollo-forest-run): cache extract (vrazuvaev@microsoft.com_msteamsmdb)

## 0.11.0

Thu, 10 Apr 2025 13:29:51 GMT

### Minor changes

- feat(apollo-forest-run): support custom logger and rudimentary telemetry (vrazuvaev@microsoft.com_msteamsmdb)

## 0.10.2

Tue, 01 Apr 2025 16:22:07 GMT

### Patches

- fix(apollo-forest-run): treat incorrect list items the same way as InMemoryCache (vrazuvaev@microsoft.com_msteamsmdb)

## 0.10.1

Mon, 31 Mar 2025 14:15:49 GMT

### Patches

- fix(apollo-forest-run): don't throw on incorrect written data (vrazuvaev@microsoft.com_msteamsmdb)

## 0.10.0

Mon, 31 Mar 2025 11:23:11 GMT

### Minor changes

- Build target ES2018; inlined asserts (vrazuvaev@microsoft.com_msteamsmdb)

## 0.9.3

Fri, 28 Feb 2025 15:25:36 GMT

### Patches

- fix(apollo-forest-run): do not rely on cached key for root-level objects (vrazuvaev@microsoft.com_msteamsmdb)

## 0.9.2

Thu, 27 Feb 2025 12:37:33 GMT

### Patches

- fix(apollo-forest-run): use replaceTree vs addTree to fix incorrect assumption (vrazuvaev@microsoft.com_msteamsmdb)

## 0.9.1

Mon, 24 Feb 2025 13:15:51 GMT

### Patches

- fix(execute): do not visit the same chunk twice when reading (vrazuvaev@microsoft.com_msteamsmdb)

## 0.9.0

Tue, 04 Feb 2025 12:28:13 GMT

### Minor changes

- Revert changes that prooved making perf worse (vladimir.razuvaev@gmail.com)

## 0.8.0

Fri, 31 Jan 2025 09:39:55 GMT

### Minor changes

- feat: configurable auto-eviction (vladimir.razuvaev@gmail.com)

## 0.7.0

Tue, 28 Jan 2025 14:30:28 GMT

### Minor changes

- perf: store operations by key constructed from variables (vladimir.razuvaev@gmail.com)

## 0.6.1

Mon, 27 Jan 2025 17:57:15 GMT

### Patches

- fix: prevent excessive re-renders (vladimir.razuvaev@gmail.com)

## 0.6.0

Fri, 13 Dec 2024 15:40:14 GMT

### Minor changes

- Expose explicit data cleanup through Apollo gc() method (vladimir.razuvaev@gmail.com)

## 0.5.0

Fri, 06 Dec 2024 11:56:43 GMT

### Minor changes

- Explicit LRU eviction as a part of write transaction (vladimir.razuvaev@gmail.com)

## 0.4.0

Wed, 13 Nov 2024 14:50:00 GMT

### Minor changes

- fix(apollo-forest-run): do not leak variables when operation is evicted (vladimir.razuvaev@gmail.com)

## 0.3.2

Mon, 28 Oct 2024 15:10:14 GMT

### Patches

- fix(apollo-forest-run): improve compatibility with apollo (vladimir.razuvaev@gmail.com)

## 0.3.1

Fri, 25 Oct 2024 16:52:17 GMT

### Patches

- refactor(apollo-forest-run): replace const enums with ES modules (vladimir.razuvaev@gmail.com)

## 0.3.0

Thu, 24 Oct 2024 18:47:00 GMT

### Minor changes

- zero dependencies for ForestRun (vladimir.razuvaev@gmail.com)

## 0.2.1

Wed, 23 Oct 2024 09:22:25 GMT

### Patches

- remove dependecy on relay-compiler-language-typescript (pavelglac@microsoft.com)

## 0.2.0

Tue, 22 Oct 2024 16:48:19 GMT

### Minor changes

- Initial ForestRun implementation (vladimir.razuvaev@gmail.com)
