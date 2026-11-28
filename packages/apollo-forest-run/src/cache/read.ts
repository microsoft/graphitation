import type {
  FieldName,
  NodeKey,
  OperationDescriptor,
  VariableValues,
} from "../descriptor/types";
import type { ObjectChunk, ObjectDraft, SourceObject } from "../values/types";
import type { IndexedTree } from "../forest/types";
import type {
  CacheEnv,
  DataForest,
  DataTree,
  OptimisticLayer,
  ResultTree,
  Store,
  Transaction,
  TransformedResult,
  DirtyNodeMap,
} from "./types";
import {
  createDraft,
  hydrateDraft,
  getDataPathForDebugging,
  isObjectValue,
  isRootRef,
  TraverseEnv,
  createParentLocator,
  isNodeValue,
  isCompositeListValue,
  isParentObjectRef,
} from "../values";
import { applyReadPolicies } from "./policies";
import { indexTree } from "../forest/indexTree";
import {
  createChunkMatcher,
  createChunkProvider,
  getCoveringOperationIds,
} from "./draftHelpers";
import {
  getDiffDescriptor,
  getFragmentNode,
  getOriginalDocument,
  isFragmentDocument,
  transformDocument,
  variablesAreEqual,
} from "./descriptor";
import { Cache, MissingFieldError } from "@apollo/client";
import {
  getActiveForest,
  getEffectiveReadLayers,
  touchOperation,
} from "./store";
import { assert } from "../jsutils/assert";
import { addTree, trackTreeNodes } from "../forest/addTree";
import { DirectiveNode, FragmentDefinitionNode } from "graphql";
import { OPERATION_HISTORY_SYMBOL } from "../descriptor/operation";
import { appendHistoryToData } from "../values/history";

export function read<TData>(
  env: CacheEnv,
  store: Store,
  activeTransaction: Transaction | undefined,
  options: Cache.DiffOptions,
): Cache.DiffResult<TData> & { dangling?: Set<string> } {
  if (env.optimizeFragmentReads && isFragmentDocument(options.query)) {
    const chunk = readFragment(env, store, activeTransaction, options);
    if (chunk) {
      return {
        result: chunk.data as TData,
        complete: !chunk.missingFields?.size,
      };
    }
  }

  const { outputTree } = readOperation(
    env,
    store,
    activeTransaction,
    getDiffDescriptor(env, store, options),
    options,
  );

  // FIXME: this may break with optimistic layers - partialReadResults should be per layer?
  if (outputTree.incompleteChunks.size) {
    store.partialReadResults.add(outputTree.operation);
    let missing: MissingFieldError[] | undefined;
    return {
      result: outputTree.result.data as TData,
      complete: false as const,
      get missing() {
        return (missing ??= [reportFirstMissingField(outputTree)]);
      },
      dangling: outputTree.danglingReferences,
    };
  }
  store.partialReadResults.delete(outputTree.operation);

  return {
    result: outputTree.result.data as TData,
    complete: true,
  };
}

function readOperation(
  env: CacheEnv,
  store: Store,
  activeTransaction: Transaction | undefined,
  operationDescriptor: OperationDescriptor,
  options: Cache.DiffOptions,
): TransformedResult {
  const { optimisticLayers, optimisticReadResults } = store;

  const optimistic = activeTransaction?.forceOptimistic ?? options.optimistic;
  const readsAllLayers = optimistic && optimisticLayers.length > 0;

  // Normally, this is a data forest, but when executed within transaction - could be one of the optimistic layers.
  // Reads of all layers share results, also within transactions: they must be computed the same way (not in the layer)
  const forest = readsAllLayers
    ? store.dataForest
    : getActiveForest(store, activeTransaction);
  touchOperation(env, store, operationDescriptor);

  const resultsMap = readsAllLayers
    ? optimisticReadResults
    : forest.readResults;

  let readState = resultsMap.get(operationDescriptor);

  if (!readState || readState.dirtyNodes.size) {
    readState = growOutputTree(
      env,
      store,
      forest,
      operationDescriptor,
      optimistic,
      readState,
    );
    normalizeRootLevelTypeName(readState.outputTree);

    if (
      readState.outputTree.history.items.length &&
      Object.getOwnPropertyDescriptor(
        readState.outputTree.result.data,
        OPERATION_HISTORY_SYMBOL,
      ) === undefined
    ) {
      const outputTree = readState.outputTree;

      appendHistoryToData(outputTree);
    }

    resultsMap.set(operationDescriptor, readState);
  }
  const { outputTree } = readState;

  // Safeguard: make sure previous state doesn't leak outside write operation
  assert(!outputTree?.prev);

  return readState;
}

