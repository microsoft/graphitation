import { DocumentNode, isExecutableDefinitionNode, Kind } from "graphql";
import type { LoaderContext } from "webpack";
import {
  optimizeDocumentNode,
  removeDescriptions,
  removeEmptyNodes,
} from "@graphql-tools/optimize";
import { uniqueCode } from "@graphql-tools/webpack-loader-runtime";
import { encodeASTSchema } from "@graphitation/supermassive";
import { parseDocument } from "./parser";

function isSDL(doc: DocumentNode) {
  return !doc.definitions.some((def) => isExecutableDefinitionNode(def));
}

interface Options {
  noDescription?: boolean;
  noEmptyNodes?: boolean;
  noLoc?: boolean;
  replaceKinds?: boolean;
  esModule?: boolean;
  importHelpers?: boolean;
  supermassiveSDL?: boolean;
}

const IMPORT_PATH_PATTERN = /^(["'])([^"'`\\\r\n]+\.(?:graphql|gql))\1$/;

function parseImportPath(line: string): string {
  const token = line.slice("#import".length).trim();
  const match = IMPORT_PATH_PATTERN.exec(token);
  if (!match) {
    throw new Error(
      `Invalid #import directive: ${line}. Expected a quoted path to a .graphql or .gql file.`,
    );
  }
  return match[2];
}

function expandImports(source: string, options: Options) {
  const lines = source.trim().split(/[\r\n]+/);
  const outputHeader = options.importHelpers
    ? `
var useUnique = require('@graphql-tools/webpack-loader-runtime').useUnique;
var unique = useUnique();`
    : `${uniqueCode}`;

  let outputCode = ``;
  lines.some((line) => {
    if (line[0] === "#" && line.slice(1).split(" ")[0] === "import") {
      const importFile = parseImportPath(line);
      const parseDocument = `require(${JSON.stringify(importFile)})`;
      const appendDef = `doc.definitions = doc.definitions.concat(unique(${parseDocument}.definitions));`;
      outputCode += appendDef + "\n";
    }
    return line.length !== 0 && line[0] !== "#";
  });

  return outputCode.trim().length > 0 ? outputHeader + "\n" + outputCode : ``;
}

export default function graphqlLoader(
  this: LoaderContext<Options>,
  source: string,
) {
  this.cacheable();
  // TODO: This should probably use this.getOptions()
  const options = (this.query as Options) || {};
  let doc = parseDocument(source);

  const optimizers = [];

  if (options.noDescription) {
    optimizers.push(removeDescriptions);
  }
  if (options.noEmptyNodes) {
    optimizers.push(removeEmptyNodes);
  }

  if (optimizers.length > 0 && isSDL(doc)) {
    doc = optimizeDocumentNode(doc, optimizers);
  }

  let stringifiedDoc = ``;
  if (options.supermassiveSDL && isSDL(doc)) {
    stringifiedDoc = JSON.stringify(encodeASTSchema(doc));
  } else {
    stringifiedDoc = JSON.stringify(doc);
    if (options.replaceKinds) {
      for (const identifier in Kind) {
        const value = Kind[identifier as keyof typeof Kind];
        stringifiedDoc = stringifiedDoc.replace(
          new RegExp(`"kind":"${value}"`, "g"),
          `"kind": Kind.${identifier}`,
        );
      }
    }
  }

  const headerCode = [
    options.replaceKinds ? "var Kind = require('graphql/language/kinds');" : "",
    `var doc = ${stringifiedDoc};`,
  ].join("\n");

  let outputCode = "";

  // Allow multiple query/mutation definitions in a file. This parses out dependencies
  // at compile time, and then uses those at load time to create minimal query documents
  // We cannot do the latter at compile time due to how the #import code works.
  const operationCount = doc.definitions.reduce<number>((accum, op) => {
    if (op.kind === Kind.OPERATION_DEFINITION) {
      return accum + 1;
    }

    return accum;
  }, 0);

  function exportDefaultStatement(identifier: string) {
    if (options.esModule) {
      return `export default ${identifier}`;
    }

    return `module.exports = ${identifier}`;
  }

  if (operationCount > 1) {
    throw new Error(
      "GraphQL Webpack Loader allows only for one GraphQL Operation per file",
    );
  }

  outputCode += `${exportDefaultStatement("doc")}`;

  const importOutputCode = expandImports(source, options);
  const allCode = [headerCode, importOutputCode, outputCode, ""].join("\n");

  return allCode;
}
