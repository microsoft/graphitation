import {
  DiffEnv,
  DiffError,
  DiffErrorKind,
  MissingBaseFieldsError,
  MissingModelFieldsError,
  NodeDifferenceMap,
  ObjectDiffState,
} from "./types";
import { isComplete, isDirty } from "./difference";
import { createObjectAggregate } from "../values/create";
import { diffObject } from "./diffObject";
import { NodeKey, NodeMap, ObjectValue } from "../values/types";
import { assert, assertNever } from "../jsutils/assert";
import { OperationId } from "../descriptor/types";
import { IndexedForest, IndexedTree } from "../forest/types";

type MissingFieldsError = {
  kind: "MissingFields";
  model?: MissingModelFieldsError[];
  base?: MissingBaseFieldsError[];
};

type FirstDiffNodeException = {
  kind: "FirstDiffNodeException";
  nodeKey: string;
  base: ObjectValue;
  model: ObjectValue;
  error: Error;
};

export type GraphDiffError = MissingFieldsError | FirstDiffNodeException;

export type GraphDifference = {
  nodeDifference: NodeDifferenceMap;
  newNodes: NodeKey[];
  errors: GraphDiffError[];
};

type Context = {
  env: DiffEnv;
  forest?: IndexedForest;

  // Accumulated errors
  firstError?: FirstDiffNodeException;
  missingModelFields?: MissingModelFieldsError[];
  missingBaseFields?: MissingBaseFieldsError[];
};

const EMPTY_SET = new Set();
EMPTY_SET.add = () => {
  throw new Error("Immutable Empty Set");
};

// Re-using state object for multiple nodes
const nodeDiffState = {
  difference: undefined,
  errors: [],
};

export function diffTree(
  forest: IndexedForest,
  model: IndexedTree,
  env: DiffEnv,
): GraphDifference {
  const context: Context = { env, forest: forest };
  const currentTreeState = forest.trees.get(model.operation.id);
  return diffNodesImpl(context, forest, model.nodes, env, currentTreeState);
}

export function diffNodes(
  forest: IndexedForest,
  nodes: NodeMap,
  env: DiffEnv,
): GraphDifference {
  const context: Context = { env, forest: forest };
  return diffNodesImpl(context, forest, nodes, env, undefined);
}

/**
 * Differences of model nodes against chunks of a single base tree (not the whole forest).
 *
 * Used for the owner of a deferred part: unlike diffTree, it produces "Filler" differences for fields missing
 * in this tree even when other trees already have the same values. Diff errors are ignored: missing fields
 * of the base tree are expected (deferred), missing fields of the model are not written.
 *
 * TODO: chunks of a node are aggregated, so a field is not filled in one chunk of the node when another chunk
 *   of the same node in this tree has the same value. Diff against chunks with missing fields individually.
 */
export function diffTreeNodes(
  base: IndexedTree,
  model: IndexedTree,
  env: DiffEnv,
): NodeDifferenceMap {
  const context: Context = { env };
  const nodeDifference: NodeDifferenceMap = new Map();

  for (const [nodeKey, nodeChunks] of model.nodes) {
    if (!base.nodes.has(nodeKey)) {
      continue;
    }
    nodeDiffState.difference = undefined;
    nodeDiffState.errors.length = 0;

    const modelNode =
      nodeChunks.length === 1
        ? nodeChunks[0]
        : createObjectAggregate(nodeChunks);

    const difference = diffTreeNode(
      context,
      base,
      modelNode,
      nodeDifference,
      nodeDiffState,
    );
    if (difference && isDirty(difference)) {
      nodeDifference.set(nodeKey, difference);
    }
  }
  return nodeDifference;
}

