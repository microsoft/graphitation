import type { Reference, StoreObject } from "@apollo/client";
import type {
  ArgumentValues,
  Directives,
  Key,
  NormalizedFieldEntry,
  OperationDescriptor,
  PossibleSelection,
} from "../descriptor/types";
import type { CacheEnv } from "./types";
import type { KeySpecifier, SourceObject } from "../values/types";
import { assert } from "../jsutils/assert";
import { sortKeys } from "../jsutils/normalize";
import { ROOT_TYPES } from "./descriptor";
import * as Descriptor from "../descriptor/resolvedSelection";

export function identify(
  env: CacheEnv,
  object: Reference | StoreObject,
): string | undefined {
  try {
    const value = object.__ref ?? objectKey(env, object as SourceObject);
    return typeof value !== "string" ? undefined : value;
  } catch (e) {
    env.logger?.warn(e);
    return undefined;
  }
}

export function objectKey(
  { keyMap, dataIdFromObject, typePolicies, honorKeyFieldsFalse }: CacheEnv,
  object: SourceObject,
  selection?: PossibleSelection,
  operation?: OperationDescriptor,
): string | false | undefined {
  // ApolloCompat: this is necessary for compatibility with extract/restore methods
  //   (where object key is not inferable otherwise)
  const key = keyMap?.get(object);
  if (key !== undefined && key !== "ROOT_QUERY") {
    return key;
  }
  const typeName = object.__typename;
  if (!typeName || ROOT_TYPES.includes(typeName)) {
    // ApolloCompat
    // TODO: pass proper Apollo-compatible context in the 2nd argument.
    //  For now passing empty objects to satisfy TMP unit tests
    // FIXME: should we return root node keys for default types?
    const key = dataIdFromObject?.(object, {});
    return typeof key === "number" ? String(key) : key;
  }
  const typePolicy = typePolicies[typeName];

  if (honorKeyFieldsFalse && typePolicy?.keyFields === false) {
    return false;
  }

  if (typePolicy?.keyFields) {
    // TODO: Move typePolicy validation to creation time (for perf)
    const keyFields =
      typeof typePolicy?.keyFields === "function"
        ? typePolicy.keyFields(object, {
            readField,
            typename: typeName,
            fragmentMap: Object.fromEntries(
              operation?.fragmentMap.entries() ?? [],
            ),
          } as any)
        : typePolicy?.keyFields;

    if (keyFields === false) {
      return false;
    }

    // ApolloCompat: a keyFields function may return the id itself
    if (typeof keyFields === "string") {
      return keyFields || undefined;
    }

    if (!Array.isArray(keyFields)) {
      throw new Error(`Only simple keyFields are supported`);
    }
    const idParts: Record<string, unknown> = {};
    for (const field of keyFields) {
      if (typeof field !== "string") {
        throw new Error(`Only simple keyFields are supported`);
      }
      const dataKey = resolveDataKey(field, selection);
      const fieldValue = object[dataKey];
      if (typeof fieldValue === "undefined") {
        throw new Error(
          `Missing field '${field}' while extracting keyFields from ${inspect(
            object,
          )}`,
        );
      }
      idParts[field] = fieldValue;
    }
    return `${typeName}:${inspect(idParts)}`;
  }
  if (dataIdFromObject) {
    // ApolloCompat
    // TODO: pass proper Apollo-compatible context in the 2nd argument.
    //  For now passing empty objects to satisfy TMP unit tests
    const id = dataIdFromObject(object, {});
    if (id != null) {
      return String(id);
    }
  }

  // FIXME: fieldMap is required for proper identification!
  // let idField = "id";
  // if (selections) {
  //   const fields = getFieldMapByType(selections, typeName);
  //   const idFieldInfo = fields.get("id" as any);
  //   if (idFieldInfo) {
  //     const [idAlias] = idFieldInfo.aliases.keys();
  //     idField = idAlias;
  //   }
  // }
  //
  const id = object["id"];
  if (typeName && id !== undefined) {
    return `${typeName}:${id}`;
  }
  if (typeName && object["_id"] !== undefined) {
    return `${typeName}:${object["_id"]}`;
  }
  return undefined;
}

