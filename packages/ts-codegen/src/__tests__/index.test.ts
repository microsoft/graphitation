import { parse } from "graphql";
import path from "path";
import { blankGraphQLTag as graphql } from "../utilities";
import { generateTS } from "..";
import type { GenerateTSOptions } from "../codegen";
import { expectCompiles } from "./utils/expectCompiles";

describe(generateTS, () => {
  describe("Tests basic syntax GraphQL syntax", () => {
    test("all possible nullable and non-nullable combinations", () => {
      const { resolvers, models, enums } = runGenerateTest(graphql`
        extend schema @import(from: "@msteams/packages-test", defs: ["Avatar"])
        type Post @model(from: "./post-model.interface", tsType: "PostModel") {
          id: ID!
        }

        type Message {
          id: ID!
        }

        type User {
          id: ID!
          name: String
          messagesWithAnswersNonRequired: [[Message]]
          messagesWithAnswersRequired: [[Message]]!
          messagesWithAnswersAllRequired: [[Message!]!]!
          messagesNonRequired: [Message]
          messagesWithArrayRequired: [Message]!
          messagesRequired: [Message!]!
          messagesOnlyMessageRequired: [Message!]
          post: Post
          postRequired: Post!
          avatar: Avatar
          avatarRequired: Avatar!
        }

        extend type Query {
          requiredUsers: [User!]!
          optionalUsers: [User]
          optionalUser: User
          requiredUser: User!
          requiredPost: Post!
          optionalPost: Post
        }
      `);
      expect(enums).toMatchInlineSnapshot(`undefined`);
      expect(models).toMatchInlineSnapshot(`
        "import type { models as NSMsteamsPackagesTestModels } from "@msteams/packages-test";
        import type { PostModel as _Post } from "../post-model.interface";
        // Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
        export interface BaseModel {
            readonly __typename?: string;
        }
        export interface Post extends BaseModel, _Post {
            readonly __typename?: "Post";
        }
        export interface Message extends BaseModel {
            readonly __typename?: "Message";
            readonly id: string;
        }
        export interface User extends BaseModel {
            readonly __typename?: "User";
            readonly id: string;
            readonly name?: string | null;
            readonly messagesWithAnswersNonRequired?: ReadonlyArray<ReadonlyArray<Message | null> | null> | null;
            readonly messagesWithAnswersRequired: ReadonlyArray<ReadonlyArray<Message | null> | null>;
            readonly messagesWithAnswersAllRequired: ReadonlyArray<ReadonlyArray<Message>>;
            readonly messagesNonRequired?: ReadonlyArray<Message | null> | null;
            readonly messagesWithArrayRequired: ReadonlyArray<Message | null>;
            readonly messagesRequired: ReadonlyArray<Message>;
            readonly messagesOnlyMessageRequired?: ReadonlyArray<Message> | null;
            readonly post?: Post | null;
            readonly postRequired: Post;
            readonly avatar?: NSMsteamsPackagesTestModels.Avatar | null;
            readonly avatarRequired: NSMsteamsPackagesTestModels.Avatar;
        }
        "
      `);
      expect(resolvers).toMatchInlineSnapshot(`
        "import type { models as NSMsteamsPackagesTestModels } from "@msteams/packages-test";
        import type { PromiseOrValue, IterableOrAsyncIterable } from "@graphitation/supermassive";
        import type { ResolveInfo } from "@graphitation/supermassive";
        import * as Models from "./models.interface";
        export declare namespace Post {
            export type Resolvers = {
                readonly id?: id;
            };
            export type id = (model: Models.Post, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
        }
        export declare namespace Message {
            export type Resolvers = {
                readonly id?: id;
            };
            export type id = (model: Models.Message, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
        }
        export declare namespace User {
            export type Resolvers = {
                readonly id?: id;
                readonly name?: name;
                readonly messagesWithAnswersNonRequired?: messagesWithAnswersNonRequired;
                readonly messagesWithAnswersRequired?: messagesWithAnswersRequired;
                readonly messagesWithAnswersAllRequired?: messagesWithAnswersAllRequired;
                readonly messagesNonRequired?: messagesNonRequired;
                readonly messagesWithArrayRequired?: messagesWithArrayRequired;
                readonly messagesRequired?: messagesRequired;
                readonly messagesOnlyMessageRequired?: messagesOnlyMessageRequired;
                readonly post?: post;
                readonly postRequired?: postRequired;
                readonly avatar?: avatar;
                readonly avatarRequired?: avatarRequired;
            };
            export type id = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
            export type name = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string | null | undefined>;
            export type messagesWithAnswersNonRequired = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<IterableOrAsyncIterable<IterableOrAsyncIterable<Models.Message | null | undefined> | null | undefined> | null | undefined>;
            export type messagesWithAnswersRequired = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<IterableOrAsyncIterable<IterableOrAsyncIterable<Models.Message | null | undefined> | null | undefined>>;
            export type messagesWithAnswersAllRequired = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<IterableOrAsyncIterable<IterableOrAsyncIterable<Models.Message>>>;
            export type messagesNonRequired = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<IterableOrAsyncIterable<Models.Message | null | undefined> | null | undefined>;
            export type messagesWithArrayRequired = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<IterableOrAsyncIterable<Models.Message | null | undefined>>;
            export type messagesRequired = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<IterableOrAsyncIterable<Models.Message>>;
            export type messagesOnlyMessageRequired = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<IterableOrAsyncIterable<Models.Message> | null | undefined>;
            export type post = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.Post | null | undefined>;
            export type postRequired = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.Post>;
            export type avatar = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<NSMsteamsPackagesTestModels.Avatar | null | undefined>;
            export type avatarRequired = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<NSMsteamsPackagesTestModels.Avatar>;
        }
        export declare namespace Query {
            export type Resolvers = {
                readonly requiredUsers?: requiredUsers;
                readonly optionalUsers?: optionalUsers;
                readonly optionalUser?: optionalUser;
                readonly requiredUser?: requiredUser;
                readonly requiredPost?: requiredPost;
                readonly optionalPost?: optionalPost;
            };
            export type requiredUsers = (model: unknown, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<IterableOrAsyncIterable<Models.User>>;
            export type optionalUsers = (model: unknown, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<IterableOrAsyncIterable<Models.User | null | undefined> | null | undefined>;
            export type optionalUser = (model: unknown, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.User | null | undefined>;
            export type requiredUser = (model: unknown, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.User>;
            export type requiredPost = (model: unknown, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.Post>;
            export type optionalPost = (model: unknown, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.Post | null | undefined>;
        }
        "
      `);
    });
    test("Subscription", () => {
      const { resolvers, models, enums } = runGenerateTest(graphql`
        type User {
          id: ID!
        }

        extend type Subscription {
          userUpdated: User!
        }
      `);
      expect(enums).toMatchInlineSnapshot(`undefined`);
      expect(models).toMatchInlineSnapshot(`
        "// Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
        export interface BaseModel {
            readonly __typename?: string;
        }
        export interface User extends BaseModel {
            readonly __typename?: "User";
            readonly id: string;
        }
        "
      `);
      expect(resolvers).toMatchInlineSnapshot(`
        "import type { PromiseOrValue } from "@graphitation/supermassive";
        import type { ResolveInfo } from "@graphitation/supermassive";
        import * as Models from "./models.interface";
        export declare namespace User {
            export type Resolvers = {
                readonly id?: id;
            };
            export type id = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
        }
        export declare namespace Subscription {
            export type Resolvers = {
                readonly userUpdated?: userUpdated<any>;
            };
            export type userUpdated<SubscribeResult = never> = {
                subscribe: (model: unknown, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<AsyncIterable<{
                    userUpdated: Models.User;
                }>>;
            } | {
                subscribe: (model: unknown, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<AsyncIterable<SubscribeResult>>;
                resolve: (subcribeResult: SubscribeResult, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.User>;
            };
        }
        "
      `);
    });
    test("Subscription with model", () => {
      const { resolvers } = runGenerateTest(graphql`
        type User @model(from: "./user-model.interface", tsType: "UserModel") {
          id: ID!
        }

        extend type Subscription {
          userUpdated: User!
        }
      `);
      expect(resolvers).toMatchInlineSnapshot(`
        "import type { PromiseOrValue } from "@graphitation/supermassive";
        import type { ResolveInfo } from "@graphitation/supermassive";
        import * as Models from "./models.interface";
        export declare namespace User {
            export type Resolvers = {
                readonly id?: id;
            };
            export type id = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
        }
        export declare namespace Subscription {
            export type Resolvers = {
                readonly userUpdated?: userUpdated<any>;
            };
            export type userUpdated<SubscribeResult = never> = {
                subscribe: (model: unknown, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<AsyncIterable<{
                    userUpdated: Models.User;
                }>>;
            } | {
                subscribe: (model: unknown, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<AsyncIterable<SubscribeResult>>;
                resolve: (subcribeResult: SubscribeResult, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.User>;
            };
        }
        "
      `);
    });
    test("extends by exteding a type with pre-generated BaseModel type", () => {
      const { resolvers, models, enums } = runGenerateTest(graphql`
        type User {
          id: ID!
        }

        extend type Query {
          users: [User!]!
        }
      `);
      expect(enums).toMatchInlineSnapshot(`undefined`);
      expect(models).toMatchInlineSnapshot(`
        "// Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
        export interface BaseModel {
            readonly __typename?: string;
        }
        export interface User extends BaseModel {
            readonly __typename?: "User";
            readonly id: string;
        }
        "
      `);
      expect(resolvers).toMatchInlineSnapshot(`
        "import type { PromiseOrValue, IterableOrAsyncIterable } from "@graphitation/supermassive";
        import type { ResolveInfo } from "@graphitation/supermassive";
        import * as Models from "./models.interface";
        export declare namespace User {
            export type Resolvers = {
                readonly id?: id;
            };
            export type id = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
        }
        export declare namespace Query {
            export type Resolvers = {
                readonly users?: users;
            };
            export type users = (model: unknown, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<IterableOrAsyncIterable<Models.User>>;
        }
        "
      `);
    });
    test("case when interface implements multiple interfaces", () => {
      const { resolvers, models, enums } = runGenerateTest(graphql`
        interface Node {
          id: ID!
        }

        interface Persona {
          phone: String!
        }

        interface User implements Node & Persona {
          id: ID!
          name: String!
        }

        type Admin implements Node & Persona {
          id: ID!
          rank: Int!
        }

        extend type Query {
          users: [User]
          admins: [Admin]
        }
      `);
      expect(enums).toMatchInlineSnapshot(`undefined`);
      expect(models).toMatchInlineSnapshot(`
        "// Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
        export interface BaseModel {
            readonly __typename?: string;
        }
        export interface Node extends BaseModel {
            readonly __typename?: string;
        }
        export interface Persona extends BaseModel {
            readonly __typename?: string;
        }
        export interface User extends BaseModel, Node, Persona {
            readonly __typename?: string;
        }
        export interface Admin extends BaseModel, Node, Persona {
            readonly __typename?: "Admin";
            readonly id: string;
            readonly rank: number;
        }
        "
      `);
      expect(resolvers).toMatchInlineSnapshot(`
        "import type { PromiseOrValue, IterableOrAsyncIterable } from "@graphitation/supermassive";
        import type { ResolveInfo } from "@graphitation/supermassive";
        import * as Models from "./models.interface";
        export declare namespace Node {
            export type Resolvers = {
                readonly __resolveType?: __resolveType;
            };
            export type __resolveType = (parent: unknown, context: unknown, info: ResolveInfo) => PromiseOrValue<string | null>;
        }
        export declare namespace Persona {
            export type Resolvers = {
                readonly __resolveType?: __resolveType;
            };
            export type __resolveType = (parent: unknown, context: unknown, info: ResolveInfo) => PromiseOrValue<string | null>;
        }
        export declare namespace User {
            export type Resolvers = {
                readonly __resolveType?: __resolveType;
            };
            export type __resolveType = (parent: unknown, context: unknown, info: ResolveInfo) => PromiseOrValue<string | null>;
        }
        export declare namespace Admin {
            export type Resolvers = {
                readonly id?: id;
                readonly rank?: rank;
            };
            export type id = (model: Models.Admin, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
            export type rank = (model: Models.Admin, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<number>;
        }
        export declare namespace Query {
            export type Resolvers = {
                readonly users?: users;
                readonly admins?: admins;
            };
            export type users = (model: unknown, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<IterableOrAsyncIterable<Models.User | null | undefined> | null | undefined>;
            export type admins = (model: unknown, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<IterableOrAsyncIterable<Models.Admin | null | undefined> | null | undefined>;
        }
        "
      `);
    });
    test("extensions are not generated in the models", () => {
      const { models } = runGenerateTest(graphql`
        extend schema @import(from: "@msteams/packages-test", defs: ["User"])

        extend type User {
          id: ID!
          name: String!
        }

        type Post {
          id: ID!
          user: User!
        }
      `);
      expect(models).toMatchInlineSnapshot(`
        "import type { models as NSMsteamsPackagesTestModels } from "@msteams/packages-test";
        // Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
        export interface BaseModel {
            readonly __typename?: string;
        }
        export interface Post extends BaseModel {
            readonly __typename?: "Post";
            readonly id: string;
            readonly user: NSMsteamsPackagesTestModels.User;
        }
        "
      `);
    });

    test("implements", () => {
      const { resolvers, models, enums } = runGenerateTest(graphql`
        interface Node {
          id: ID!
        }

        type User implements Node {
          id: ID!
          name: String!
        }

        extend type Query {
          users: [User]
        }
      `);
      expect(enums).toMatchInlineSnapshot(`undefined`);
      expect(models).toMatchInlineSnapshot(`
        "// Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
        export interface BaseModel {
            readonly __typename?: string;
        }
        export interface Node extends BaseModel {
            readonly __typename?: string;
        }
        export interface User extends BaseModel, Node {
            readonly __typename?: "User";
            readonly id: string;
            readonly name: string;
        }
        "
      `);
      expect(resolvers).toMatchInlineSnapshot(`
        "import type { PromiseOrValue, IterableOrAsyncIterable } from "@graphitation/supermassive";
        import type { ResolveInfo } from "@graphitation/supermassive";
        import * as Models from "./models.interface";
        export declare namespace Node {
            export type Resolvers = {
                readonly __resolveType?: __resolveType;
            };
            export type __resolveType = (parent: unknown, context: unknown, info: ResolveInfo) => PromiseOrValue<string | null>;
        }
        export declare namespace User {
            export type Resolvers = {
                readonly id?: id;
                readonly name?: name;
            };
            export type id = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
            export type name = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
        }
        export declare namespace Query {
            export type Resolvers = {
                readonly users?: users;
            };
            export type users = (model: unknown, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<IterableOrAsyncIterable<Models.User | null | undefined> | null | undefined>;
        }
        "
      `);
    });

    test("if a type is not used it still need to be imported in resolvers", () => {
      const { resolvers, models, enums } = runGenerateTest(graphql`
        interface Node {
          id: ID!
        }

        type User implements Node {
          id: ID!
          name: String!
        }
      `);
      expect(enums).toMatchInlineSnapshot(`undefined`);
      expect(models).toMatchInlineSnapshot(`
        "// Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
        export interface BaseModel {
            readonly __typename?: string;
        }
        export interface Node extends BaseModel {
            readonly __typename?: string;
        }
        export interface User extends BaseModel, Node {
            readonly __typename?: "User";
            readonly id: string;
            readonly name: string;
        }
        "
      `);
      expect(resolvers).toMatchInlineSnapshot(`
        "import type { PromiseOrValue } from "@graphitation/supermassive";
        import type { ResolveInfo } from "@graphitation/supermassive";
        import * as Models from "./models.interface";
        export declare namespace Node {
            export type Resolvers = {
                readonly __resolveType?: __resolveType;
            };
            export type __resolveType = (parent: unknown, context: unknown, info: ResolveInfo) => PromiseOrValue<string | null>;
        }
        export declare namespace User {
            export type Resolvers = {
                readonly id?: id;
                readonly name?: name;
            };
            export type id = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
            export type name = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
        }
        "
      `);
    });

    test("Input", () => {
      const { resolvers, models, enums } = runGenerateTest(graphql`
        type User {
          id: ID!
        }

        input UserParamsInput {
          name: String
        }

        extend type Query {
          userById(params: UserParamsInput): User
        }
      `);
      expect(enums).toMatchInlineSnapshot(`undefined`);
      expect(models).toMatchInlineSnapshot(`
        "// Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
        export interface BaseModel {
            readonly __typename?: string;
        }
        export interface User extends BaseModel {
            readonly __typename?: "User";
            readonly id: string;
        }
        export type UserParamsInput = {
            readonly name?: string | null;
        };
        "
      `);
      expect(resolvers).toMatchInlineSnapshot(`
        "import type { PromiseOrValue } from "@graphitation/supermassive";
        import type { ResolveInfo } from "@graphitation/supermassive";
        import * as Models from "./models.interface";
        export declare namespace User {
            export type Resolvers = {
                readonly id?: id;
            };
            export type id = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
        }
        export declare namespace Query {
            export type Resolvers = {
                readonly userById?: userById;
            };
            export type userById = (model: unknown, args: {
                readonly params?: Models.UserParamsInput | null;
            }, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.User | null | undefined>;
        }
        "
      `);
    });

    test("Input containing Enum", () => {
      const { resolvers, models, enums } = runGenerateTest(graphql`
        type User {
          id: ID!
        }

        enum Rank {
          User
          Admin
        }

        input UserParamsInput {
          name: String
          rank: Rank
        }

        extend type Query {
          userById(params: UserParamsInput): User
        }
      `);
      expect(enums).toMatchInlineSnapshot(`
        "export enum Rank {
            User = "User",
            Admin = "Admin"
        }
        "
      `);
      expect(models).toMatchInlineSnapshot(`
        "import * as Enums from "./enums.interface";
        export * from "./enums.interface";
        // Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
        export interface BaseModel {
            readonly __typename?: string;
        }
        export interface User extends BaseModel {
            readonly __typename?: "User";
            readonly id: string;
        }
        export type UserParamsInput = {
            readonly name?: string | null;
            readonly rank?: Enums.Rank | null;
        };
        "
      `);
      expect(resolvers).toMatchInlineSnapshot(`
        "import type { PromiseOrValue } from "@graphitation/supermassive";
        import type { ResolveInfo } from "@graphitation/supermassive";
        import * as Models from "./models.interface";
        export declare namespace User {
            export type Resolvers = {
                readonly id?: id;
            };
            export type id = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
        }
        export declare namespace Query {
            export type Resolvers = {
                readonly userById?: userById;
            };
            export type userById = (model: unknown, args: {
                readonly params?: Models.UserParamsInput | null;
            }, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.User | null | undefined>;
        }
        "
      `);
    });

    test("Two nested Inputs", () => {
      const { resolvers, models, enums } = runGenerateTest(graphql`
        type User {
          id: ID!
        }

        input PresenceInput {
          type: String!
        }

        input UserParamsInput {
          name: String!
          presence: PresenceInput
        }

        extend type Query {
          userById(params: UserParamsInput): User
        }
      `);
      expect(enums).toMatchInlineSnapshot(`undefined`);
      expect(models).toMatchInlineSnapshot(`
        "// Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
        export interface BaseModel {
            readonly __typename?: string;
        }
        export interface User extends BaseModel {
            readonly __typename?: "User";
            readonly id: string;
        }
        export type PresenceInput = {
            readonly type: string;
        };
        export type UserParamsInput = {
            readonly name: string;
            readonly presence?: PresenceInput | null;
        };
        "
      `);
      expect(resolvers).toMatchInlineSnapshot(`
        "import type { PromiseOrValue } from "@graphitation/supermassive";
        import type { ResolveInfo } from "@graphitation/supermassive";
        import * as Models from "./models.interface";
        export declare namespace User {
            export type Resolvers = {
                readonly id?: id;
            };
            export type id = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
        }
        export declare namespace Query {
            export type Resolvers = {
                readonly userById?: userById;
            };
            export type userById = (model: unknown, args: {
                readonly params?: Models.UserParamsInput | null;
            }, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.User | null | undefined>;
        }
        "
      `);
    });

    test("Enum", () => {
      const { resolvers, models, enums } = runGenerateTest(graphql`
        enum PresenceAvailability {
          Available
          Away
          Offline
        }
        type User {
          id: ID!
          availability: PresenceAvailability!
        }

        extend type Query {
          userById(id: ID!): User
        }
      `);
      expect(enums).toMatchInlineSnapshot(`
        "export enum PresenceAvailability {
            Available = "Available",
            Away = "Away",
            Offline = "Offline"
        }
        "
      `);
      expect(models).toMatchInlineSnapshot(`
        "import * as Enums from "./enums.interface";
        export * from "./enums.interface";
        // Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
        export interface BaseModel {
            readonly __typename?: string;
        }
        export interface User extends BaseModel {
            readonly __typename?: "User";
            readonly id: string;
            readonly availability: Enums.PresenceAvailability;
        }
        "
      `);
      expect(resolvers).toMatchInlineSnapshot(`
        "import type { PromiseOrValue } from "@graphitation/supermassive";
        import type { ResolveInfo } from "@graphitation/supermassive";
        import * as Models from "./models.interface";
        export declare namespace User {
            export type Resolvers = {
                readonly id?: id;
                readonly availability?: availability;
            };
            export type id = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
            export type availability = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.PresenceAvailability>;
        }
        export declare namespace Query {
            export type Resolvers = {
                readonly userById?: userById;
            };
            export type userById = (model: unknown, args: {
                readonly id: string;
            }, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.User | null | undefined>;
        }
        "
      `);
    });

    test("Union and interface types", () => {
      const { resolvers, models, enums } = runGenerateTest(graphql`
        type Customer {
          id: ID!
        }

        type Admin {
          id: ID!
        }

        interface Node {
          id: ID!
        }

        union User = Customer | Admin

        extend type Query {
          userById(id: ID!): User
          node(id: ID!): Node
        }
      `);
      expect(enums).toMatchInlineSnapshot(`undefined`);
      expect(models).toMatchInlineSnapshot(`
        "// Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
        export interface BaseModel {
            readonly __typename?: string;
        }
        export interface Customer extends BaseModel {
            readonly __typename?: "Customer";
            readonly id: string;
        }
        export interface Admin extends BaseModel {
            readonly __typename?: "Admin";
            readonly id: string;
        }
        export interface Node extends BaseModel {
            readonly __typename?: string;
        }
        export type User = Customer | Admin;
        "
      `);
      expect(resolvers).toMatchInlineSnapshot(`
        "import type { PromiseOrValue } from "@graphitation/supermassive";
        import type { ResolveInfo } from "@graphitation/supermassive";
        import * as Models from "./models.interface";
        export declare namespace Customer {
            export type Resolvers = {
                readonly id?: id;
            };
            export type id = (model: Models.Customer, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
        }
        export declare namespace Admin {
            export type Resolvers = {
                readonly id?: id;
            };
            export type id = (model: Models.Admin, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
        }
        export declare namespace Node {
            export type Resolvers = {
                readonly __resolveType?: __resolveType;
            };
            export type __resolveType = (parent: unknown, context: unknown, info: ResolveInfo) => PromiseOrValue<string | null>;
        }
        export declare namespace User {
            export type Resolvers = {
                readonly __resolveType?: __resolveType;
            };
            export type __resolveType = (parent: Models.Customer | Models.Admin, context: unknown, info: ResolveInfo) => PromiseOrValue<"Customer" | "Admin" | null>;
        }
        export declare namespace Query {
            export type Resolvers = {
                readonly userById?: userById;
                readonly node?: node;
            };
            export type userById = (model: unknown, args: {
                readonly id: string;
            }, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.User | null | undefined>;
            export type node = (model: unknown, args: {
                readonly id: string;
            }, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.Node | null | undefined>;
        }
        "
      `);
    });
  });

  describe("Models", () => {
    it('should import the model and use it in User type"', () => {
      const { resolvers, models, enums } = runGenerateTest(graphql`
        type User @model(from: "./user-model.interface", tsType: "UserModel") {
          id: ID!
        }

        extend type Query {
          userById(id: ID!): User
        }
      `);
      expect(enums).toMatchInlineSnapshot(`undefined`);
      expect(models).toMatchInlineSnapshot(`
        "import type { UserModel as _User } from "../user-model.interface";
        // Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
        export interface BaseModel {
            readonly __typename?: string;
        }
        export interface User extends BaseModel, _User {
            readonly __typename?: "User";
        }
        "
      `);
      expect(resolvers).toMatchInlineSnapshot(`
        "import type { PromiseOrValue } from "@graphitation/supermassive";
        import type { ResolveInfo } from "@graphitation/supermassive";
        import * as Models from "./models.interface";
        export declare namespace User {
            export type Resolvers = {
                readonly id?: id;
            };
            export type id = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
        }
        export declare namespace Query {
            export type Resolvers = {
                readonly userById?: userById;
            };
            export type userById = (model: unknown, args: {
                readonly id: string;
            }, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.User | null | undefined>;
        }
        "
      `);
    });
  });

  describe("Import", () => {
    it("shouldn't include Query, Mutation and Subscription in the models", () => {
      const { resolvers, models, enums } = runGenerateTest(graphql`
        type Query {
          allTodos: [Todo!]!
        }

        type Mutation {
          createTodo: Todo!
        }

        type Subscription {
          emitTodos: Todo
        }

        type Todo {
          id: ID!
          name: String!
        }
      `);
      expect(enums).toMatchInlineSnapshot(`undefined`);
      expect(models).toMatchInlineSnapshot(`
        "// Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
        export interface BaseModel {
            readonly __typename?: string;
        }
        export interface Todo extends BaseModel {
            readonly __typename?: "Todo";
            readonly id: string;
            readonly name: string;
        }
        "
      `);
      expect(resolvers).toMatchInlineSnapshot(`
        "import type { PromiseOrValue, IterableOrAsyncIterable } from "@graphitation/supermassive";
        import type { ResolveInfo } from "@graphitation/supermassive";
        import * as Models from "./models.interface";
        export declare namespace Query {
            export type Resolvers = {
                readonly allTodos?: allTodos;
            };
            export type allTodos = (model: unknown, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<IterableOrAsyncIterable<Models.Todo>>;
        }
        export declare namespace Mutation {
            export type Resolvers = {
                readonly createTodo?: createTodo;
            };
            export type createTodo = (model: unknown, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.Todo>;
        }
        export declare namespace Subscription {
            export type Resolvers = {
                readonly emitTodos?: emitTodos<any>;
            };
            export type emitTodos<SubscribeResult = never> = {
                subscribe: (model: unknown, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<AsyncIterable<{
                    emitTodos: Models.Todo | null | undefined;
                }>>;
            } | {
                subscribe: (model: unknown, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<AsyncIterable<SubscribeResult>>;
                resolve: (subcribeResult: SubscribeResult, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.Todo | null | undefined>;
            };
        }
        export declare namespace Todo {
            export type Resolvers = {
                readonly id?: id;
                readonly name?: name;
            };
            export type id = (model: Models.Todo, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
            export type name = (model: Models.Todo, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
        }
        "
      `);
    });

    it("should import Avatar type and use it in User type", () => {
      const { resolvers, models, enums } = runGenerateTest(graphql`
        extend schema @import(from: "@msteams/packages-test", defs: ["Avatar"])
        type User {
          id: ID!
          avatar: Avatar!
        }

        extend type Query {
          userById(id: ID!): User
        }
      `);
      expect(enums).toMatchInlineSnapshot(`undefined`);
      expect(models).toMatchInlineSnapshot(`
        "import type { models as NSMsteamsPackagesTestModels } from "@msteams/packages-test";
        // Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
        export interface BaseModel {
            readonly __typename?: string;
        }
        export interface User extends BaseModel {
            readonly __typename?: "User";
            readonly id: string;
            readonly avatar: NSMsteamsPackagesTestModels.Avatar;
        }
        "
      `);
      expect(resolvers).toMatchInlineSnapshot(`
        "import type { models as NSMsteamsPackagesTestModels } from "@msteams/packages-test";
        import type { PromiseOrValue } from "@graphitation/supermassive";
        import type { ResolveInfo } from "@graphitation/supermassive";
        import * as Models from "./models.interface";
        export declare namespace User {
            export type Resolvers = {
                readonly id?: id;
                readonly avatar?: avatar;
            };
            export type id = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
            export type avatar = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<NSMsteamsPackagesTestModels.Avatar>;
        }
        export declare namespace Query {
            export type Resolvers = {
                readonly userById?: userById;
            };
            export type userById = (model: unknown, args: {
                readonly id: string;
            }, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.User | null | undefined>;
        }
        "
      `);
    });
  });

  it("imports an entity, which is used to implement interface and returned by resolver", () => {
    const { resolvers, models, enums } = runGenerateTest(graphql`
      extend schema @import(from: "@msteams/packages-test", defs: ["Entity"])

      interface Person implements Entity {
        id: ID!
      }

      type User implements Person {
        id: ID!
      }

      extend type Query {
        userById(id: ID!): Person
      }
    `);
    expect(enums).toMatchInlineSnapshot(`undefined`);
    expect(models).toMatchInlineSnapshot(`
      "import type { models as NSMsteamsPackagesTestModels } from "@msteams/packages-test";
      // Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
      export interface BaseModel {
          readonly __typename?: string;
      }
      export interface Person extends BaseModel, NSMsteamsPackagesTestModels.Entity {
          readonly __typename?: string;
      }
      export interface User extends BaseModel, Person {
          readonly __typename?: "User";
          readonly id: string;
      }
      "
    `);
    expect(resolvers).toMatchInlineSnapshot(`
      "import type { PromiseOrValue } from "@graphitation/supermassive";
      import type { ResolveInfo } from "@graphitation/supermassive";
      import * as Models from "./models.interface";
      export declare namespace Person {
          export type Resolvers = {
              readonly __resolveType?: __resolveType;
          };
          export type __resolveType = (parent: unknown, context: unknown, info: ResolveInfo) => PromiseOrValue<string | null>;
      }
      export declare namespace User {
          export type Resolvers = {
              readonly id?: id;
          };
          export type id = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
      }
      export declare namespace Query {
          export type Resolvers = {
              readonly userById?: userById;
          };
          export type userById = (model: unknown, args: {
              readonly id: string;
          }, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.Person | null | undefined>;
      }
      "
    `);
  });

  it("imports an entity, which is used in a type", () => {
    const { resolvers, models, enums } = runGenerateTest(graphql`
      extend schema
        @import(from: "@msteams/packages-node", defs: ["Node"])
        @import(from: "@msteams/packages-rank", defs: ["Rank"])

      type User {
        id: ID!
        rank: Rank!
      }

      extend type Query {
        userById(id: ID!): User
      }
    `);
    expect(enums).toMatchInlineSnapshot(`undefined`);
    expect(models).toMatchInlineSnapshot(`
      "import type { models as NSMsteamsPackagesRankModels } from "@msteams/packages-rank";
      // Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
      export interface BaseModel {
          readonly __typename?: string;
      }
      export interface User extends BaseModel {
          readonly __typename?: "User";
          readonly id: string;
          readonly rank: NSMsteamsPackagesRankModels.Rank;
      }
      "
    `);
    expect(resolvers).toMatchInlineSnapshot(`
      "import type { models as NSMsteamsPackagesRankModels } from "@msteams/packages-rank";
      import type { PromiseOrValue } from "@graphitation/supermassive";
      import type { ResolveInfo } from "@graphitation/supermassive";
      import * as Models from "./models.interface";
      export declare namespace User {
          export type Resolvers = {
              readonly id?: id;
              readonly rank?: rank;
          };
          export type id = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
          export type rank = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<NSMsteamsPackagesRankModels.Rank>;
      }
      export declare namespace Query {
          export type Resolvers = {
              readonly userById?: userById;
          };
          export type userById = (model: unknown, args: {
              readonly id: string;
          }, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.User | null | undefined>;
      }
      "
    `);
  });

  it("works when an operation has scalar, input and Enum as parameters", () => {
    const { resolvers, models, enums } = runGenerateTest(graphql`
      extend schema
        @import(from: "@msteams/packages-node", defs: ["Node"])
        @import(from: "@msteams/packages-rank", defs: ["Rank"])

      scalar DateTime

      input UserParam {
        id: ID!
        rank: Rank!
      }

      enum UserType {
        Admin
        User
      }

      extend type Query {
        isUser(
          userParam: UserParam!
          userType: UserType!
          dateTime: DateTime!
        ): Boolean
      }
    `);
    expect(enums).toMatchInlineSnapshot(`
      "export enum UserType {
          Admin = "Admin",
          User = "User"
      }
      "
    `);
    expect(models).toMatchInlineSnapshot(`
      "import type { models as NSMsteamsPackagesRankModels } from "@msteams/packages-rank";
      export * from "./enums.interface";
      // Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
      export interface BaseModel {
          readonly __typename?: string;
      }
      export type DateTime = unknown;
      export type UserParam = {
          readonly id: string;
          readonly rank: NSMsteamsPackagesRankModels.Rank;
      };
      "
    `);
    expect(resolvers).toMatchInlineSnapshot(`
      "import type { PromiseOrValue } from "@graphitation/supermassive";
      import type { ResolveInfo } from "@graphitation/supermassive";
      import * as Models from "./models.interface";
      export declare namespace Query {
          export type Resolvers = {
              readonly isUser?: isUser;
          };
          export type isUser = (model: unknown, args: {
              readonly userParam: Models.UserParam;
              readonly userType: Models.UserType;
              readonly dateTime: Models.DateTime;
          }, context: unknown, info: ResolveInfo) => PromiseOrValue<boolean | null | undefined>;
      }
      "
    `);
  });

  it("imports an entity, which is used in an input", () => {
    const { resolvers, models, enums } = runGenerateTest(graphql`
      extend schema
        @import(from: "@msteams/packages-node", defs: ["Node"])
        @import(from: "@msteams/packages-rank", defs: ["Rank"])

      type User {
        id: ID!
        rank: Rank!
      }

      input UserInput {
        id: ID!
        rank: Rank!
      }

      extend type Query {
        userById(params: UserInput): User
      }
    `);
    expect(enums).toMatchInlineSnapshot(`undefined`);
    expect(models).toMatchInlineSnapshot(`
      "import type { models as NSMsteamsPackagesRankModels } from "@msteams/packages-rank";
      // Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
      export interface BaseModel {
          readonly __typename?: string;
      }
      export interface User extends BaseModel {
          readonly __typename?: "User";
          readonly id: string;
          readonly rank: NSMsteamsPackagesRankModels.Rank;
      }
      export type UserInput = {
          readonly id: string;
          readonly rank: NSMsteamsPackagesRankModels.Rank;
      };
      "
    `);
    expect(resolvers).toMatchInlineSnapshot(`
      "import type { models as NSMsteamsPackagesRankModels } from "@msteams/packages-rank";
      import type { PromiseOrValue } from "@graphitation/supermassive";
      import type { ResolveInfo } from "@graphitation/supermassive";
      import * as Models from "./models.interface";
      export declare namespace User {
          export type Resolvers = {
              readonly id?: id;
              readonly rank?: rank;
          };
          export type id = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
          export type rank = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<NSMsteamsPackagesRankModels.Rank>;
      }
      export declare namespace Query {
          export type Resolvers = {
              readonly userById?: userById;
          };
          export type userById = (model: unknown, args: {
              readonly params?: Models.UserInput | null;
          }, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.User | null | undefined>;
      }
      "
    `);
  });

  it("imported Rank shouldn't be imported in the model, because it's used in a type, which has the model directive", () => {
    const { resolvers, models, enums } = runGenerateTest(graphql`
      extend schema
        @import(from: "@msteams/packages-node", defs: ["Node"])
        @import(from: "@msteams/packages-rank", defs: ["Rank"])

      type User @model(tsType: "User", from: "@msteams/custom-user") {
        id: ID!
        rank: Rank!
      }

      extend type Query {
        userById(id: ID!): User
      }
    `);
    expect(enums).toMatchInlineSnapshot(`undefined`);
    expect(models).toMatchInlineSnapshot(`
      "import type { User as _User } from "@msteams/custom-user";
      // Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
      export interface BaseModel {
          readonly __typename?: string;
      }
      export interface User extends BaseModel, _User {
          readonly __typename?: "User";
      }
      "
    `);
    expect(resolvers).toMatchInlineSnapshot(`
      "import type { models as NSMsteamsPackagesRankModels } from "@msteams/packages-rank";
      import type { PromiseOrValue } from "@graphitation/supermassive";
      import type { ResolveInfo } from "@graphitation/supermassive";
      import * as Models from "./models.interface";
      export declare namespace User {
          export type Resolvers = {
              readonly id?: id;
              readonly rank?: rank;
          };
          export type id = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
          export type rank = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<NSMsteamsPackagesRankModels.Rank>;
      }
      export declare namespace Query {
          export type Resolvers = {
              readonly userById?: userById;
          };
          export type userById = (model: unknown, args: {
              readonly id: string;
          }, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.User | null | undefined>;
      }
      "
    `);
  });

  it("imports an entity, which is used in a nested input", () => {
    const { resolvers, models, enums } = runGenerateTest(graphql`
      extend schema
        @import(from: "@msteams/packages-node", defs: ["Node"])
        @import(from: "@msteams/packages-rank", defs: ["Rank"])

      type User {
        id: ID!
        rank: Rank!
      }

      input RankParams {
        rank: Rank!
      }

      input UserParams {
        id: ID!
        rank: RankParams!
      }

      extend type Query {
        userById(params: UserParams): User
      }
    `);
    expect(enums).toMatchInlineSnapshot(`undefined`);
    expect(models).toMatchInlineSnapshot(`
      "import type { models as NSMsteamsPackagesRankModels } from "@msteams/packages-rank";
      // Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
      export interface BaseModel {
          readonly __typename?: string;
      }
      export interface User extends BaseModel {
          readonly __typename?: "User";
          readonly id: string;
          readonly rank: NSMsteamsPackagesRankModels.Rank;
      }
      export type RankParams = {
          readonly rank: NSMsteamsPackagesRankModels.Rank;
      };
      export type UserParams = {
          readonly id: string;
          readonly rank: RankParams;
      };
      "
    `);
    expect(resolvers).toMatchInlineSnapshot(`
      "import type { models as NSMsteamsPackagesRankModels } from "@msteams/packages-rank";
      import type { PromiseOrValue } from "@graphitation/supermassive";
      import type { ResolveInfo } from "@graphitation/supermassive";
      import * as Models from "./models.interface";
      export declare namespace User {
          export type Resolvers = {
              readonly id?: id;
              readonly rank?: rank;
          };
          export type id = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
          export type rank = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<NSMsteamsPackagesRankModels.Rank>;
      }
      export declare namespace Query {
          export type Resolvers = {
              readonly userById?: userById;
          };
          export type userById = (model: unknown, args: {
              readonly params?: Models.UserParams | null;
          }, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.User | null | undefined>;
      }
      "
    `);
  });

  describe("Scalars", () => {
    it('expects custom scalars "DateTime" to be "string"', () => {
      const { resolvers, models, enums } = runGenerateTest(graphql`
        scalar DateTime @model(tsType: "string")

        type User {
          id: ID!
          dateTime: DateTime!
        }

        extend type Query {
          userById(id: ID!): User
        }
      `);
      expect(enums).toMatchInlineSnapshot(`undefined`);
      expect(models).toMatchInlineSnapshot(`
        "// Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
        export interface BaseModel {
            readonly __typename?: string;
        }
        export type DateTime = string;
        export interface User extends BaseModel {
            readonly __typename?: "User";
            readonly id: string;
            readonly dateTime: DateTime;
        }
        "
      `);
      expect(resolvers).toMatchInlineSnapshot(`
        "import type { PromiseOrValue } from "@graphitation/supermassive";
        import type { ResolveInfo } from "@graphitation/supermassive";
        import * as Models from "./models.interface";
        export declare namespace User {
            export type Resolvers = {
                readonly id?: id;
                readonly dateTime?: dateTime;
            };
            export type id = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
            export type dateTime = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.DateTime>;
        }
        export declare namespace Query {
            export type Resolvers = {
                readonly userById?: userById;
            };
            export type userById = (model: unknown, args: {
                readonly id: string;
            }, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.User | null | undefined>;
        }
        "
      `);
    });
    it('expects custom scalars "DateTime" to be model', () => {
      const { resolvers, models, enums } = runGenerateTest(graphql`
        scalar DateTime
          @model(tsType: "DateTimeModel", from: "@msteams/custom-scalars")

        type User {
          id: ID!
          dateTime: DateTime!
        }

        extend type Query {
          userById(id: ID!): User
        }
      `);
      expect(enums).toMatchInlineSnapshot(`undefined`);
      expect(models).toMatchInlineSnapshot(`
        "import type { DateTimeModel as _DateTime } from "@msteams/custom-scalars";
        // Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
        export interface BaseModel {
            readonly __typename?: string;
        }
        export type DateTime = _DateTime;
        export interface User extends BaseModel {
            readonly __typename?: "User";
            readonly id: string;
            readonly dateTime: DateTime;
        }
        "
      `);
      expect(resolvers).toMatchInlineSnapshot(`
        "import type { PromiseOrValue } from "@graphitation/supermassive";
        import type { ResolveInfo } from "@graphitation/supermassive";
        import * as Models from "./models.interface";
        export declare namespace User {
            export type Resolvers = {
                readonly id?: id;
                readonly dateTime?: dateTime;
            };
            export type id = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
            export type dateTime = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.DateTime>;
        }
        export declare namespace Query {
            export type Resolvers = {
                readonly userById?: userById;
            };
            export type userById = (model: unknown, args: {
                readonly id: string;
            }, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.User | null | undefined>;
        }
        "
      `);
    });
    it("expects built-in scalars to not be generated in models and typescript types used directly in resolvers", () => {
      const { resolvers, models, enums } = runGenerateTest(graphql`
        type User {
          id: ID!
          name: String!
          age: Int
          rating: Float
          isAdmin: Boolean!
        }

        extend type Query {
          node(
            id: ID!
            name: String!
            age: Int
            rating: Float
            isAdmin: Boolean
          ): User!
        }
      `);
      expect(enums).toMatchInlineSnapshot(`undefined`);
      expect(models).toMatchInlineSnapshot(`
        "// Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
        export interface BaseModel {
            readonly __typename?: string;
        }
        export interface User extends BaseModel {
            readonly __typename?: "User";
            readonly id: string;
            readonly name: string;
            readonly age?: number | null;
            readonly rating?: number | null;
            readonly isAdmin: boolean;
        }
        "
      `);
      expect(resolvers).toMatchInlineSnapshot(`
        "import type { PromiseOrValue } from "@graphitation/supermassive";
        import type { ResolveInfo } from "@graphitation/supermassive";
        import * as Models from "./models.interface";
        export declare namespace User {
            export type Resolvers = {
                readonly id?: id;
                readonly name?: name;
                readonly age?: age;
                readonly rating?: rating;
                readonly isAdmin?: isAdmin;
            };
            export type id = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
            export type name = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
            export type age = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<number | null | undefined>;
            export type rating = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<number | null | undefined>;
            export type isAdmin = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<boolean>;
        }
        export declare namespace Query {
            export type Resolvers = {
                readonly node?: node;
            };
            export type node = (model: unknown, args: {
                readonly id: string;
                readonly name: string;
                readonly age?: number | null;
                readonly rating?: number | null;
                readonly isAdmin?: boolean | null;
            }, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.User>;
        }
        "
      `);
    });
  });

  it("generateTS without ContextName and defaultContextTypePath", () => {
    const { models, resolvers, enums } = runGenerateTest(graphql`
      interface Node {
        id: ID!
      }

      extend type Query {
        node(id: ID!): Node!
      }
    `);
    expect(enums).toMatchInlineSnapshot(`undefined`);
    expect(models).toMatchInlineSnapshot(`
      "// Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
      export interface BaseModel {
          readonly __typename?: string;
      }
      export interface Node extends BaseModel {
          readonly __typename?: string;
      }
      "
    `);
    expect(resolvers).toMatchInlineSnapshot(`
      "import type { PromiseOrValue } from "@graphitation/supermassive";
      import type { ResolveInfo } from "@graphitation/supermassive";
      import * as Models from "./models.interface";
      export declare namespace Node {
          export type Resolvers = {
              readonly __resolveType?: __resolveType;
          };
          export type __resolveType = (parent: unknown, context: unknown, info: ResolveInfo) => PromiseOrValue<string | null>;
      }
      export declare namespace Query {
          export type Resolvers = {
              readonly node?: node;
          };
          export type node = (model: unknown, args: {
              readonly id: string;
          }, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.Node>;
      }
      "
    `);
  });

  it("generateTS with legacy compat mode", () => {
    const { models, resolvers, legacyTypes, enums } = runGenerateTest(
      graphql`
        interface Node {
          id: ID!
        }

        enum Type {
          type1
          type2
        }

        type User implements Node {
          id: ID!
        }

        type Admin implements Node {
          id: ID!
        }

        union Users = Admin | User

        extend type Query {
          node(id: ID!): Node!
        }
      `,
      { legacyCompat: true },
    );
    expect(enums).toMatchInlineSnapshot(`
      "export enum Type {
          type1 = "type1",
          type2 = "type2"
      }
      "
    `);
    expect(models).toMatchInlineSnapshot(`
      "export * from "./enums.interface";
      // Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
      export interface BaseModel {
          readonly __typename?: string;
      }
      export interface Node extends BaseModel {
          readonly __typename?: string;
      }
      export interface User extends BaseModel, Node {
          readonly __typename?: "User";
          readonly id: string;
      }
      export interface Admin extends BaseModel, Node {
          readonly __typename?: "Admin";
          readonly id: string;
      }
      export type Users = Admin | User;
      export interface Query extends BaseModel {
          readonly __typename?: "Query";
          readonly node: Node;
      }
      "
    `);
    expect(resolvers).toMatchInlineSnapshot(`
      "import type { PromiseOrValue } from "@graphitation/supermassive";
      import type { ResolveInfo } from "@graphitation/supermassive";
      import * as Models from "./models.interface";
      export declare namespace Node {
          export type Resolvers = {
              readonly __resolveType?: __resolveType;
          };
          export type __resolveType = (parent: unknown, context: unknown, info: ResolveInfo) => PromiseOrValue<string | null>;
      }
      export declare namespace User {
          export type Resolvers = {
              readonly id?: id;
          };
          export type id = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
      }
      export declare namespace Admin {
          export type Resolvers = {
              readonly id?: id;
          };
          export type id = (model: Models.Admin, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
      }
      export declare namespace Users {
          export type Resolvers = {
              readonly __resolveType?: __resolveType;
          };
          export type __resolveType = (parent: Models.Admin | Models.User, context: unknown, info: ResolveInfo) => PromiseOrValue<"Admin" | "User" | null>;
      }
      export declare namespace Query {
          export type Resolvers = {
              readonly node?: node;
          };
          export type node = (model: unknown, args: {
              readonly id: string;
          }, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.Node>;
      }
      "
    `);
    expect(legacyTypes).toMatchInlineSnapshot(`
      "import * as Models from "./models.interface";
      export * from "./models.interface";
      export * from "./enums.interface";
      export interface Scalars {
          readonly ID: string;
          readonly Int: number;
          readonly Float: number;
          readonly String: string;
          readonly Boolean: boolean;
      }
      export interface Types {
          readonly Node: Models.Node;
          readonly Type: Models.Type;
          readonly User: Models.User;
          readonly Admin: Models.Admin;
          readonly Users: Models.Users;
      }
      "
    `);
  });

  it("generateTS with string unions instead of enums, but only Enums specified in enumNamesToMigrate will be migrated", () => {
    const { models, resolvers, legacyTypes, enums } = runGenerateTest(
      graphql`
        interface Node {
          id: ID!
        }

        enum Type {
          type1
          type2
        }

        enum EnumToMigrate {
          type1
          type2
        }

        type User implements Node {
          id: ID!
          userType: Type!
        }

        extend type Query {
          user(id: ID!): User!
        }
      `,
      {
        useStringUnionsInsteadOfEnums: true,
        enumNamesToMigrate: ["EnumToMigrate"],
      },
    );
    expect(enums).toMatchInlineSnapshot(`
      "export enum Type {
          type1 = "type1",
          type2 = "type2"
      }
      export type EnumToMigrate = "type1" | "type2";
      "
    `);
    expect(models).toMatchInlineSnapshot(`
      "import * as Enums from "./enums.interface";
      export * from "./enums.interface";
      // Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
      export interface BaseModel {
          readonly __typename?: string;
      }
      export interface Node extends BaseModel {
          readonly __typename?: string;
      }
      export interface User extends BaseModel, Node {
          readonly __typename?: "User";
          readonly id: string;
          readonly userType: Enums.Type;
      }
      "
    `);
    expect(resolvers).toMatchInlineSnapshot(`
      "import type { PromiseOrValue } from "@graphitation/supermassive";
      import type { ResolveInfo } from "@graphitation/supermassive";
      import * as Models from "./models.interface";
      export declare namespace Node {
          export type Resolvers = {
              readonly __resolveType?: __resolveType;
          };
          export type __resolveType = (parent: unknown, context: unknown, info: ResolveInfo) => PromiseOrValue<string | null>;
      }
      export declare namespace User {
          export type Resolvers = {
              readonly id?: id;
              readonly userType?: userType;
          };
          export type id = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
          export type userType = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.Type>;
      }
      export declare namespace Query {
          export type Resolvers = {
              readonly user?: user;
          };
          export type user = (model: unknown, args: {
              readonly id: string;
          }, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.User>;
      }
      "
    `);
    expect(legacyTypes).toMatchInlineSnapshot(`undefined`);
  });

  it("generateTS with string unions instead of enums, but enums specified in `enumNamesToKeep` will remain the typescript enums", () => {
    const { models, resolvers, legacyTypes, enums } = runGenerateTest(
      graphql`
        interface Node {
          id: ID!
        }

        enum Type {
          type1
          type2
        }

        enum EnumToKeep {
          type1
          type2
        }

        type User implements Node {
          id: ID!
          userType: Type!
        }

        extend type Query {
          user(id: ID!): User!
        }
      `,
      {
        useStringUnionsInsteadOfEnums: true,
        enumNamesToKeep: ["EnumToKeep"],
      },
    );
    expect(enums).toMatchInlineSnapshot(`
      "export type Type = "type1" | "type2";
      export enum EnumToKeep {
          type1 = "type1",
          type2 = "type2"
      }
      "
    `);
    expect(models).toMatchInlineSnapshot(`
      "import * as Enums from "./enums.interface";
      export * from "./enums.interface";
      // Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
      export interface BaseModel {
          readonly __typename?: string;
      }
      export interface Node extends BaseModel {
          readonly __typename?: string;
      }
      export interface User extends BaseModel, Node {
          readonly __typename?: "User";
          readonly id: string;
          readonly userType: Enums.Type;
      }
      "
    `);
    expect(resolvers).toMatchInlineSnapshot(`
      "import type { PromiseOrValue } from "@graphitation/supermassive";
      import type { ResolveInfo } from "@graphitation/supermassive";
      import * as Models from "./models.interface";
      export declare namespace Node {
          export type Resolvers = {
              readonly __resolveType?: __resolveType;
          };
          export type __resolveType = (parent: unknown, context: unknown, info: ResolveInfo) => PromiseOrValue<string | null>;
      }
      export declare namespace User {
          export type Resolvers = {
              readonly id?: id;
              readonly userType?: userType;
          };
          export type id = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
          export type userType = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.Type>;
      }
      export declare namespace Query {
          export type Resolvers = {
              readonly user?: user;
          };
          export type user = (model: unknown, args: {
              readonly id: string;
          }, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.User>;
      }
      "
    `);
    expect(legacyTypes).toMatchInlineSnapshot(`undefined`);
  });

  it("legacy interfaces", () => {
    const { models, resolvers, enums } = runGenerateTest(
      graphql`
        interface MyInterface @legacyInterface_DO_NOT_USE {
          id: ID!
          field: String
        }
      `,
      { legacyCompat: true },
    );
    expect(enums).toMatchInlineSnapshot(`undefined`);
    expect(models).toMatchInlineSnapshot(`
      "// Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
      export interface BaseModel {
          readonly __typename?: string;
      }
      export interface MyInterface extends BaseModel {
          readonly __typename?: string;
          readonly id: string;
          readonly field?: string | null;
      }
      "
    `);
    expect(resolvers).toMatchInlineSnapshot(`undefined`);
  });

  it("handles reserved keywords", () => {
    const { models, resolvers, enums } = runGenerateTest(
      graphql`
        input FooInput {
          default: String!
          number: Bar!
        }

        type Foo {
          default: String!
          number: Bar!
        }
      `,
    );

    expect(enums).toMatchInlineSnapshot(`undefined`);
    expect(models).toMatchInlineSnapshot(`
      "// Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
      export interface BaseModel {
          readonly __typename?: string;
      }
      export type FooInput = {
          readonly default: string;
          readonly number: Bar;
      };
      export interface Foo extends BaseModel {
          readonly __typename?: "Foo";
          readonly default: string;
          readonly number: Bar;
      }
      "
    `);
    expect(resolvers).toMatchInlineSnapshot(`
      "import type { PromiseOrValue } from "@graphitation/supermassive";
      import type { ResolveInfo } from "@graphitation/supermassive";
      import * as Models from "./models.interface";
      export declare namespace Foo {
          export type Resolvers = {
              readonly default?: _default;
              readonly number?: _number;
          };
          export type _default = (model: Models.Foo, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
          export type _number = (model: Models.Foo, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.Bar>;
      }
      "
    `);
  });

  it("legacy import string unions", () => {
    const { models, resolvers, enums } = runGenerateTest(
      graphql`
        enum Foo {
          Bar
          Braz
        }
      `,
      {
        enumsImport: "common-enums",
        useStringUnionsInsteadOfEnums: true,
      },
    );

    expect(enums).toMatchInlineSnapshot(`
      "export type { Foo } from "common-enums";
      "
    `);
    expect(models).toMatchInlineSnapshot(`
      "export * from "./enums.interface";
      // Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
      export interface BaseModel {
          readonly __typename?: string;
      }
      "
    `);
    expect(resolvers).toMatchInlineSnapshot(`undefined`);
  });

  it("legacy import enums", () => {
    const { models, resolvers, enums } = runGenerateTest(
      graphql`
        enum Foo {
          Bar
          Braz
        }
      `,
      {
        enumsImport: "common-enums",
      },
    );

    expect(enums).toMatchInlineSnapshot(`
      "export { Foo } from "common-enums";
      "
    `);
    expect(models).toMatchInlineSnapshot(`
      "export * from "./enums.interface";
      // Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
      export interface BaseModel {
          readonly __typename?: string;
      }
      "
    `);
    expect(resolvers).toMatchInlineSnapshot(`undefined`);
  });

  it("does not generate models in legacy mode", () => {
    const { models } = runGenerateTest(
      graphql`
        scalar Foo @model(tsType: "string")

        enum Baz {
          ONE
          TWO
        }

        type Bar @model(tsType: "BarModel", from: "./bar_model.interface") {
          id: ID!
          foo: Foo
          baz: Baz
        }
      `,
      {
        legacyNoModelsForObjects: true,
      },
    );

    expect(models).toMatch("type Foo = string");
    expect(models).toMatch("Enums.Baz");
    expect(models).not.toMatch("extends BaseModel, _Bar");
    expect(models).not.toMatch("import type { BarModel as _Bar");
  });

  it("uses only models that match the scope", () => {
    const { models } = runGenerateTest(
      graphql`
        enum ModelScope {
          our
          other
        }

        type BlankScope
          @model(tsType: "BlankScopeModel", from: "./blankmodels.interface") {
          id: ID!
        }

        type WrongScope
          @model(
            tsType: "WrongScopeModel"
            from: "./wrongmodels.interface"
            scope: "other"
          ) {
          id: ID!
        }

        type EnumScope
          @model(
            tsType: "EnumScopeModel"
            from: "./enummodels.interface"
            scope: our
          ) {
          id: ID!
        }

        type StringScope
          @model(
            tsType: "StringScopeModel"
            from: "./stringmodels.interface"
            scope: "our"
          ) {
          id: ID!
        }
      `,
      {
        modelScope: "our",
      },
    );

    expect(models).not.toMatch("extends BaseModel, _BlankScope");
    expect(models).not.toMatch("import type { BlankScopeModel as _BlankScope");
    expect(models).not.toMatch("extends BaseModel, _WrongScope");
    expect(models).not.toMatch("import type { WrongScopeModel as _WrongScope");
    expect(models).toMatch("extends BaseModel, _EnumScope");
    expect(models).toMatch("import type { EnumScopeModel as _EnumScope");
    expect(models).toMatch("extends BaseModel, _StringScope");
    expect(models).toMatch("import type { StringScopeModel as _StringScope");
  });

  it.each([false, true])(
    "accepts generated resolvers in Supermassive without wrappers (mandatory: %s)",
    (mandatoryResolverTypes) => {
      const { files } = generateTS(
        parse(`
          interface Node { id: ID! }
          type User implements Node { id: ID!, name: String! }
          union SearchResult = User
          extend type Query { user(id: ID!): User! }
          type Mutation { rename(name: String!): User! }
          type Subscription { userChanged: User! }
        `),
        {
          outputPath: __dirname,
          documentPath: path.join(__dirname, "schema.graphql"),
          contextTypePath: "./resolver-context",
          contextTypeName: "ResolverContext",
          legacyCompat: true,
          generateResolverMap: true,
          mandatoryResolverTypes,
        },
      );
      const sources = new Map(
        files.map((file) => [file.fileName, file.content]),
      );
      sources.set(
        "resolver-context.ts",
        "export interface ResolverContext { userName: string; }",
      );
      expectCompiles(
        sources,
        `
          import type ResolversMap from "./resolvers.interface";
          import type { Query, Mutation, Subscription, User, Node, SearchResult } from "./resolvers.interface";
          import type * as Legacy from "./legacy-resolvers.interface";
          import type { UserResolvers, SchemaFragment, executeWithSchema } from "@graphitation/supermassive";
          type ExecutionWithSchemaArgs = Parameters<typeof executeWithSchema>[0];

          const query: Query.Resolvers = {
            user: (_source, args, context) => ({ id: args.id, name: context.userName }),
          };
          const mutation: Mutation.Resolvers = {
            rename: (_source, args) => ({ id: "id", name: args.name }),
          };
          const subscription: Subscription.Resolvers = {
            userChanged: {
              async *subscribe() { yield { userChanged: { id: "id", name: "name" } }; },
            },
          };
          const user: User.Resolvers = { id: (source) => source.id };
          const workerResolvers: {
            Query: Legacy.QueryResolvers.Resolvers;
            Mutation: Legacy.MutationResolvers.Resolvers;
            Subscription: Legacy.SubscriptionResolvers.Resolvers;
            User: Legacy.UserResolvers.Resolvers;
            Node: Node.Resolvers;
            SearchResult: SearchResult.Resolvers;
          } = {
            Query: query,
            Mutation: mutation,
            Subscription: subscription,
            User: user,
            Node: { __resolveType: () => "User" },
            SearchResult: { __resolveType: () => "User" },
          };
          const resolvers: UserResolvers = workerResolvers;
          declare const generatedMap: ResolversMap;
          const defaultMap: UserResolvers = generatedMap;
          declare const fragment: SchemaFragment;
          const withResolvers: SchemaFragment = { ...fragment, resolvers: workerResolvers };
          declare const execution: ExecutionWithSchemaArgs;
          const withSchema: ExecutionWithSchemaArgs = { ...execution, resolvers: workerResolvers };

          type Equal<A, B> =
            (<T>() => T extends A ? 1 : 2) extends
            (<T>() => T extends B ? 1 : 2) ? true : false;
          type Assert<T extends true> = T;
          type QueryKeys = Assert<Equal<keyof Query.Resolvers, "user">>;
          type MapKeys = Assert<Equal<keyof ResolversMap,
            "Node" | "User" | "SearchResult" | "Query" | "Mutation" | "Subscription">>;
          const invalidField: Query.Resolvers = {
            user: query.user!,
            // @ts-expect-error Resolver keys must remain schema-specific.
            missing: () => null,
          };
          const invalidReturn: Query.Resolvers = {
            // @ts-expect-error Resolver results must retain model types.
            user: () => ({ id: 123, name: "name" }),
          };
          const invalidArgs: Query.Resolvers = {
            user: (_source, args, context) => {
              // @ts-expect-error Resolver arguments must retain their types.
              const id: number = args.id;
              // @ts-expect-error Resolver context must retain its type.
              const name: number = context.userName;
              return { id: args.id, name: context.userName };
            },
          };
          // @ts-expect-error Resolver fields must remain readonly.
          query.user = () => ({ id: "id", name: "name" });
          ${
            mandatoryResolverTypes
              ? `// @ts-expect-error Extended root fields must remain required.
                 const missingField: Query.Resolvers = {};
                 // @ts-expect-error Extended root types must remain required.
                 const missingType: ResolversMap = {};`
              : `const emptyFields: Query.Resolvers = {};
                 const emptyMap: ResolversMap = {};`
          }
        `,
      );
    },
  );

  it("generateTS with generateResolverMap option", () => {
    const { resolvers } = runGenerateTest(
      graphql`
        type User {
          id: ID!
          name: String
        }

        extend type Query {
          users: [User!]!
        }
      `,
      { generateResolverMap: true },
    );
    expect(resolvers).toMatchInlineSnapshot(`
      "import type { PromiseOrValue, IterableOrAsyncIterable } from "@graphitation/supermassive";
      import type { ResolveInfo } from "@graphitation/supermassive";
      import * as Models from "./models.interface";
      export declare namespace User {
          export type Resolvers = {
              readonly id?: id;
              readonly name?: name;
          };
          export type id = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
          export type name = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string | null | undefined>;
      }
      export declare namespace Query {
          export type Resolvers = {
              readonly users?: users;
          };
          export type users = (model: unknown, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<IterableOrAsyncIterable<Models.User>>;
      }
      type ResolversMap = {
          readonly User?: User.Resolvers;
          readonly Query?: Query.Resolvers;
      };
      export default ResolversMap;
      "
    `);
  });

  it("generateTS with mandatoryResolverTypes option", () => {
    const { resolvers } = runGenerateTest(
      graphql`
        extend type User {
          isAdmin: Boolean
        }
      `,
      { mandatoryResolverTypes: true },
    );
    expect(resolvers).toMatchInlineSnapshot(`
      "import type { PromiseOrValue } from "@graphitation/supermassive";
      import type { ResolveInfo } from "@graphitation/supermassive";
      import * as Models from "./models.interface";
      export declare namespace User {
          export type Resolvers = {
              readonly isAdmin: isAdmin;
          };
          export type isAdmin = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<boolean | null | undefined>;
      }
      "
    `);
  });

  it("generateTS with mandatoryResolverTypes and generateResolverMap option", () => {
    const { resolvers } = runGenerateTest(
      graphql`
        type User {
          id: ID!
          name: String
        }

        extend type Query {
          users: [User!]!
        }
      `,
      { generateResolverMap: true, mandatoryResolverTypes: true },
    );
    expect(resolvers).toMatchInlineSnapshot(`
      "import type { PromiseOrValue, IterableOrAsyncIterable } from "@graphitation/supermassive";
      import type { ResolveInfo } from "@graphitation/supermassive";
      import * as Models from "./models.interface";
      export declare namespace User {
          export type Resolvers = {
              readonly id?: id;
              readonly name?: name;
          };
          export type id = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string>;
          export type name = (model: Models.User, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<string | null | undefined>;
      }
      export declare namespace Query {
          export type Resolvers = {
              readonly users: users;
          };
          export type users = (model: unknown, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<IterableOrAsyncIterable<Models.User>>;
      }
      type ResolversMap = {
          readonly User?: User.Resolvers;
          readonly Query: Query.Resolvers;
      };
      export default ResolversMap;
      "
    `);
  });

  it("does not emit empty models.interface.ts", () => {
    const { resolvers, models } = runGenerateTest(
      graphql`
        extend type Mutation {
          updateId(newId: ID!): ID
        }
      `,
    );
    expect(models).toBeUndefined();
    expect(resolvers).toMatchInlineSnapshot(`
      "import type { PromiseOrValue } from "@graphitation/supermassive";
      import type { ResolveInfo } from "@graphitation/supermassive";
      export declare namespace Mutation {
          export type Resolvers = {
              readonly updateId?: updateId;
          };
          export type updateId = (model: unknown, args: {
              readonly newId: string;
          }, context: unknown, info: ResolveInfo) => PromiseOrValue<string | null | undefined>;
      }
      "
    `);
  });

  it("emits models.interface.ts to re-export enums", () => {
    const { resolvers, models } = runGenerateTest(
      graphql`
        extend type Query {
          foo: Foo
        }

        enum Foo {
          Bar
          Baz
        }
      `,
    );
    expect(models).toMatchInlineSnapshot(`
           "export * from "./enums.interface";
           // Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
           export interface BaseModel {
               readonly __typename?: string;
           }
           "
         `);
    expect(resolvers).toMatchInlineSnapshot(`
      "import type { PromiseOrValue } from "@graphitation/supermassive";
      import type { ResolveInfo } from "@graphitation/supermassive";
      import * as Models from "./models.interface";
      export declare namespace Query {
          export type Resolvers = {
              readonly foo?: foo;
          };
          export type foo = (model: unknown, args: {}, context: unknown, info: ResolveInfo) => PromiseOrValue<Models.Foo | null | undefined>;
      }
      "
    `);
  });

  it("emits models.interface.ts for custom scalars", () => {
    const { models } = runGenerateTest(
      graphql`
        scalar DateTime
        scalar String
      `,
    );
    expect(models).toMatchInlineSnapshot(`
           "// Base type for all models. Enables automatic resolution of abstract GraphQL types (interfaces, unions)
           export interface BaseModel {
               readonly __typename?: string;
           }
           export type DateTime = unknown;
           "
         `);
  });

  it("legacyCompat uses input types from models", () => {
    const { legacyResolvers, legacyTypes } = runGenerateTest(
      graphql`
        type User {
          id: ID!
          name: String
        }

        input UserInput {
          id: ID!
        }

        extend type Query {
          user(input: UserInput): User
        }
      `,
      { legacyCompat: true },
    );

    expect(legacyResolvers).toMatchInlineSnapshot(`
          "import * as Resolvers from "./resolvers.interface";
          import * as Models from "./models.interface";
          export declare namespace Args {
              export type QueryUserArgs = {
                  readonly input?: Models.UserInput | null;
              };
          }
          export namespace UserResolvers {
              export type Resolvers = Resolvers.User.Resolvers;
          }
          export namespace QueryResolvers {
              export type Resolvers = Resolvers.Query.Resolvers;
          }
          "
        `);
    expect(legacyTypes).toMatchInlineSnapshot(`
      "import * as Models from "./models.interface";
      export * from "./models.interface";
      export interface Scalars {
          readonly ID: string;
          readonly Int: number;
          readonly Float: number;
          readonly String: string;
          readonly Boolean: boolean;
      }
      export interface Types {
          readonly User: Models.User;
          readonly UserInput: Models.UserInput;
      }
      "
    `);
  });
});

