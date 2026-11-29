# Blog App

A React and TypeScript frontend for a blog application. It communicates with a separately run REST API built with Python, FastAPI, and PostgreSQL. The [blog-api-python](https://github.com/serjstratu/blog-api-python) repository contains the backend and its setup instructions.

## Features

- Browse published posts at `/blog`, move between pages, and filter by a tag, for example `/blog?tag=react`.
- Open a post using its numeric ID or slug at `/post/:id-or-slug`.
- Like, dislike, and favorite published posts while signed in.
- Read paginated comments and nested replies; signed-in users can add comments and replies, and administrators can delete comments.
- Register with a name, username, email, and password, or sign in with an email or username. Registration passwords must be at least 8 characters.
- Maintain a session with an access token and HttpOnly refresh cookie.
- View a user profile, edit its name, bio, and phone number, and upload an avatar.
- See the signed-in user's favorite posts on their own profile.
- Create and edit posts as an administrator or editor. Posts can be drafts or published, and can include Markdown content, an optional category ID, tags, an excerpt, a cover image, and a featured flag.
- Use `/dashboard` to manage posts and comments as an administrator. Editors see their own posts and can edit them.
- Receive notifications in the header using the REST notification endpoints and a server-sent events (SSE) stream.
- Get loading indicators, toast feedback, and confirmation dialogs for relevant actions.

## Technology

- React 19, TypeScript, and Vite 8
- React Router 7 for routing
- TanStack Query for API data fetching, caching, and invalidation
- React Hook Form and Yup for login and registration forms
- React Toastify for toast notifications
- Day.js for date formatting
- SweetAlert2 for destructive-action confirmation dialogs
- Font Awesome for icons
- Vitest, Testing Library, and jsdom for tests
- Oxlint for linting

### Backend

- Python
- FastAPI
- PostgreSQL

The backend runs separately from this frontend repository. Use the companion [blog-api-python](https://github.com/serjstratu/blog-api-python) project for the API source code and backend setup instructions. Start the backend before using API-dependent frontend features.

## Requirements

- Node.js compatible with the installed Vite version
- npm
- The [blog-api-python backend](https://github.com/serjstratu/blog-api-python), running locally or at another configured API URL

## Getting started

### 1. Start the backend

Follow the setup instructions in the [backend repository](https://github.com/serjstratu/blog-api-python). For local development, the frontend defaults to `http://localhost:8000/api`.

Use `localhost` consistently for both frontend and API URLs during local development. Mixing `localhost` and `127.0.0.1` can prevent the browser from sending the refresh cookie. The API must allow credentialed CORS requests from the frontend origin.

### 2. Configure and start the frontend

Install dependencies:

```bash
npm install
```

Optionally create a `.env` file in the project root to set the API base URL:

```env
VITE_API_URL=http://localhost:8000/api
```

`VITE_API_URL` includes the `/api` prefix. If unset, the app uses `http://localhost:8000/api`.

Start the development server:

```bash
npm run dev
```

Vite prints the frontend URL in the terminal, typically `http://localhost:5173`.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build production assets |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run Oxlint |
| `npm test` | Run Vitest in watch mode |
| `npm run test:run` | Run Vitest once |
| `npm run test:coverage` | Run tests with V8 coverage |

## Routes

| Route | Page | Access |
| --- | --- | --- |
| `/` | Home | Public |
| `/about` | Project overview | Public |
| `/blog` | Paginated post listing; accepts `?tag={tag}` | Public |
| `/post/:id-or-slug` | Post details, reactions, favorites, and comments | Public; reactions and favorites require sign-in |
| `/user/:id` | User profile | Public; profile editing and avatar upload require the profile owner |
| `/add/` | Create a post | `admin` or `editor` role |
| `/post/edit/:id` | Edit a post | `admin` or `editor`; editors can edit their own posts |
| `/dashboard` | Post and comment management | `admin` or `editor`; editors see their own posts |

The dashboard requests unpublished posts so authors can manage drafts. Administrators can inspect all posts and comments. Editors' post requests include their user ID; the backend should enforce permissions as well as filter the displayed data. The comments API requires a `postId`, so the dashboard selects a post before requesting its comments.

## API integration

All endpoints below are relative to `VITE_API_URL`. The frontend uses `DEFAULT_PAGE_SIZE` from `src/config/constants.ts` (currently 20) for paginated requests.

### Authentication and profiles

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/auth/register` | Register a user; sends `name`, `username`, `email`, and `password`; backend returns the login response and sets auth cookies |
| `POST` | `/auth/login` | Sign in with `login` and `password` |
| `POST` | `/auth/refresh` | Refresh the access token using the HttpOnly refresh cookie |
| `POST` | `/auth/logout` | Clear the refresh cookie and log out |
| `GET` | `/users/{id}` | Load a user profile |
| `PATCH` | `/users/{id}` | Update profile name, bio, and phone |
| `POST` | `/users/{id}/avatar` | Upload an avatar as multipart form data (`file`) |

Registration requires a password of at least 8 characters. A duplicate username or email is expected to return `409 Conflict`; the UI displays the backend detail when provided. Login and registration requests include credentials so the backend can set cookies. The access token is kept in `sessionStorage` and sent as a Bearer token for authenticated API calls.

### Posts, reactions, and favorites

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/posts?limit=20&offset=0` | Load a paginated list of published posts |
| `GET` | `/posts?limit=20&offset=0&tags={tag}` | Filter published posts by tag |
| `GET` | `/posts?limit=20&offset=0&include_unpublished=true` | Load all posts for the administrator dashboard |
| `GET` | `/posts?limit=20&offset=0&user_id={id}&include_unpublished=true` | Load the editor's posts, including drafts |
| `GET` | `/posts/{id}` | Load a post by ID |
| `POST` | `/posts` | Create a post (administrator/editor) |
| `PATCH` | `/posts/{id}` | Update a post (administrator/editor) |
| `DELETE` | `/posts/{id}` | Delete a post (administrator/editor) |
| `POST` | `/posts/{id}/like` | Like a post |
| `POST` | `/posts/{id}/dislike` | Dislike a post |
| `GET` | `/favorites?user_id={id}&limit=20&offset=0` | Load favorite post IDs, post details, and pagination |
| `POST` | `/favorites/{post_id}` | Add a published post to the signed-in user's favorites |
| `DELETE` | `/favorites/{post_id}` | Remove a post from the signed-in user's favorites |

The blog UI maps its `?tag={tag}` URL parameter to the API's `tags={tag}` query parameter. Tag filtering depends on backend support for `tags` and should be applied before pagination.

### Comments and notifications

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/comments?postId={id}&limit=20&offset=0` | Load paginated comments with nested replies |
| `POST` | `/posts/{id}/comments` | Add a comment or reply (`parentId` may be `null`) |
| `DELETE` | `/comments/{id}` | Delete a comment (administrator) |
| `GET` | `/notifications?limit=20&offset=0` | Load notifications |
| `GET` | `/notifications/unread-count` | Load the unread count |
| `PATCH` | `/notifications/{id}/read` | Mark one notification as read |
| `PATCH` | `/notifications/read-all` | Mark all notifications as read |
| `GET` | `/notifications/stream` | Stream new notifications over SSE |

The SSE stream is read using `fetch` so the frontend can send the Bearer authorization header. The client reconnects after a dropped connection and reloads notification data. The backend should persist notifications so events are still available after a user reconnects.

## Project structure

```text
src/
├── api/                         # Standalone API modules (posts, favorites, notifications)
├── components/                  # Shared UI components
│   ├── breadcrumbs/             # Breadcrumb navigation
│   ├── comments/                # Comment list, replies, and actions
│   ├── layout/                  # Header, footer, and main page layout
│   ├── loader/                  # Shared loading indicator
│   ├── notifications/           # Notification bell, dropdown, and items
│   └── pagination/              # Reusable pagination controls
├── config/                      # API URL, API origin, and shared constants
├── context/                     # Notification state and SSE connection provider
├── features/auth/               # Login and registration forms and schemas
├── hooks/                       # Shared hooks, including useNotifications
├── pages/                       # Route-level pages and page-specific components/styles
│   ├── About/
│   ├── AddPost/
│   ├── Blog/components/BlogItem/ # Reusable post card
│   ├── Dashboard/component/      # DashPosts and DashComments
│   ├── EditPost/
│   ├── Home/
│   ├── NotFound/
│   ├── Post/component/PostStats/
│   └── User/components/          # Avatar and profile form
├── providers/                   # App router and authentication context
├── services/                    # Authentication API service
├── test/                        # Test setup and shared test render helpers
├── types/                       # API and domain TypeScript types
└── utils/                       # Date, post, comment, and notification helpers
```

Most page and component directories keep their implementation, styles, and tests together. API and UI tests are written with Vitest and Testing Library.

## About this project

The About page contains the in-app project introduction. This repository is a learning project for practicing React, TypeScript, API integration, state management, component architecture, and testing.
