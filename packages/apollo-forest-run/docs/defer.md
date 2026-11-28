# `@defer` as regular writes

Status: prototype. Public API is the same as in [#787](https://github.com/microsoft/graphitation/pull/787)
(`ForestRun.writeExecutionResult`, `ExecutionResult` types); the internals differ.

## Idea

A deferred fragment is just another chunk of an object: data of an entity with a selection.
That is ForestRun's basic unit already, so each deferred result is written **as is**, as a regular write
rooted at its object. The write pipeline keeps the stored result of the operation up-to-date the same way it keeps
any other affected operation up-to-date. There is no splicing into a copy of the stored result.

All work stays on the write path. Reads of the operation remain `O(1)`: its stored tree is complete
(as far as data has arrived).

## Pipeline

```mermaid
flowchart TD
  A["Resolve part descriptor + anchor"] --> B["indexTree(part)<br/>+ capture nested anchors"]
  B --> C["applyMergePolicies<br/>(incoming = delivered data only)"]
  C --> D1["diffTree vs forest<br/>(other operations)"]
  C --> D2["diffTreeNodes vs owner tree<br/>(fills the owner)"]
  D1 & D2 --> E["updateAffectedTrees<br/>(owner is just another affected tree)"]
  E --> F["invalidate read results, broadcast"]
```

- **Initial result**: a regular `write`. Right after indexing (`WriteHooks.onIndexed`), anchors of objects with
  deferred fragments are captured.
- **Subsequent result**: each deferred fragment is a regular `write` with `WriteHooks.part`: a non-cacheable result
  rooted at the anchor node. Parts of one payload are written in one transaction (one broadcast), parents first.
- **Owner difference** (`applyOwnerDifference` in `cache/write.ts`): the only special step. The forest-wide
  difference of a node is computed against all chunks of the node in the forest, so fields the owner is still
  missing produce no difference when another operation already has the same values. The owner gets a difference
  computed against its own chunks (`diffTreeNodes`): `Filler`s for deferred fields, `Replacement`s for stale ones.
  The regular update step (`updateObject`) applies them with copy-on-write up to the root.

## Entities

| Entity | Where | Role |
| --- | --- | --- |
| `DeferSite` | `PossibleSelection.deferSites`, `ResolvedSelection.deferredFragments` | Deferred fragments of a selection (from #787) |
| `DeferAnchor` | `incremental/types.ts` | Where data of a deferred fragment goes: node key + selection of the object |
| Part descriptor | `createPartDescriptor` | Derived descriptor: owner document/variables, rooted at the anchor, `cache: false`, never registered |
| `IncrementalExecution` | `Store.incrementalExecutions` | Execution key + anchors by response path |
| `WriteHooks` | `cache/types.ts` | Internal `write` hooks: `part` (descriptor + owner) and `onIndexed` |

### Anchors are captured in the server view

Anchors are captured while indexing the incoming tree (before merge policies), so response paths of subsequent
results match exactly, and anchors are **identities** (node keys), never paths in the stored result. Local changes
of the stored result (list prepends, replaced links) can't redirect deferred data
(see apollographql/apollo-client#13530). Nested fragments are captured while indexing their parent part.

## Semantics

- **Data goes by identity**: deferred data of node `A` updates `A` in every operation selecting the delivered fields,
  including the owner. If the owner link has been replaced by `B` in the meantime, `B` doesn't receive `A`'s data
  and stays incomplete (the usual refetch logic applies).
- **Merge policies** see exactly the delivered data as `incoming`; `existing` comes from the forest.
- **Non-cacheable owners** (mutations): parts update other operations only; nothing else is needed.
- **Re-delivered values** override local edits (as any server write).

## Compared to #787

| #787 | Here |
| --- | --- |
| Splice into a copy of the stored result (`copySourcesUpToRoot`) | Regular `updateTree` copy-up |
| Placeholders resolved in the current stored result | Anchors captured from the incoming (server view) index |
| Server data bookkeeping, delivered-field filter, seeded `diffTree` | Not needed: the incoming tree is exactly the delivered data |
| Transient tree for non-cacheable operations | Not needed |
| Marking skipped patches as missing | Owner just isn't filled (incomplete → refetch) |

## TODO

- **Embedded anchors** (objects without keys): write at the closest node, wrapping the object difference along
  `pathFromNode` into a node difference (or a synthesized spine with sparse lists). Currently not written.
  Steps through unkeyed lists stay positional in any design.
- **Overlapping fields**: the 2022 format re-sends fields of the parent selection. Exclude fields covered by the
  parent selection from the part selection (descriptor-time), so e.g. a concat merge policy can't run twice.
- **Pending vs missing**: track pending fragments per chunk; reads report `streaming` instead of incomplete;
  on `completed` / `hasNext: false` pending fields become missing.
- **Owner difference granularity**: chunks of a node are aggregated, so one chunk of the owner isn't filled when
  another chunk of the same node in the owner has the same value. Diff incomplete chunks individually.
- **graphql-js 17 format** (`pending` / `id` / `completed`): anchors keyed by `pending.id`, captured on announce.
- **`@stream`**: a part anchored at a list (node + field), written as an appended list difference.
- Errors of deferred fragments; descriptor retention while an execution is pending; walking only objects with
  defer sites below when capturing anchors.

## Future: fragment watches

Updates of stored trees already produce what efficient fragment watches need: changed chunks with
`FieldInfo` entries (`FieldInfo.watchBoundaries` → affected fragments) and old → new data copies
(`UpdateTreeContext.drafts`). Deferred fragments go through the same updates, so a fragment watch can be notified
with the exact stored object once its (deferred) fragment is filled, without re-reading. Pending defer targets and
fragment watch subscriptions both need stable chunk identity across copy-on-write updates: one mechanism for both.