function readFragment(
  env: CacheEnv,
  store: Store,
  activeTransaction: Transaction | undefined,
  options: Cache.DiffOptions,
) {
  const id = options.id ?? options.rootId ?? "ROOT_QUERY";
  const document = env.addTypename
    ? transformDocument(options.query)
    : options.query;

  const fragment = getFragmentNode(document);
  const chunkMatcher = (chunk: ObjectChunk) => {
    if (chunk.missingFields?.size || chunk.partialFields?.size) {
      return false;
    }
    const aliases =
      chunk.selection.spreads?.get(fragment.name.value) ?? EMPTY_ARRAY;
    return aliases.some(
      (spread) =>
        !chunk.selection.skippedSpreads?.has(spread) &&
        // Note: currently only spreads with @nonreactive directive are supported
        spread.__refs.some((ref) =>
          ref.node.directives?.some(
            (d) =>
              d.name.value === "nonreactive" &&
              isConditionallyEnabled(d, chunk.operation.variablesWithDefaults),
          ),
        ),
    );
  };

  // Normally, this is a data forest, but when executed within transaction - could be one of the optimistic layers
  const forest = getActiveForest(store, activeTransaction);

  const ops = forest.operationsByNodes.get(id);
  for (const opId of ops ?? EMPTY_ARRAY) {
    const tree = forest.trees.get(opId);
    if (!tree || !hasMatchingFragment(tree, fragment, options.variables)) {
      continue;
    }
    const { outputTree } = readOperation(
      env,
      store,
      activeTransaction,
      tree.operation,
      options,
    );
    const nodeChunks = outputTree.nodes.get(id);
    if (!nodeChunks?.length) {
      continue;
    }
    const matchingChunk = nodeChunks?.find(chunkMatcher);
    if (matchingChunk) {
      return matchingChunk;
    }
  }
  return undefined;
}

function hasMatchingFragment(
  tree: IndexedTree,
  fragment: FragmentDefinitionNode,
  variables?: VariableValues,
): boolean {
  const treeFragment = tree.operation.fragmentMap.get(fragment.name.value);
  if (treeFragment !== fragment) {
    return false;
  }
  if (
    variables &&
    !variablesAreEqual(
      tree.operation.variablesWithDefaults,
      variables,
      Object.keys(variables),
    )
  ) {
    return false;
  }
  return true;
}

function normalizeRootLevelTypeName(tree: IndexedTree) {
  // Root-level __typename field may become out of sync due to difference in manual writes/optimistic results and network results
  //   so forcing consistent state matching operation selection set:
  const rootNode = tree.nodes.get(tree.rootNodeKey)?.[0];
  if (!rootNode || Object.isFrozen(rootNode.data)) {
    return;
  }
  if (rootNode.selection.fields.has("__typename")) {
    rootNode.data.__typename ??= rootNode.type || tree.operation.rootType;
  } else if (rootNode.data.__typename) {
    delete rootNode.data.__typename;
  }
}

