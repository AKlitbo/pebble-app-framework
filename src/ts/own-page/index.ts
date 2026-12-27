/**
 * A face's own settings page, the one way into this folder for the rest of the phone code.
 *
 * The phone build writes its own copy of this file in place of the compiled one when the face names
 * `settingsPage` in its appinfo. That copy holds the page's app, gzipped and split into base64 chunks,
 * and each picture the page asks for by name, split the same way without the gzip. The settings host
 * hands them to the page over the settings page bridge one chunk at a time. Phone code compiled
 * outside the build, such as a spec's, keeps this file as it is, so its `ownPage` is null and the
 * face opens its Clay page.
 *
 * That copy writes the named export alone, so this file has no default export. One here would read as
 * undefined on the phone.
 */

/** The chunks of a face's own settings page, as the build writes them. */
export interface OwnPageChunks {
  /** The page's app, gzipped, in base64, split into chunks the loader asks for in turn. */
  page: string[];
  /** Each picture the page asks for by name, such as `thumbs/clock.png`, in base64 chunks. */
  assets: Record<string, string[]>;
}

/** The face's own settings page, written in by the build. Null for a face on Clay. */
export const ownPage: OwnPageChunks | null = null;
