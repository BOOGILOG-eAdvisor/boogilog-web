import test, { afterEach } from "node:test";
import assert from "node:assert/strict";
import { buildApiUrl, apiRequest, isLiveApi } from "../src/api/request.ts";
import { storeAuthSession, clearAuthSession } from "../src/api/authToken.ts";
import { mapMeDto, mapMinihomeCard, mapPostDto } from "../src/api/contractMappers.ts";
import { matchesMinihomeNameAndTrack } from "../src/api/contractMappers.ts";
import { getGrantedObjectNotice } from "../src/api/presentationMappers.ts";
import { formatAcademicValue } from "../src/pages/mainPage/academicSummaryFormat.ts";

const storage = new Map();
const originalFetch = globalThis.fetch;
globalThis.localStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: (key) => storage.delete(key),
};
const dispatchedEvents = [];
globalThis.window = { dispatchEvent: (event) => dispatchedEvents.push(event.type) };

afterEach(() => {
  clearAuthSession();
  globalThis.fetch = originalFetch;
  dispatchedEvents.length = 0;
});

test("API URL joins the /api context path once", () => {
  assert.equal(buildApiUrl("http://localhost:8080/api/", "/me"), "http://localhost:8080/api/me");
  assert.equal(buildApiUrl("https://api.example.test", "/api/me"), "https://api.example.test/api/me");
});

test("live domains stay Mock by default and require an explicit supported opt-in", () => {
  assert.equal(isLiveApi("users"), false);
  assert.equal(isLiveApi("program-alerts"), false);
});

test("maps nullable /me fields and the actual track fields", () => {
  assert.deepEqual(mapMeDto({
    userId: 12, displayName: null, currentGrade: null, track1: "T038", track2: null,
    avatarKey: "MALE", visibility: "HOMEPAGE", profileCompleted: false,
  }), {
    id: 12, nickname: "", grade: null, tracks: ["T038"], privacy: "HOMEPAGE", profileComplete: false,
  });
});

test("maps the backend minihome card names without inventing presentation values", () => {
  assert.deepEqual(mapMinihomeCard({
    userId: 7, displayName: "Mina", currentGrade: null, track1: "T038", track2: null,
    bio: null, avatarKey: null, canFork: false, likeCount: 3, totalVisits: 18,
    postCount: 2, lastPostAt: null,
  }), {
    id: 7, name: "Mina", grade: null, track1: "T038", track2: null, bio: null,
    avatarKey: null, canFork: false, likeCount: 3, totalVisitors: 18, postCount: 2, lastPostAt: null,
  });
});

test("maps PostResponse enum casing and nullable fields", () => {
  const post = mapPostDto({
    id: 3, userId: 9, category: "CLASS", categoryLabel: "Course", title: "Project",
    content: "Notes", achieved: false, visibility: "PRIVATE", myRole: null,
    resultUrl: null, learned: null, aiSummary: null, createdAt: "2026-12-27T12:00:00",
  });
  assert.equal(post.visibility, "private");
  assert.equal("myRole" in post, false);
  assert.equal("resultUrl" in post, false);
  assert.equal("learned" in post, false);
  assert.equal(post.myRole, undefined);
  assert.equal(post.resultUrl, undefined);
  assert.equal(post.learned, undefined);
});

test("shows a reward only when the server returned a granted object label", () => {
  assert.equal(getGrantedObjectNotice(null), null);
  assert.equal(getGrantedObjectNotice({ id: 22, type: "TROPHY", typeLabel: "트로피", postId: 3, postTitle: "Contest", x: 5, y: 7 }), "🎁 트로피를 받았어요!");
  assert.equal(getGrantedObjectNotice({ id: 23, type: "LAPTOP", typeLabel: "노트북", postId: 4, postTitle: "Project", x: null, y: null }), "🎁 노트북을 받았어요!");
});

test("mini-home search matches names and tracks, never student numbers", () => {
  assert.equal(matchesMinihomeNameAndTrack("Mina", ["T038", "Web Engineering"], "web"), true);
  assert.equal(matchesMinihomeNameAndTrack("Mina", ["T038"], "20201234"), false);
  assert.equal(matchesMinihomeNameAndTrack("Mina", ["T038"], "mina", "T038"), true);
  assert.equal(matchesMinihomeNameAndTrack("Mina", ["T038"], "mina", "T039"), false);
});

test("nullable academic summary values render as unknown, not zero", () => {
  assert.equal(formatAcademicValue(null), "Not verified");
  assert.equal(formatAcademicValue(undefined), "Not verified");
  assert.equal(formatAcademicValue(0), "0");
  assert.equal(formatAcademicValue(3.5, 2), "3.50");
});

test("sends only Bearer auth and surfaces server failures without a Mock success", async () => {
  storeAuthSession("jwt-value", "live");
  let requestUrl;
  let requestHeaders;
  globalThis.fetch = async (url, options) => {
    requestUrl = url;
    requestHeaders = new Headers(options.headers);
    return new Response(JSON.stringify({ message: "server failed" }), { status: 500 });
  };

  await assert.rejects(apiRequest("/posts", { method: "GET" }), /server failed/);
  assert.equal(requestUrl, "http://localhost:8080/api/posts");
  assert.equal(requestHeaders.get("Authorization"), "Bearer jwt-value");
  assert.equal(requestHeaders.has("X-User-Id"), false);
});

test("401 clears the session and dispatches the existing expiration event", async () => {
  storeAuthSession("expired", "live");
  globalThis.fetch = async () => new Response(JSON.stringify({ message: "expired" }), { status: 401 });

  await assert.rejects(apiRequest("/me"), /expired/);
  assert.equal(localStorage.getItem("boogilog.auth-session.v1"), null);
  assert.deepEqual(dispatchedEvents, ["boogilog:auth-expired"]);
});