export function keyArgs(
  env: CacheEnv,
  typeName: string,
  fieldName: string,
  args?: ArgumentValues,
  directives?: Directives,
  source?: OperationDescriptor,
): Key | KeySpecifier | undefined {
  const fieldPolicy = env.typePolicies[typeName]?.fields?.[fieldName];
  if (!fieldPolicy) {
    return directives?.size
      ? keyFromConnectionDirective(directives, args)
      : undefined;
  }
  if (typeof fieldPolicy === "function") {
    // TODO: this is read function
    return undefined;
  }
  // TODO: proper "merge: false"
  // if (fieldPolicy.merge === false) {
  //   return false;
  // }
  let keyArgs;
  if (typeof fieldPolicy.keyArgs === "function") {
    keyArgs = fieldPolicy.keyArgs(
      args ? Object.fromEntries(args.entries()) : {},
      {
        typename: typeName,
        fieldName,
        field: null,
        variables: source?.variablesWithDefaults,
      },
    );
  } else {
    keyArgs = fieldPolicy.keyArgs;
  }
  if (
    keyArgs === undefined &&
    typeof fieldPolicy.merge === "function" &&
    typeof fieldPolicy.read === "function"
  ) {
    // ApolloCompat: merge and read are responsible for taking care of args
    keyArgs = false;
  }
  return keyArgs === false
    ? EMPTY_ARRAY
    : (keyArgs as Key | KeySpecifier | undefined);
}

export function keyFromConnectionDirective(
  directives: Directives,
  args?: ArgumentValues,
): Key | undefined {
  const connectionDirective = directives.get("connection");
  if (!connectionDirective) {
    return undefined;
  }
  const key = connectionDirective.args.get("key");

  // apollo-relay compat:
  //   Apollo expects: @connection(key="Foo", filter: ["orderBy"])
  //   Relay expects:  @connection(key="Foo", filters: ["orderBy"])
  // We support both "filter" and "filters" for compatibility with both styles of directive usage.
  const filterKeys =
    connectionDirective.args.get("filter") ??
    connectionDirective.args.get("filters");

  if (Array.isArray(filterKeys) && filterKeys.length > 0) {
    const filteredArgs = filterKeys.reduce((acc, key) => {
      acc[key] = args?.get(key);
      return acc;
    }, {});
    return key + `(${inspect(sortKeys(filteredArgs))})`;
  }
  assert(typeof key === "string" || key === undefined);
  return key;
}

function readField(fieldName: string, from: SourceObject | Reference) {
  if (typeof fieldName === "object") {
    throw new Error("Not implemented in ForestRun");
  }
  if (from.__ref) {
    throw new Error("Not implemented in ForestRun");
  }
  return (from as Record<string, unknown>)[fieldName];
}

function resolveDataKey(
  canonicalFieldName: string,
  selection?: PossibleSelection,
) {
  if (!selection) {
    return canonicalFieldName;
  }
  const idFieldInfo = selection.fields.get(canonicalFieldName);
  if (idFieldInfo && idFieldInfo?.length > 0) {
    return idFieldInfo[0].dataKey;
  }
  return canonicalFieldName;
}

export function fieldToStringKey(fieldEntry: NormalizedFieldEntry): string {
  const keyArgs =
    typeof fieldEntry === "object" ? fieldEntry.keyArgs : undefined;

  if (typeof fieldEntry === "string" || keyArgs?.length === 0) {
    return Descriptor.getFieldName(fieldEntry);
  }
  const fieldName = Descriptor.getFieldName(fieldEntry);
  const fieldArgs = Descriptor.getFieldArgs(fieldEntry);

  // TODO: handle keyArgs === "string" case (basically key)
  const fieldKeyArgs =
    keyArgs && fieldArgs
      ? resolveKeyArgumentValues(fieldArgs, keyArgs)
      : fieldArgs;

  const filtered = [...(fieldKeyArgs?.entries() ?? [])].filter(
    ([name, _]) => name !== "__missing",
  );
  const args = sortEntriesRecursively(filtered).map(
    ([name, value]) => `"${name}":${JSON.stringify(value)}`,
  );
  if (typeof keyArgs === "string") {
    return `${fieldName}:${keyArgs}`; // keyArgs is actually the key
  }
  return keyArgs ? `${fieldName}:{${args}}` : `${fieldName}({${args}})`;
}

function resolveKeyArgumentValues(
  args: ArgumentValues,
  keyArgsSpecifier: Key | KeySpecifier,
): ArgumentValues {
  if (typeof keyArgsSpecifier === "string") {
    return args;
  }
  if (
    keyArgsSpecifier.length === args.size &&
    keyArgsSpecifier.every((argName) => args.has(argName))
  ) {
    return args;
  }
  const keyArgs: ArgumentValues = new Map();
  for (const argName of keyArgsSpecifier) {
    const argValue = args.get(argName);
    if (argValue !== undefined) {
      keyArgs.set(argName, argValue);
    }
  }
  return keyArgs;
}

function sortEntriesRecursively(entries: [string, unknown][]) {
  return sortKeys(entries).sort((a, b) => a[0].localeCompare(b[0]));
}

const inspect = JSON.stringify.bind(JSON);
const EMPTY_ARRAY = Object.freeze([]);