function growOutputTree(
  env: CacheEnv,
  store: Store,
  forest: DataForest | OptimisticLayer,
  operation: OperationDescriptor,
  optimistic: boolean,
  previous?: TransformedResult,
): TransformedResult {
  let dataTree: IndexedTree | undefined = forest.trees.get(operation.id);
  for (const layer of getEffectiveReadLayers(store, forest, false)) {
    dataTree = layer.trees.get(operation.id);
    if (dataTree) {
      break;
    }
  }
  if (!dataTree) {
    dataTree = growDataTree(env, forest, operation);
    addTree(env, forest, dataTree);
  }
  const tree = applyTransformations(
    env,
    dataTree,
    getEffectiveReadLayers(store, forest, optimistic),
    previous,
  );
  indexReadPolicies(env, tree);

  if (tree === dataTree) {
    return { outputTree: tree, dirtyNodes: new Map() };
  }

  // ApolloCompat: this is to throw properly when field policy returns a ref which doesn't exist in cache
  for (const ref of tree.danglingReferences ?? EMPTY_ARRAY) {
    let ops = forest.operationsWithDanglingRefs.get(ref);
    if (!ops) {
      ops = new Set<OperationDescriptor>();
      forest.operationsWithDanglingRefs.set(ref, ops);
    }
    ops.add(tree.operation);
  }

  tree.prev = null;
  trackTreeNodes(forest, tree);
  return { outputTree: tree, dirtyNodes: new Map() };
}

function growDataTree(
  env: CacheEnv,
  forest: DataForest | OptimisticLayer,
  operationDescriptor: OperationDescriptor,
): DataTree {
  const { possibleSelections, rootNodeKey, rootType } = operationDescriptor;

  const rootDraft: ObjectDraft = createDraft(
    operationDescriptor,
    possibleSelections,
    rootNodeKey,
    rootType,
  );
  hydrateDraft(
    env,
    rootDraft,
    createChunkProvider([forest]),
    createChunkMatcher([forest]),
  );

  // ApolloCompat: mostly added for tests
  if (
    !rootDraft.data &&
    rootNodeKey === "ROOT_QUERY" &&
    rootDraft.selection.fields?.size === 1 &&
    rootDraft.selection.fields.has("__typename")
  ) {
    rootDraft.data = {
      __typename: env.rootTypes?.query ?? "Query",
    } as SourceObject;
  }
  const source = { data: rootDraft?.data ?? ({} as SourceObject) };
  const tree: DataTree = indexTree(
    env,
    operationDescriptor,
    source,
    rootDraft.missingFields,
  );
  tree.grown = true;
  return tree;
}

/**
 * Executes selections of the input tree using node chunks from provided layers.
 * Output tree contains a blend of data from different layers. Data from earlier layers has priority.
 */
function applyTransformations(
  env: CacheEnv,
  inputTree: ResultTree,
  dataLayers: (OptimisticLayer | DataForest)[],
  previous?: TransformedResult,
): IndexedTree {
  // This effectively disables recycling when optimistic layers are present, which is suboptimal.
  const hasOptimisticLayers = dataLayers.length > 1;
  const operation = inputTree.operation;

  // TODO: inputTree.incompleteChunks must be updated on write, then we can remove size check
  if (!inputTree.incompleteChunks.size && !hasOptimisticLayers) {
    // Fast-path: skip optimistic transforms
    return applyReadPolicies(env, dataLayers, env.readPolicies, inputTree);
  }

  // For dirty nodes we should not recycle existing chunks
  const dirtyNodes = resolveAffectedOptimisticNodes(
    inputTree,
    dataLayers,
    previous?.dirtyNodes,
  );

  if (!inputTree.incompleteChunks.size && !dirtyNodes.size) {
    // Fast-path: skip optimistic transforms
    return applyReadPolicies(env, dataLayers, env.readPolicies, inputTree);
  }

  // Slow-path: apply optimistic layers first
  const optimisticDraft = hydrateDraft(
    env,
    createDraft(
      operation,
      operation.possibleSelections,
      operation.rootNodeKey,
      operation.rootType,
    ),
    createChunkProvider(dataLayers),
    createChunkMatcher(dataLayers, false, dirtyNodes),
  );
  const optimisticTree = indexTree(
    env,
    operation,
    { data: optimisticDraft.data as SourceObject },
    optimisticDraft.missingFields,
    inputTree,
  );
  return applyReadPolicies(env, dataLayers, env.readPolicies, optimisticTree);
}

