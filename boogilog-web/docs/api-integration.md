# API integration status

The frontend calls `http://localhost:8080/api` by default. Set `VITE_API_BASE_URL` to the server origin or its `/api` URL; the request adapter adds the `/api` context path once. Server calls stay disabled unless their domain is listed in `VITE_API_LIVE_DOMAINS`.

## Contract matrix

| Feature | Server contract found | Frontend status |
| --- | --- | --- |
| Login | `POST /auth/login`, `{email,password}` → `{token,userId,displayName}` | Live opt-in `auth`; stores JWT and sends `Authorization: Bearer …` |
| My user summary | `GET /me` → `{userId,displayName,currentGrade,track1,track2,avatarKey,visibility,profileCompleted}` | Live opt-in `users`; explicitly maps nullable fields and track slots |
| Profile | `GET/PUT /me/profile`; `ProfileRequest` and `ProfileResponse` | Typed adapter under `users`; PUT requires the server's full request shape |
| Track selection | `GET/PUT /me/tracks`; `{track1,track2}` | Typed adapter under `users`; track catalog lookup is not provided here |
| Privacy | `GET/PUT /me/privacy`; `{visibility,showStudentNumber,showCourseCompletions,showProgramPoints}` | Typed adapter under `users` |
| Units / departments | No non-roadmap catalog controller found | Mock; no `/units` call |
| Course completions | No controller found | Mock; no `/me/course-completions` call |
| Main academic summary | `GET /me/academic-summary` | Live opt-in `academic-summary`; nullable values render as “not verified” |
| Dashboard / alerts | No controller found | Mock; no dashboard or alert calls |
| Track recommendations | No non-roadmap recommendation controller found | Mock; no recommendation call |
| Careers / senior lookup | No controller found | Mock; no career or senior call |
| Post create / detail / member list / edit / delete / pins | `POST /posts`, `GET /posts/{postId}`, `GET /users/{userId}/posts`, `PATCH/DELETE /posts/{postId}`, `PUT /me/pinned-posts` | Live opt-in `posts`; maps server enum casing and nullable fields. Explore feed remains Mock because `GET /posts` is absent. |
| Minihome | `GET /users/{userId}/minihome`, `GET /minihomes?unitId&sort` | Live opt-in `minihome`; maps the response DTO. Search sends supported `sort`; unsupported local filters are applied only where response fields exist. |
| Room objects | `GET /users/{userId}/objects`, `PATCH /objects/{objectId}/post`, `PATCH /objects/{objectId}/position` | Live opt-in `objects`; post link body is `{postId}`, position body is `{x,y}` |
| Minihome likes | `POST/DELETE /users/{userId}/like` → `LikeResponse` | Live opt-in `minihome-likes` |
| Guestbook / post likes | No controller or DTO found | Mock / unavailable; no calls are made |
| Settings screen display name and image | Existing screen stores local display name and image; server profile DTO has no display-name or image URL update field | Remains local Mock preference; profile, track and privacy APIs are available separately |

The API controllers use `X-User-Id` internally, but `LoginUserFilter` discards a browser-supplied value and derives it from the Bearer JWT. The frontend never sends `X-User-Id`.

## Local setup

1. Start `boogilog-api` using its normal Spring Boot run configuration. Its local configuration uses port `8080` and context path `/api`.
2. In `boogilog-web/boogilog-web`, copy `.env.example` to `.env.local` and set:

   ```dotenv
   VITE_API_BASE_URL=http://localhost:8080/api
   VITE_API_LIVE_DOMAINS=auth,users,posts,minihome,objects,minihome-likes,academic-summary
   ```

   Leave `VITE_API_LIVE_DOMAINS` empty to keep every feature on Mock data. Only enable domains the local server has deployed.
3. Make sure the API's `FRONT_ORIGINS` includes the frontend origin (normally `http://localhost:5173`), then run `npm.cmd run dev`.
4. Use a server account to log in when `auth` is enabled. Do not put passwords, JWTs, or `JWT_SECRET` in frontend environment files.

The academic catalog/completions, recommendations, careers, guestbook, post-like interactions and unsupported settings fields remain Mock because the inspected non-roadmap server has no matching contract for them. The main dashboard academic summary uses its verified endpoint when the `academic-summary` domain is explicitly enabled.
