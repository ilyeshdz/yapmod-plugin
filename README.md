# Yapmod plugins by ilyeshdz

My [personal plugin catalog](https://ilyeshdz.github.io/yapmod-plugin/) is built on [Plugin Starter](https://github.com/yapmod/plugin-starter). Each published plugin has a JavaScript download and an import URL you can paste into **Plugins → Add Plugin → Plugin URL** in Yapmod.

## Import the collection

On [Yapmod client 1.3.0](https://github.com/yapmod/client/releases/tag/v1.3.0) or later, open **Plugins → Add Plugin → Collection**, paste this URL and select **Add Collection**:

```text
https://raw.githubusercontent.com/ilyeshdz/yapmod-plugin/plugin-dist/index.json
```

Expand the collection to install individual plugins. Adding the collection does not install or enable them automatically; use **Refresh** to fetch updated listings. Older clients can continue using individual plugin URLs.

Edit `collection.json` to change the collection name and description. The build generates `dist/index.json` in Yapmod's `schemaVersion: 1` format with relative URLs for every plugin folder, and publishes it alongside the bundles to GitHub Pages and `plugin-dist`.

## Saved Replies

Saved Replies 1.1 requires [Yapmod client 1.3.0](https://github.com/yapmod/client/releases/tag/v1.3.0) or later. Paste this folder URL into **Plugins → Add Plugin → Plugin URL**, then enable it:

```text
https://raw.githubusercontent.com/ilyeshdz/yapmod-plugin/plugin-dist/saved-replies/
```

Open **Saved Replies** from the message composer toolbar (or **Composer tools** on narrow layouts). Use **New reply** to save a title and message. Select a reply to insert its text into the draft, then review and send the message yourself. Edit and delete replies in the same picker or the plugin's settings.

Replies are saved in this browser using Yapmod's per-plugin storage. Insertion keeps the existing draft, replaces the captured selection, and refuses to exceed the composer's character limit. If the draft changes while the picker is open, insertion is refused; reopen the tool to capture the updated draft. If the composer disappears or the conversation URL changes, reopen the picker in the intended conversation. Nothing is sent automatically.

Insertion and focus use the public `ComposerToolContext.insertText()` and `focus()` APIs, including guards for navigation, stale composers, read-only inputs and changed drafts. No textarea lookup or React event adapter is needed. Saving still uses the public storage setter and verifies the client's versioned backing record because client 1.3.0 does not report persistence failures.

See the [composer tool documentation](https://github.com/yapmod/client/blob/v1.3.0/apps/docs/content/docs/development/composer-tools.mdx). Character Counter already uses the recommended `registerStatus` API. Quick Reply still uses native message buttons because the current API does not expose reply/edit actions or double-click registration.

### Validation

`pnpm build` runs typechecking and focused storage/insertion tests before building the catalog. For the React integration checks against the published client 1.3.0 bundle:

```bash
pnpm exec playwright install chromium
pnpm test:browser
```

The browser fixture exercises reply management, reload persistence, React draft updates, multiple composers, storage failures, and disposal/reinjection. It simulates Yapin's composer DOM; it is not an end-to-end test on the live Yapin service.

## Character Counter compatibility

Character Counter 1.1 uses `composer.registerStatus` and requires [Yapmod client 1.1.0](https://github.com/yapmod/client/releases/tag/v1.1.0) or later. To use version 1.0 on an older client, paste this pinned import URL into **Plugins → Add Plugin**:

```text
https://raw.githubusercontent.com/ilyeshdz/yapmod-plugin/f149a9a9705803a530263fa558e93140eb883812/character-counter/
```

## Develop a plugin

Use Node 24 and pnpm 12, then run `pnpm install` from the repository root.

1. Create `plugins/<slug>/` using lowercase letters, digits and hyphens. Keep the folder name stable after publication to preserve its import URL.
2. Add a `package.json` with string values for `name`, `author`, `description` and `version`.
3. In `index.tsx`, export a default function that returns the `onLoad` and `onUnload` hooks.
4. Run `pnpm dev <slug>` for hot reload or `pnpm build` to build the entire catalog.

The SDK types target `@yapmod/types` 1.4.0. All plugins retain their existing behavior and compatibility requirements. Run `pnpm test` to verify collection generation, import URLs, metadata escaping and removal of stale build output. Set `GITHUB_REPOSITORY=ilyeshdz/yapmod-plugin` when building locally to include published import URLs in the catalog.

The **Plugin catalog** workflow publishes the site and importable files after each successful build on `main`.
