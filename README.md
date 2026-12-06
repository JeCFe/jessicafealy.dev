# Jessica Fealy Portfolio

Requires Node.js 20.9 or newer and npm.

## Run locally

```sh
npm ci
npm run dev
```

Open the local URL printed by the server, usually http://localhost:3000.

## Preview the production build

```sh
npm run build
npm start
```

This builds the static site into `out/` and serves it locally.

## Validate content and run checks

```sh
npm test
npm run lint
npm run build
```

Blog posts and professional projects are validated with Zod schemas in
`content/schemas.ts`. Their TypeScript types are inferred from these schemas.
Validation errors identify the JSON filename and field, including nested content
blocks. Drafts are validated too. Publication dates must be real calendar dates
in `YYYY-MM-DD` format; hero captions remain optional.

The Jest tests in `content/` cover content rules, defaults, error messages,
ordering and publication filtering, and validate the checked-in content.

The GitHub Actions CI workflow runs on Node.js 22 for pull requests targeting
`main` and pushes to `main`, and can also be run manually. It installs locked
dependencies with `npm ci`, runs lint and tests, then builds the static site.
The Next.js build also checks TypeScript. Successful builds upload `out/` as a
`static-site` artifact, retained for seven days. New runs cancel older runs for
the same branch or pull request.

## Edit Engineering Approach

In Pages CMS, open **Engineering Approach** to edit the section heading and
principle cards. Each principle has a heading, Markdown content and a decorative
icon. Enter the exact Lucide React component name, such as `Layers`, `ShieldCheck`
or `CodeXml`. Browse [Lucide icons](https://lucide.dev/icons) and copy the component
name from the React example. Any icon in the installed `lucide-react` version is
supported without changing imports; newer icons may require a package update.
Invalid names fail validation. Icons render during the static build.
Reorder the principles in the list to change their display order.
The content lives in `data/engineering-approach.json` and is validated with
`content/schemas.ts` when the homepage builds.

## Edit blog images

In Pages CMS, open **Blog Posts**, select an article and expand an **Image** block
under **Article Content**. Set **Image Size** to Small (384px), Medium (576px),
Large (768px) or Full article width, and **Image Alignment** to Left, Centre or
Right. Alignment moves the image and its caption together without wrapping the
article text around them. Captions are optional. These controls apply to article
image blocks; hero images keep their existing layout.

Images shrink to fit smaller screens. Existing blocks without these settings use
the full article width and left alignment. In JSON, the optional fields are `size`
(`small`, `medium`, `large`, `full`) and `alignment` (`left`, `center`, `right`).
