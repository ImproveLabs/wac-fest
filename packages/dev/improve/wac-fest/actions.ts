/**
 * The actions wac-fest's steps use, each at the version they are pinned to: one place to move them all to a new
 * major. A floating major tag (`v7`) receives fixes; an action whose major tag no longer moves is pinned to the
 * commit of a release instead, with that release in a comment.
 */
export const ACTIONS = {
  cache: "actions/cache@v6",
  checkout: "actions/checkout@v7",
  downloadArtifact: "actions/download-artifact@v8",
  setupAndroid: "android-actions/setup-android@v4",
  setupBun: "oven-sh/setup-bun@v2",
  setupJava: "actions/setup-java@v6",
  setupNode: "actions/setup-node@v7",
  setupToolchain: "moonrepo/setup-toolchain@v0",
  /**
   * v1.23.1. setup-vp's `v1` tag no longer receives updates (https://viteplus.dev/guide/ci#setup-vp-versioning), so
   * it is pinned to a release commit.
   */
  setupVitePlus: "voidzero-dev/setup-vp@18364cd6654b7cbd8e66ce9e864c858e19681f28",
  setupXcode: "maxim-lobanov/setup-xcode@v1",
  uploadArtifact: "actions/upload-artifact@v7",
} as const;

export type ActionName = keyof typeof ACTIONS;