function runGenerateTest(
  doc: string,
  options: Partial<GenerateTSOptions> = {},
): {
  enums?: string;
  models?: string;
  resolvers?: string;
  legacyTypes?: string;
  legacyResolvers?: string;
  legacyNoModelsForObjects?: boolean;
  useStringUnionsInsteadOfEnums?: boolean;
  enumNamesToMigrate?: string[];
  enumNamesToKeep?: string[];
  modelScope?: string;
} {
  const fullOptions = {
    outputPath: "__generated__",
    documentPath: "./typedef.graphql",
    ...options,
  } satisfies GenerateTSOptions;
  const document = parse(doc);
  const { files } = generateTS(document, fullOptions);

  function getFileByFileName(fileName: string) {
    return files.find((file) => file.fileName === fileName);
  }

  const { models, resolvers, enums, legacyTypes, legacyResolvers } = {
    models: getFileByFileName("models.interface.ts"),
    enums: getFileByFileName("enums.interface.ts"),
    resolvers: getFileByFileName("resolvers.interface.ts"),
    legacyTypes: getFileByFileName("legacy-types.interface.ts"),
    legacyResolvers: getFileByFileName("legacy-resolvers.interface.ts"),
  };

  return {
    enums: enums?.content,
    models: models?.content,
    resolvers: resolvers?.content,
    legacyTypes: legacyTypes?.content,
    legacyResolvers: legacyResolvers?.content,
  };
}
