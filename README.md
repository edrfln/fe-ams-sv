# Article Dashboard

Dashboard for writing, publishing and trashing articles, built with React, TypeScript and Vite. It uses the [Article Service API](https://github.com/edrfln/be-ams-sv).

## Requirements

- Node.js 20.19 or later
- The Article Service API running on `http://localhost:8080` (see its README)

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:5173. The API allows this address by default through its `CORS_ORIGIN` setting.

If the API runs somewhere else, copy `.env.example` to `.env.local` and change `VITE_API_URL`.

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm test` | Run the tests |
| `npm run lint` | Check the code |
| `npm run build` | Create the production files in `dist/` |

## Pages

| URL | Page |
|---|---|
| `/posts` | All Posts, with Published, Drafts and Trashed tabs |
| `/posts/new` | Add New |
| `/posts/<id>/edit` | Edit an article |
| `/preview` | Published articles as a blog, with pagination |

## Project structure

```
src/
  api/                  API client, typed errors, article requests
  components/           layout, dialog, pagination, notifications
  features/articles/    tabs, table, form, preview, queries, validation
  pages/                one file per page
  test/                 test setup and fake API
```

## Design decisions

- The trash icon changes the status to `thrash`. In the Trashed tab it deletes the article permanently, after a confirmation.
- Moving an article to the trash can be undone from the notification, which returns it to its previous status.
- A trashed article can be restored to Drafts, or edited and published again.
- The edit page shows the article's current status, and pressing Enter in a field never unpublishes a published article.
- Leaving the form with unsaved changes asks for confirmation.
- The form checks the same limits as the API, and also shows the API's own errors beside each field.
- The selected tab and page are in the URL, so refreshing or sharing a link keeps them.
- TanStack Query loads the data and refreshes the lists after each change.