function indexReadPolicies(env: CacheEnv, tree: ResultTree) {
  // TODO: this seems to be unnecessary anymore, verify and remove
  //   The only reason why we still use it is complex read policies that read fields from nodes that are not directly
  //   listed in the final tree. Thus, to properly invalidate those cases we must additionally track dependent
  //   nodes and their fields. Today, we invalidate the whole node on any change if it has read policy.
  const { readPolicies } = env;

  if (!readPolicies.size) {
    return;
  }
  const typeNames =
    readPolicies.size > tree.typeMap.size
      ? tree.typeMap.keys()
      : readPolicies.keys();

  for (const typeName of typeNames) {
    const chunks = tree.typeMap.get(typeName);
    const fieldMap = readPolicies.get(typeName);
    if (!chunks?.length || !fieldMap?.size) {
      continue;
    }
    for (const chunk of chunks) {
      if (chunk.hasNestedReadPolicies) {
        continue;
      }
      for (const field of fieldMap.keys()) {
        if (chunk.selection.fields.has(field)) {
          chunk.hasNestedReadPolicies = true;
          let ref = tree.dataMap.get(chunk.data);
          while (ref && !isRootRef(ref) && !ref.parent.hasNestedReadPolicies) {
            ref.parent.hasNestedReadPolicies = true;
            ref = tree.dataMap.get(ref.parent.data);
          }
        }
      }
    }
  }
}

function reportFirstMissingField(tree: IndexedTree): MissingFieldError {
  const pathEnv: TraverseEnv = {
    findParent: createParentLocator(tree.dataMap),
  };
  const [chunk] = tree.incompleteChunks;
  const path = getDataPathForDebugging(pathEnv, chunk);

  let message;
  if (isObjectValue(chunk)) {
    assert(chunk.missingFields?.size);
    const [missingField] = chunk.missingFields;

    message =
      `Can't find field '${missingField.name}' on ` +
      (chunk.key
        ? chunk.key + ` object`
        : `object ` + inspect(chunk.data, null, 2));
    path.push(missingField.name);
  } else {
    assert(chunk.missingItems?.size);
    const [missingIndex] = chunk.missingItems;
    message =
      `Can't find item at index ${missingIndex} on array ` +
      inspect(chunk.data, null, 2) +
      `\n` +
      `It could have been deleted using cache.modify, cache.evict or written incorrectly with manual cache.write`;
    path.push(missingIndex);
  }

  return new MissingFieldError(
    message,
    path,
    getOriginalDocument(tree.operation.document),
    tree.operation.variables,
  );
}

/**
 * Resolves nodes which must not be recycled: nodes with data in optimistic layers, and their parents.
 *
 * Chunks are recycled from trees of the operation (and of covering operations) in all layers (see findRecyclableChunk),
 *   and writes to higher layers do not update trees of lower layers. So affected nodes and their parents are resolved
 *   in all of those trees (e.g. a node written in a higher layer, nested in a tree which only exists in a lower layer).
 */
