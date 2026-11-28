import type { Cache } from "@apollo/client";
import type {
  CacheEnv,
  ExecutionWriteOptions,
  Store,
  Transaction,
  WriteResult,
} from "../cache/types";
import type {
  NodeKey,
  OperationDescriptor,
  ResponsePath,
} from "../descriptor/types";
import type { IndexedTree } from "../forest/types";
import type {
  CompositeValueChunk,
  ObjectChunk,
  SourceObject,
} from "../values/types";
import type {
  CompleteExecutionResult,
  DeferAnchor,
  ExecutionResult,
  IncrementalDeferResult,
  IncrementalExecution,
  IncrementalStreamResult,
  InitialIncrementalExecutionResult,
  NodeAnchor,
  ResponsePathKey,
  SubsequentIncrementalExecutionResult,
} from "./types";
import { ValueKind } from "../values/types";
import { write } from "../cache/write";
import { resolveOperationDescriptor } from "../cache/descriptor";
import { assert } from "../jsutils/assert";

/**
 * Incremental delivery (`@defer`) as regular writes.
 *
 * - The initial result is a regular write. While it is indexed, anchors of objects with deferred fragments
 *   are captured (in the server view of data, see captureAnchors).
 * - Each deferred result is a regular write of a "part": a non-cacheable result rooted at the anchor node,
 *   with the selection of the object in the operation (see createPartDescriptor). It goes through the whole
 *   write pipeline as is: indexing, merge policies, diffing, updating affected trees, invalidation, broadcast.
 * - The owner operation is just another affected tree. The only difference: its node differences are computed
 *   against its own chunks (see applyOwnerDifference in write.ts), so deferred fields are "filled" in place.
 *
 * There is no splicing into a copy of the stored result, no placeholders resolved in the stored result
 * and no bookkeeping of server data: the stored tree is kept up-to-date by the regular update step.
 */

type ExecutionWrite<T extends ExecutionResult> = ExecutionWriteOptions & {
  execution: T;
};

export function isSubsequentResult(
  execution: ExecutionResult,
): execution is SubsequentIncrementalExecutionResult & ExecutionResult {
  return !("data" in execution) && "hasNext" in execution;
}

export function writeInitialResult(
  env: CacheEnv,
  store: Store,
  transaction: Transaction,
  options: ExecutionWrite<
    CompleteExecutionResult | InitialIncrementalExecutionResult
  >,
): WriteResult {
  const { execution, ...rest } = options;
  const hasNext =
    "hasNext" in execution && (execution as { hasNext?: boolean }).hasNext;
  let started: IncrementalExecution | undefined;

  const result = write(
    env,
    store,
    transaction,
    { ...rest, result: execution.data } as Cache.WriteOptions,
    hasNext
      ? {
          onIndexed(tree) {
            if (!tree.operation.hasDeferSites) {
              return;
            }
            started = { key: execution.key, anchors: new Map() };
            captureAnchors(started, tree, EMPTY_PATH);
          },
        }
      : undefined,
  );
  // A new execution (or a complete result) supersedes a pending execution of the same operation
  setExecution(store, result.incoming.operation, started);
  return result;
}

export function writeSubsequentResult(
  env: CacheEnv,
  store: Store,
  transaction: Transaction,
  options: ExecutionWrite<SubsequentIncrementalExecutionResult>,
): WriteResult[] {
  const { execution, ...rest } = options;
  const owner = resolveOperationDescriptor(
    env,
    store,
    rest.query,
    rest.variables,
  );
  const incremental = getExecution(store, owner);
  if (!incremental || incremental.key !== execution.key) {
    // No pending execution, or a late result of a superseded one
    return [];
  }
  const results: WriteResult[] = [];

  // Parents first: a nested deferred fragment may be delivered in the same payload as its parent
  //   (its anchor is captured while the parent part is indexed)
  for (const item of sortByPathLength(execution.incremental)) {
    if (isStreamResult(item)) {
      // TODO: @stream. Items are a part anchored at the list (node + field), written as an appended list difference
      continue;
    }
    // TODO: errors of deferred fragments (e.g. nullified data)
    const { data, path } = item;
    if (!data || !path) {
      continue;
    }
    const anchor = incremental.anchors.get(toPathKey(path));
    if (!anchor) {
      continue;
    }
    if (anchor.kind === "Embedded") {
      // TODO: embedded anchors (see EmbeddedAnchor)
      env.logger?.debug(
        `${owner.debugName}: deferred data on an object without key ` +
          `(path ${toPathKey(path)}) is not written yet`,
      );
      continue;
    }
    results.push(
      writePart(env, store, transaction, rest, owner, incremental, anchor, {
        data: data as SourceObject,
        path,
      }),
    );
  }
  if (!execution.hasNext) {
    // TODO: pending fields not delivered by now become "missing" (with defer-aware reads)
    setExecution(store, owner, undefined);
  }
  return results;
}

