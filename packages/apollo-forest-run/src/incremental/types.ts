import type {
  DeferLabel,
  FormattedError,
  NodeKey,
  OperationDescriptor,
  PossibleSelections,
  ResponsePath,
  TypeName,
} from "../descriptor/types";

/**
 * Results of incremental delivery (`@defer`) in the 2022-09-17 draft of the `@defer` / `@stream` RFC
 * (deferred fragments addressed by `path` and `label`), as in Apollo Client 4 `Defer20220917Handler`.
 *
 * TODO: support the current incremental delivery format (graphql-js 17: `pending`, `id`, `subPath`, `completed`).
 *   Anchors are then keyed by `pending.id` and captured when a fragment is announced (see captureAnchors).
 */

export type ResultData = Record<string, unknown>;
export type ResultExtensions = Record<string, unknown>;

export type CompleteExecutionResult = {
  data: ResultData;
  errors?: ReadonlyArray<FormattedError>;
  extensions?: ResultExtensions;
};

export type InitialIncrementalExecutionResult = CompleteExecutionResult & {
  hasNext: boolean;
};

export type SubsequentIncrementalExecutionResult = {
  incremental?: ReadonlyArray<IncrementalDeferResult | IncrementalStreamResult>;
  hasNext: boolean;
  extensions?: ResultExtensions;
};

export type IncrementalDeferResult = {
  data?: ResultData | null;
  errors?: ReadonlyArray<FormattedError>;
  extensions?: ResultExtensions;
  path?: ResponsePath;
  label?: DeferLabel;
};

export type IncrementalStreamResult = {
  items?: ReadonlyArray<unknown> | null;
  errors?: ReadonlyArray<FormattedError>;
  extensions?: ResultExtensions;
  path?: ResponsePath;
  label?: DeferLabel;
};

// Identifies an incremental execution (e.g. a request id), compared by equality.
//   Only needed to ignore late results of a superseded execution of the same operation (with the same variables)
export type ExecutionKey = string | number | object;

/**
 * Anything that can be written to the cache: a complete result, or results of incremental delivery.
 *
 * `key` identifies an incremental execution (defaults to the operation, i.e. a single execution at a time).
 */
export type ExecutionResult = (
  | CompleteExecutionResult
  | InitialIncrementalExecutionResult
  | SubsequentIncrementalExecutionResult
) & { key?: ExecutionKey };

// Internal state

// Serialized response path (response keys and list indexes joined with ".")
export type ResponsePathKey = string;

/**
 * Where data of a deferred fragment is written. Captured while indexing the result (or the part) which contains
 * the object with deferred fragments, i.e. in the server view of the data. Never resolved against the stored
 * result, so local changes of the stored result (e.g. list prepends) can't redirect deferred data.
 */
export type DeferAnchor = NodeAnchor | EmbeddedAnchor;

/**
 * The object with deferred fragments is a node: its part is written as a regular (non-cacheable) result
 * rooted at this node, with the selection of the object (see createPartDescriptor).
 */
export type NodeAnchor = {
  readonly kind: "Node";
  nodeKey: NodeKey;
  type: TypeName | false;
  // Selection of the object in the operation (the deferred fragment is a subset of it)
  selections: PossibleSelections;
  // Derived descriptor of parts written at this anchor (created lazily, shared by all deferred fragments of the object)
  part?: OperationDescriptor;
};

/**
 * TODO: the object with deferred fragments is embedded (has no key). Its part should be written at the closest node,
 *   with a node difference wrapped along `pathFromNode` (or a synthesized spine with sparse lists).
 *   Until then, data of such parts is not written: the deferred fields stay missing (the operation is incomplete).
 */
export type EmbeddedAnchor = {
  readonly kind: "Embedded";
  nodeKey: NodeKey;
  pathFromNode: ResponsePath;
  type: TypeName | false;
  selections: PossibleSelections;
};

export type IncrementalExecution = {
  // A new execution of the operation replaces the previous one (late results of the previous one are ignored)
  key: ExecutionKey | undefined;
  // Anchors of objects with deferred fragments, by their (server) response paths
  anchors: Map<ResponsePathKey, DeferAnchor>;
};