function resolveAffectedOptimisticNodes(
  inputTree: ResultTree,
  dataLayers: (OptimisticLayer | DataForest)[],
  previous?: DirtyNodeMap,
): DirtyNodeMap {
  if (dataLayers.length <= 1) {
    return previous ?? EMPTY_MAP;
  }
  const result: DirtyNodeMap = new Map();
  for (const [nodeKey, dirtyFields] of previous ?? EMPTY_MAP) {
    // Empty set means all fields are dirty: must not be narrowed down by parent fields added below
    result.set(nodeKey, dirtyFields.size ? new Set(dirtyFields) : EMPTY_SET);
  }
  const operation = inputTree.operation;
  const operationIds = [
    operation.id,
    ...(getCoveringOperationIds(dataLayers, operation) ?? EMPTY_ARRAY),
  ];
  // Add parent nodes to make sure they are not recycled
  //   (when parents are recycled, nested affected nodes won't be updated properly)
  // Note: last layer is the data layer (of the input tree)
  const inputNodes = markOptimisticNodes(
    inputTree,
    dataLayers.slice(0, -1),
    result,
  );
  for (const nodeKey of previous?.keys() ?? EMPTY_ARRAY) {
    inputNodes.add(nodeKey);
  }
  appendParentNodes(inputTree, result, inputNodes);

  // Trees of a layer are up-to-date with the layer: only nodes of higher layers are stale there
  for (let i = 1; i < dataLayers.length; i++) {
    for (const id of operationIds) {
      const tree = dataLayers[i].trees.get(id);
      if (tree && tree !== inputTree) {
        const staleNodes = markOptimisticNodes(
          tree,
          dataLayers.slice(0, i),
          result,
        );
        appendParentNodes(tree, result, staleNodes);
      }
    }
  }
  return result;
}

function markOptimisticNodes(
  tree: ResultTree,
  higherLayers: (OptimisticLayer | DataForest)[],
  dirtyNodes: DirtyNodeMap,
): Set<NodeKey> {
  const marked = new Set<NodeKey>();
  for (const layer of higherLayers) {
    const nodeKeys =
      tree.nodes.size < layer.operationsByNodes.size
        ? tree.nodes.keys()
        : layer.operationsByNodes.keys();

    for (const nodeKey of nodeKeys) {
      if (layer.operationsByNodes.has(nodeKey) && tree.nodes.has(nodeKey)) {
        dirtyNodes.set(nodeKey, EMPTY_SET);
        marked.add(nodeKey);
      }
    }
  }
  return marked;
}

/**
 * Marks fields of parent nodes of the given nodes (in the tree) as dirty, up to the root.
 *   Parent nodes are appended to the given set, which is iterated, so each node of the tree is visited once.
 */
function appendParentNodes(
  tree: ResultTree,
  dirtyNodes: DirtyNodeMap,
  nodeKeys: Set<NodeKey>,
) {
  const findParent = createParentLocator(tree.dataMap);
  for (const nodeKey of nodeKeys) {
    const chunks = tree.nodes.get(nodeKey);
    for (const chunk of chunks ?? EMPTY_ARRAY) {
      let parentInfo = findParent(chunk);
      while (!isRootRef(parentInfo)) {
        if (isParentObjectRef(parentInfo) && isNodeValue(parentInfo.parent)) {
          const parentKey = parentInfo.parent.key;
          let dirtyFields = dirtyNodes.get(parentKey);
          if (!dirtyFields) {
            dirtyFields = new Set();
            dirtyNodes.set(parentKey, dirtyFields);
          }
          dirtyFields.add(parentInfo.field.name);
          // Parents of the parent node (at all of its paths) are resolved when it is visited
          nodeKeys.add(parentKey);
          break;
        }
        if (
          !isCompositeListValue(parentInfo.parent) &&
          !isObjectValue(parentInfo.parent)
        ) {
          break;
        }
        parentInfo = findParent(parentInfo.parent);
      }
    }
  }
}

const isConditionallyEnabled = (
  directive: DirectiveNode,
  variables: VariableValues,
): boolean => {
  const ifArgument = directive.arguments?.[0];
  if (!ifArgument) {
    return true;
  }
  assert(ifArgument.name.value === "if");
  if (ifArgument.value.kind === "BooleanValue") {
    return ifArgument.value.value;
  }
  if (ifArgument.value.kind === "Variable") {
    return Boolean(variables[ifArgument.value.name.value]);
  }
  return false;
};

const inspect = JSON.stringify.bind(JSON);
const EMPTY_ARRAY = Object.freeze([]);
const EMPTY_SET = new Set<FieldName>();
const EMPTY_MAP = new Map();
EMPTY_SET.add = () => EMPTY_SET;
EMPTY_MAP.set = () => EMPTY_MAP;