function writePart(
  env: CacheEnv,
  store: Store,
  transaction: Transaction,
  options: Omit<ExecutionWriteOptions, "execution">,
  owner: OperationDescriptor,
  incremental: IncrementalExecution,
  anchor: NodeAnchor,
  { data, path }: { data: SourceObject; path: ResponsePath },
): WriteResult {
  anchor.part ??= createPartDescriptor(env, owner, anchor);
  return write(
    env,
    store,
    transaction,
    { ...options, dataId: undefined, result: data } as Cache.WriteOptions,
    {
      part: { descriptor: anchor.part, owner },
      // Nested deferred fragments: the part is indexed in the server view, at its response path
      onIndexed: (tree) => captureAnchors(incremental, tree, path),
    },
  );
}

/**
 * A part is described by a derived descriptor: the same document and variables as its owner
 * (so the same resolved selections), rooted at the anchor node with the selection of the object.
 *
 * Note: the descriptor of the 4th kind (`OperationFragment`): never stored and never registered in the store.
 */
function createPartDescriptor(
  env: CacheEnv,
  owner: OperationDescriptor,
  anchor: NodeAnchor,
): OperationDescriptor {
  return {
    ...owner,
    id: env.genId(),
    possibleSelections: anchor.selections,
    rootType: anchor.type || owner.rootType,
    rootNodeKey: anchor.nodeKey,
    // Resolved selections only depend on variables, so they are shared with the owner
    selections: owner.selections,
    keyVariables: null,
    cache: false,
    historySize: 0,
    covers: EMPTY_ARRAY as unknown as string[],
  };
}

/**
 * Captures anchors of objects with deferred fragments in a just indexed tree: the initial result,
 * or a part (then `basePath` is the response path of the part).
 *
 * The tree is in the server view (indexed before merge policies), so response paths match paths
 * of subsequent results exactly. Anchors are identities (node keys), not paths in the stored result.
 *
 * TODO: walk only objects with defer sites in their sub-selections (precompute in descriptors)
 */
export function captureAnchors(
  incremental: IncrementalExecution,
  tree: IndexedTree,
  basePath: ResponsePath,
): void {
  const rootRef = tree.dataMap.get(tree.result.data);
  const root = rootRef?.value;
  if (!root || typeof root !== "object" || root.kind !== ValueKind.Object) {
    return;
  }
  const path = [...basePath];
  const visitObject = (chunk: ObjectChunk, node: NodeKey, depth: number) => {
    if (chunk.key !== false) {
      node = chunk.key;
      depth = path.length;
    }
    if (chunk.selection.deferredFragments) {
      incremental.anchors.set(
        toPathKey(path),
        createAnchor(chunk, node, depth),
      );
    }
    for (const [dataKey, ref] of chunk.fieldChunks) {
      path.push(dataKey);
      visitValue(ref.value, node, depth);
      path.pop();
    }
  };
  const visitValue = (
    value: CompositeValueChunk,
    node: NodeKey,
    depth: number,
  ) => {
    if (value.kind === ValueKind.Object) {
      visitObject(value, node, depth);
    } else if (value.kind === ValueKind.CompositeList) {
      for (const item of value.itemChunks) {
        path.push(item.index);
        visitValue(item.value, node, depth);
        path.pop();
      }
    }
  };
  assert(root.key !== false);
  visitObject(root, root.key, path.length);

  function createAnchor(
    chunk: ObjectChunk,
    nodeKey: NodeKey,
    nodeDepth: number,
  ): DeferAnchor {
    return chunk.key !== false
      ? {
          kind: "Node",
          nodeKey: chunk.key,
          type: chunk.type,
          selections: chunk.possibleSelections,
        }
      : {
          kind: "Embedded",
          nodeKey,
          pathFromNode: path.slice(nodeDepth),
          type: chunk.type,
          selections: chunk.possibleSelections,
        };
  }
}

function getExecution(
  store: Store,
  operation: OperationDescriptor,
): IncrementalExecution | undefined {
  return store.incrementalExecutions
    .get(operation.document)
    ?.get(operation.variablesKey);
}

function setExecution(
  store: Store,
  operation: OperationDescriptor,
  incremental: IncrementalExecution | undefined,
) {
  let byVariables = store.incrementalExecutions.get(operation.document);
  if (!incremental) {
    byVariables?.delete(operation.variablesKey);
    return;
  }
  if (!byVariables) {
    byVariables = new Map();
    store.incrementalExecutions.set(operation.document, byVariables);
  }
  byVariables.set(operation.variablesKey, incremental);
}

function isStreamResult(
  item: IncrementalDeferResult | IncrementalStreamResult,
): item is IncrementalStreamResult {
  return "items" in item;
}

function sortByPathLength<T extends { path?: ResponsePath }>(
  items: ReadonlyArray<T> | undefined,
): T[] {
  return items
    ? [...items].sort((a, b) => (a.path?.length ?? 0) - (b.path?.length ?? 0))
    : [];
}

const toPathKey = (path: ResponsePath): ResponsePathKey => path.join(".");

const EMPTY_PATH: ResponsePath = Object.freeze([]);
const EMPTY_ARRAY = Object.freeze([]);