function diffNodesImpl(
  context: Context,
  forest: IndexedForest,
  nodes: NodeMap,
  env: DiffEnv,
  currentTreeState?: IndexedTree,
): GraphDifference {
  const newNodes: NodeKey[] = [];
  const nodeDifference: NodeDifferenceMap = new Map();

  for (const nodeChunks of nodes.values()) {
    assert(nodeChunks.length);
    nodeDiffState.difference = undefined;
    nodeDiffState.errors.length = 0;

    const modelNode =
      nodeChunks.length === 1
        ? nodeChunks[0]
        : createObjectAggregate(nodeChunks);

    assert(modelNode.key);

    if (currentTreeState?.nodes.has(modelNode.key)) {
      const difference = diffTreeNode(
        context,
        currentTreeState,
        modelNode,
        nodeDifference,
        nodeDiffState,
      );
      // TODO: additionally diff nodes that exist in the incoming state, but are missing in the current state
      //    And keep a list of "removed" / "added" nodes
      if (!difference) {
        continue;
      }
    }
    const operationsWithNode = resolveOperationsWithNode(forest, modelNode);

    for (const operation of operationsWithNode) {
      const treeWithNode = forest.trees.get(operation);
      if (!treeWithNode?.nodes.has(modelNode.key)) {
        // False-positives in operationsWithNode are possible
        // (due to garbage-collection of unused trees/replacement of node in the tree, etc.)
        continue;
      }
      if (treeWithNode === currentTreeState) {
        // Already ran a diff for it above
        continue;
      }
      const difference = diffTreeNode(
        context,
        treeWithNode,
        modelNode,
        nodeDifference,
        nodeDiffState,
      );
      if (!difference) {
        break;
      }
    }
    if (!operationsWithNode.size) {
      assert(typeof modelNode.key === "string");
      newNodes.push(modelNode.key);
    }
    if (nodeDiffState.difference && isDirty(nodeDiffState.difference)) {
      assert(modelNode.key);
      nodeDifference.set(modelNode.key, nodeDiffState.difference);
    }
    if (nodeDiffState.errors?.length) {
      accumulateDiffErrors(context, modelNode, nodeDiffState.errors);
    }
  }
  return { nodeDifference, errors: getErrors(context), newNodes };
}

function resolveOperationsWithNode(
  forest: IndexedForest,
  node: ObjectValue,
): Set<OperationId> {
  if (!node.key) {
    return EMPTY_SET as Set<OperationId>;
  }
  // TODO: additionally filter trees for common nodes (like ROOT_QUERY or ROOT_SUBSCRIPTION)
  //   Using indexes on types
  return (
    forest.operationsByNodes.get(node.key) ?? (EMPTY_SET as Set<OperationId>)
  );
}

function diffTreeNode(
  context: Context,
  baseTree: IndexedTree,
  modelNode: ObjectValue,
  nodeDifferenceMap: NodeDifferenceMap,
  nodeDiffState: ObjectDiffState,
) {
  if (nodeDiffState.difference && isComplete(nodeDiffState.difference)) {
    return nodeDiffState.difference;
  }
  const baseChunks = baseTree.nodes.get(modelNode.key as string);
  assert(baseChunks?.length);

  const baseNode =
    baseChunks.length === 1 ? baseChunks[0] : createObjectAggregate(baseChunks);

  try {
    const { difference } = diffObject(
      baseNode,
      modelNode,
      context.env,
      nodeDiffState,
    );
    return difference && (isDirty(difference) || !isComplete(difference))
      ? difference
      : undefined;
  } catch (e) {
    assert(modelNode.key !== false);
    context.firstError ??= {
      kind: "FirstDiffNodeException",
      nodeKey: modelNode.key,
      base: baseNode,
      model: modelNode,
      error: e as Error,
    };
    return undefined;
  }
}

function accumulateDiffErrors(
  context: Context,
  modelNode: ObjectValue,
  errors: DiffError[],
) {
  for (const error of errors) {
    if (error.kind === DiffErrorKind.MissingModelFields) {
      context.missingModelFields ??= [];
      context.missingModelFields.push(error);
      continue;
    }
    if (error.kind === DiffErrorKind.MissingBaseFields) {
      context.missingBaseFields ??= [];
      context.missingBaseFields.push(error);
      continue;
    }
    assert(error.kind !== DiffErrorKind.MissingModelValue); // This can only happen with custom value diffing
    assertNever(error);
  }
}

function getErrors(context: Context): GraphDiffError[] {
  const errors: GraphDiffError[] = [];
  if (context.firstError) {
    errors.push(context.firstError);
  }
  if (context.missingBaseFields || context.missingModelFields) {
    errors.push({
      kind: "MissingFields",
      base: context.missingBaseFields,
      model: context.missingModelFields,
    });
  }
  return errors;
}
