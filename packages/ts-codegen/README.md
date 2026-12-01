# @graphitation/ts-codegen

This package generates Typescript definitions based on GraphQL Schema Definition Language.

## Resolver types

Generated resolver field maps (`Query.Resolvers`, `User.Resolvers`, etc.) and
the optional default-exported `ResolversMap` are closed object type aliases.
They can be passed directly to Supermassive without `ResolverFields` wrappers.
Field names, argument and context types, return types, readonly properties, and
the `mandatoryResolverTypes` behavior are preserved, including through legacy
resolver aliases.

Unlike the previous interfaces, these type aliases do not support declaration
merging. Update the schema or compose resolver types with intersections instead.
This includes interface and union resolver maps; model interfaces are unchanged.

## Schema type map

With `legacyCompat: true` and `generateTypeMap: true`, the generated
`legacy-types.interface.ts` also exports a `TypeMap` type alias. TypeMap
generation is disabled by default. For the CLI, opt in with
`supermassive generate-interfaces <schema.graphql> --legacy --generate-type-map`.
The option has no effect without legacy mode or when generating only enums.

```typescript
import type { TypeMap } from "./__generated__/legacy-types.interface";

type Key = TypeMap["AESKey"]; // public GraphQL fields of AESKey
type Id = TypeMap["ID"]; // string
type Root = TypeMap["Query"]; // public GraphQL fields, when Query is in the input
type TypeName = keyof TypeMap; // exact GraphQL names; no string index signature
```

`TypeMap` includes the five built-in scalars, custom scalars via `Scalars`,
and the input document's objects, inputs, enums, interfaces, and unions.
Objects and interfaces expose their schema-defined fields, including inherited
interface fields, and unions reference their member payloads. Composite field
references use `TypeMap` recursively, preserving GraphQL nullability and lists
without substituting resolver models. Inputs and enums use their generated
`Models` types. Introspection names starting with `__` are
excluded. Operation types are included only when defined or extended in the
input; legacy mode generates their model shapes, including extension fields.
Existing `Types` and `Scalars` exports remain available.

The closed type alias can be used with
`MockResolvers<TypeMap>` from
`@graphitation/graphql-js-operation-payload-generator` without a runtime
dependency or loss of key autocomplete. Object `@model` mappings and
`legacyNoModelsForObjects` (`--legacy-models`) do not alter the public payload
shapes. Existing resolver/model generation is unchanged. Scalar mappings respect
`modelScope`; this option selects scalar `@model` mappings, not schema types.
An unmapped custom scalar retains the generator's `unknown` type. The map
describes this input document, not a different or composed full schema, and
does not add types from imported modules that are absent from the document.
References to such types retain their imported model shapes because their
GraphQL fields are unavailable.

## Parameters

- `document` (DocumentNode): The GraphQL document consisting the schema definitions to generate TypeScript code from.
- `options` (GenerateTSOptions): An object containing various options for the code generation.

### Options

Below is the list of all flags that can be passed to the code generator (see [codegen.ts](./src/codegen.ts)).

```typescript
export interface GenerateTSOptions {
  outputPath: string;
  documentPath: string;
  contextTypePath?: string | null;
  contextTypeName?: string;
  enumsImport?: string | null;
  legacyCompat?: boolean;
  generateTypeMap?: boolean;
  useStringUnionsInsteadOfEnums?: boolean;
  legacyNoModelsForObjects?: boolean;
  modelScope?: string | null;
  generateOnlyEnums?: boolean;
  enumNamesToMigrate?: string[];
  enumNamesToKeep?: string[];
  contextSubTypeNameTemplate?: string;
  contextSubTypePathTemplate?: string;
  defaultContextSubTypePath?: string;
  defaultContextSubTypeName?: string;
  /**
   * Enable the generation of the resolver map as the default export in the resolvers file.
   *
   * @see createResolversMap in packages/ts-codegen/src/resolvers.ts
   *
   * @example
   * type ResolversMap = {
   *    readonly User?: User.Resolvers;
   *    readonly Post?: Post.Resolvers;
   *    readonly Query?: Query.Resolvers;
   * };
   * export default ResolversMap;
   * */
  generateResolverMap?: boolean;
}
```
