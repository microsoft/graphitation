import { ForestRun } from "../ForestRun";
import { gql } from "./helpers/descriptor";

const createCache = () => new ForestRun({ autoEvict: false });

// Data of the stored result of an operation (reads may fill missing fields from other operations,
//   so stored results are asserted directly)
const storedData = (cache: ForestRun, operationName: string) =>
  Object.entries(cache.extract()).find(([key]) =>
    key.startsWith(`query ${operationName}:`),
  )?.[1].data;

const FEED = gql`
  query Feed {
    feed {
      __typename
      id
      items {
        __typename
        id
        title
        ... @defer(label: "Body") {
          body
        }
      }
    }
  }
`;

const POST = gql`
  query Post($id: ID!) {
    post(id: $id) {
      __typename
      id
      body
    }
  }
`;

const post = (id: string, body?: string) => ({
  __typename: "Post",
  id,
  title: `Title ${id}`,
  ...(body !== undefined ? { body } : {}),
});

const feed = (...items: object[]) => ({
  feed: { __typename: "Feed", id: "f1", items },
});

const bodyAt = (index: number, body: string) => ({
  path: ["feed", "items", index],
  label: "Body",
  data: { body },
});

describe("@defer as regular writes", () => {
  it("writes complete and initial results as `write`", () => {
    const viaExecution = createCache();
    const viaWrite = createCache();
    const data = feed(post("p1", "b1"));

    const ref = viaExecution.writeExecutionResult({
      query: FEED,
      execution: { data },
    });
    viaWrite.write({ query: FEED, result: data });

    expect(ref).toEqual({ __ref: "ROOT_QUERY" });
    expect(viaExecution.extract()).toEqual(viaWrite.extract());
  });

  it("writes deferred fragments into the stored result", () => {
    const cache = createCache();

    cache.writeExecutionResult({
      query: FEED,
      execution: { data: feed(post("p1"), post("p2")), hasNext: true },
    });
    const ref = cache.writeExecutionResult({
      query: FEED,
      execution: {
        incremental: [bodyAt(0, "b1"), bodyAt(1, "b2")],
        hasNext: false,
      },
    });

    expect(ref).toBeUndefined();
    expect(storedData(cache, "Feed")).toEqual(
      feed(post("p1", "b1"), post("p2", "b2")),
    );
  });

  it("keeps deferred data on the right entity after a local list prepend (apollo-client#13530)", () => {
    const cache = createCache();

    cache.writeExecutionResult({
      query: FEED,
      execution: { data: feed(post("p1"), post("p2")), hasNext: true },
    });
    // Another write prepends an item: server paths of deferred results no longer match local positions
    cache.write({
      query: FEED,
      result: feed(post("p0", "b0"), post("p1"), post("p2")),
    });
    cache.writeExecutionResult({
      query: FEED,
      execution: {
        incremental: [bodyAt(0, "b1"), bodyAt(1, "b2")],
        hasNext: false,
      },
    });

    expect(storedData(cache, "Feed")).toEqual(
      feed(post("p0", "b0"), post("p1", "b1"), post("p2", "b2")),
    );
  });

  it("fills deferred fields of the owner even when other operations have the same values", () => {
    // Selects all fields of the part, so the forest-wide difference of the node completes on this tree
    const POST_FULL = gql`
      query PostFull($id: ID!) {
        post(id: $id) {
          __typename
          id
          title
          body
        }
      }
    `;
    const cache = createCache();
    cache.write({
      query: POST_FULL,
      variables: { id: "p1" },
      result: { post: post("p1", "b1") },
    });

    cache.writeExecutionResult({
      query: FEED,
      execution: { data: feed(post("p1")), hasNext: true },
    });
    cache.writeExecutionResult({
      query: FEED,
      execution: { incremental: [bodyAt(0, "b1")], hasNext: false },
    });

    // The forest-wide difference is empty here (PostFull has the same body), the owner difference is not
    expect(storedData(cache, "Feed")).toEqual(feed(post("p1", "b1")));
  });

  it("updates other operations with deferred data", () => {
    const cache = createCache();
    cache.write({
      query: POST,
      variables: { id: "p1" },
      result: { post: { __typename: "Post", id: "p1", body: "old" } },
    });

    cache.writeExecutionResult({
      query: FEED,
      execution: { data: feed(post("p1")), hasNext: true },
    });
    cache.writeExecutionResult({
      query: FEED,
      execution: { incremental: [bodyAt(0, "new")], hasNext: false },
    });

    expect(storedData(cache, "Post")).toEqual({
      post: { __typename: "Post", id: "p1", body: "new" },
    });
  });

  it("notifies watches once per payload", () => {
    const cache = createCache();
    cache.writeExecutionResult({
      query: FEED,
      execution: { data: feed(post("p1"), post("p2")), hasNext: true },
    });
    const callback = jest.fn();
    cache.watch({ query: FEED, optimistic: true, immediate: true, callback });
    callback.mockClear();

    cache.writeExecutionResult({
      query: FEED,
      execution: {
        incremental: [bodyAt(0, "b1"), bodyAt(1, "b2")],
        hasNext: false,
      },
    });

    expect(callback).toHaveBeenCalledTimes(1);
    expect(callback.mock.calls[0][0].result).toEqual(
      feed(post("p1", "b1"), post("p2", "b2")),
    );
  });

  describe("nested @defer", () => {
    const VIEWER = gql`
      query Viewer {
        viewer {
          __typename
          id
          ... @defer {
            profile {
              __typename
              id
              name
              ... @defer {
                bio
              }
            }
          }
        }
      }
    `;
    const initial = { viewer: { __typename: "User", id: "u1" } };
    const profile = { __typename: "Profile", id: "pr1", name: "Name" };
    const complete = {
      viewer: { ...initial.viewer, profile: { ...profile, bio: "Bio" } },
    };

    it("writes a nested fragment delivered with its parent", () => {
      const cache = createCache();
      cache.writeExecutionResult({
        query: VIEWER,
        execution: { data: initial, hasNext: true },
      });
      cache.writeExecutionResult({
        query: VIEWER,
        execution: {
          // Children may come first: parents are written first
          incremental: [
            { path: ["viewer", "profile"], data: { bio: "Bio" } },
            { path: ["viewer"], data: { profile } },
          ],
          hasNext: false,
        },
      });

      expect(storedData(cache, "Viewer")).toEqual(complete);
    });

    it("writes a nested fragment delivered in a later payload", () => {
      const cache = createCache();
      cache.writeExecutionResult({
        query: VIEWER,
        execution: { data: initial, hasNext: true },
      });
      cache.writeExecutionResult({
        query: VIEWER,
        execution: {
          incremental: [{ path: ["viewer"], data: { profile } }],
          hasNext: true,
        },
      });
      cache.writeExecutionResult({
        query: VIEWER,
        execution: {
          incremental: [{ path: ["viewer", "profile"], data: { bio: "Bio" } }],
          hasNext: false,
        },
      });

      expect(storedData(cache, "Viewer")).toEqual(complete);
    });
  });

  it("writes deferred data by identity: a replaced link doesn't receive data of the previous object", () => {
    const VIEWER = gql`
      query ViewerProfile {
        viewer {
          __typename
          id
          profile {
            __typename
            id
            ... @defer {
              bio
            }
          }
        }
      }
    `;
    const SWITCH = gql`
      query SwitchProfile {
        viewer {
          __typename
          id
          profile {
            __typename
            id
          }
        }
      }
    `;
    const PROFILE = gql`
      query Profile {
        profile(id: "A") {
          __typename
          id
          bio
        }
      }
    `;
    const viewer = (profileId: string) => ({
      viewer: {
        __typename: "User",
        id: "u1",
        profile: { __typename: "Profile", id: profileId },
      },
    });
    const cache = createCache();
    cache.write({
      query: PROFILE,
      result: { profile: { __typename: "Profile", id: "A", bio: "old" } },
    });
    cache.writeExecutionResult({
      query: VIEWER,
      execution: { data: viewer("A"), hasNext: true },
    });
    cache.write({ query: SWITCH, result: viewer("B") });

    cache.writeExecutionResult({
      query: VIEWER,
      execution: {
        incremental: [{ path: ["viewer", "profile"], data: { bio: "A bio" } }],
        hasNext: false,
      },
    });

    // A got its data (wherever it is), B didn't get A's data
    expect(storedData(cache, "Profile")).toEqual({
      profile: { __typename: "Profile", id: "A", bio: "A bio" },
    });
    expect(storedData(cache, "ViewerProfile")).toEqual(viewer("B"));
  });

  it("ignores results of superseded and completed executions", () => {
    const cache = createCache();
    cache.writeExecutionResult({
      query: FEED,
      execution: { key: 1, data: feed(post("p1")), hasNext: true },
    });
    cache.writeExecutionResult({
      query: FEED,
      execution: { key: 2, data: feed(post("p1")), hasNext: true },
    });

    cache.writeExecutionResult({
      query: FEED,
      execution: { key: 1, incremental: [bodyAt(0, "late")], hasNext: false },
    });
    expect(storedData(cache, "Feed")).toEqual(feed(post("p1")));

    cache.writeExecutionResult({
      query: FEED,
      execution: { key: 2, incremental: [bodyAt(0, "b1")], hasNext: false },
    });
    cache.writeExecutionResult({
      query: FEED,
      execution: { key: 2, incremental: [bodyAt(0, "after")], hasNext: false },
    });
    expect(storedData(cache, "Feed")).toEqual(feed(post("p1", "b1")));
  });

  it("writes deferred data of non-cacheable operations (mutations) to other operations", () => {
    const MUTATION = gql`
      mutation UpdatePost {
        updatePost {
          __typename
          id
          ... @defer {
            body
          }
        }
      }
    `;
    const cache = createCache();
    cache.write({
      query: POST,
      variables: { id: "p1" },
      result: { post: { __typename: "Post", id: "p1", body: "old" } },
    });

    cache.writeExecutionResult({
      query: MUTATION,
      execution: {
        data: { updatePost: { __typename: "Post", id: "p1" } },
        hasNext: true,
      },
    });
    cache.writeExecutionResult({
      query: MUTATION,
      execution: {
        incremental: [{ path: ["updatePost"], data: { body: "new" } }],
        hasNext: false,
      },
    });

    expect(storedData(cache, "Post")).toEqual({
      post: { __typename: "Post", id: "p1", body: "new" },
    });
  });

  it("TODO: doesn't write deferred data of objects without keys yet", () => {
    const SETTINGS = gql`
      query Settings {
        settings {
          theme
          ... @defer {
            lang
          }
        }
      }
    `;
    const cache = createCache();
    cache.writeExecutionResult({
      query: SETTINGS,
      execution: { data: { settings: { theme: "dark" } }, hasNext: true },
    });
    cache.writeExecutionResult({
      query: SETTINGS,
      execution: {
        incremental: [{ path: ["settings"], data: { lang: "en" } }],
        hasNext: false,
      },
    });

    expect(storedData(cache, "Settings")).toEqual({
      settings: { theme: "dark" },
    });
  });
});
