import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/app");
  await page.evaluate(() => {
    localStorage.clear();
  });
});

test("home renders a calm song search flow", async ({ page }) => {
  await page.goto("/app");

  await expect(page).toHaveTitle(/Vandana/);
  await expect(page.getByPlaceholder("Search songs, lyrics...").first()).toBeVisible();
  await expect(page.getByRole("button", { name: "All", exact: true })).toBeVisible();
  await expect(page.getByText(/^Aa Prabhu Yeshu Aa$/i).first()).toBeVisible();
  await expect(page.getByRole("link", { name: /Home/ })).toBeVisible();
});

test("search finds close spellings without extra homepage filters", async ({ page }) => {
  await page.goto("/app");

  await page.getByPlaceholder("Search songs, lyrics...").first().fill("Aag Meen");

  await expect(page.getByText("Aag Mein Ek Aur")).toBeVisible();
  await expect(page.getByText("All artists")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Hinglish" })).toHaveCount(0);
});

test("song can be opened, favourited, and found in favourites", async ({ page }) => {
  await page.goto("/app");
  await page.getByRole("link", { name: /Aa Prabhu Yeshu Aa/i }).first().click();

  await expect(page.getByRole("link", { name: "Present" })).toBeVisible();
  await page.getByRole("button", { name: "Add to favourites" }).click();
  await expect(page.getByRole("button", { name: "Remove from favourites" })).toBeVisible();
  await page.goto("/favourites");

  await expect(page.getByText(/^Aa Prabhu Yeshu Aa$/i).first()).toBeVisible();
});

test("setlist can queue a song and expose present flow", async ({ page }) => {
  // Setlist is an opt-in feature flag (Settings → Setlist)
  await page.goto("/app");
  await page.evaluate(() => {
    localStorage.setItem("vandana-setlist-enabled", "true");
  });
  await page.reload();

  await page.getByRole("button", { name: /Add Aa Prabhu Yeshu Aa to setlist/i }).click();
  await page.getByRole("link", { name: /Setlist/ }).click();

  await expect(page.getByRole("link", { name: "Present setlist" })).toBeVisible();
  await expect(page.getByText(/^Aa Prabhu Yeshu Aa$/i).first()).toBeVisible();
});

test("settings theme control switches to light and offers auto", async ({ page }) => {
  await page.goto("/settings");

  await expect(page.getByRole("radio", { name: "Auto" })).toBeVisible();
  await page.getByRole("radio", { name: "Light" }).click();

  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.getByRole("radio", { name: "Light" })).toHaveAttribute("aria-checked", "true");
});

test("present mode opens and keeps core controls available", async ({ page }) => {
  await page.goto("/present/aa-prabhu-yeshu-aa");

  await expect(page.getByText(/^Aa Prabhu Yeshu Aa$/i).first()).toBeVisible();
  await expect(page.getByRole("link", { name: /Exit/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Start auto-scroll" })).toBeVisible();
});

test("share menu offers link and image options", async ({ page }) => {
  await page.goto("/song/aa-prabhu-yeshu-aa");

  await page.getByRole("button", { name: "Share song" }).click();

  await expect(page.getByRole("menuitem", { name: "Share link" })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: "Share as image" })).toBeVisible();
});

test("report-a-mistake link is a prefilled email", async ({ page }) => {
  await page.goto("/song/aa-prabhu-yeshu-aa");

  const report = page.getByRole("link", { name: /Spotted a lyric mistake/i });
  const href = await report.getAttribute("href");

  expect(href).toContain("mailto:gaurav@thealgothrim.com");
  expect(href).toContain(encodeURIComponent("Lyric correction: Aa Prabhu Yeshu Aa"));
});

test("song sections keep worship order", async ({ page }) => {
  await page.goto("/song/deewana-main-yeshu-ka");
  await expect(page.locator(".section-label").first()).toBeVisible();

  let labels = await page.locator(".section-label").allTextContents();

  expect(labels.slice(0, 5)).toEqual([
    "Pre Chorus",
    "Chorus",
    "Verse 1",
    "Verse 2",
    "Bridge",
  ]);

  await page.goto("/song/chattan");
  await expect(page.getByText("Chattan", { exact: true }).first()).toBeVisible();

  labels = await page.locator(".section-label").allTextContents();

  expect(labels.slice(0, 8)).toEqual([
    "Verse 1",
    "Pre Chorus",
    "Chorus",
    "Verse 2",
    "Pre Chorus 2",
    "Chorus 2",
    "Rap",
    "Bridge",
  ]);

  await page.goto("/song/rehaai");
  await expect(page.getByText("Rehaai", { exact: true }).first()).toBeVisible();

  labels = await page.locator(".section-label").allTextContents();

  expect(labels.slice(0, 5)).toEqual([
    "Intro",
    "Pre Chorus",
    "Chorus",
    "Verse 2",
    "Verse 3",
  ]);
});

test("auto-scroll moves the lyrics and a hand scroll stops it", async ({ page }) => {
  await page.goto("/present/chattan");
  await page.getByRole("button", { name: "Start auto-scroll" }).click();

  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(30);
  await page.mouse.wheel(0, 50);
  await expect(page.getByRole("button", { name: "Start auto-scroll" })).toHaveCount(1);
});

test("clearing the setlist can be undone", async ({ page }) => {
  await page.evaluate(() => {
    localStorage.setItem("vandana-setlist-enabled", "true");
    localStorage.setItem("vandana-setlist", JSON.stringify(["chattan", "rehaai"]));
  });
  await page.goto("/setlist");

  await page.getByRole("button", { name: "Clear setlist" }).click();
  await expect(page.getByText("Setlist cleared")).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();

  await expect(page.getByText("Chattan", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("Rehaai", { exact: true }).first()).toBeVisible();
});

test("settings still show the saved choices after a reload", async ({ page }) => {
  await page.goto("/settings");
  await page.getByRole("radio", { name: "Light" }).click();
  await page.getByRole("button", { name: /Large text/ }).click();
  await page.getByRole("radiogroup", { name: "Default Lyrics Language" }).getByRole("radio", { name: "Hindi" }).click();
  await page.reload();

  await expect(page.getByRole("radio", { name: "Light" })).toHaveAttribute("aria-checked", "true");
  await expect(page.getByRole("button", { name: /Large text/ })).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByRole("radiogroup", { name: "Default Lyrics Language" }).getByRole("radio", { name: "Hindi" }),
  ).toHaveAttribute("aria-checked", "true");
});

test("the first visit is not reloaded by the service worker", async ({ page }) => {
  await page.goto("/app");
  await page.evaluate(() => {
    (window as unknown as { stayed: boolean }).stayed = true;
  });
  await page.waitForTimeout(3000);

  expect(await page.evaluate(() => (window as unknown as { stayed?: boolean }).stayed)).toBe(true);
});

test("opening the app does not write empty lists over saved ones", async ({ page }) => {
  await page.goto("/app");
  await expect(page.getByText(/^Aa Prabhu Yeshu Aa$/i).first()).toBeVisible();
  await page.waitForTimeout(500);

  const saved = await page.evaluate(() => [
    localStorage.getItem("vandana-setlist"),
    localStorage.getItem("vandana-favourites"),
  ]);
  expect(saved).toEqual([null, null]);

  // Favourites carried over from the old address then have an empty place to land.
  const moved = encodeURIComponent(JSON.stringify({ "vandana-favourites": '["chattan"]' }));
  await page.goto("/setlist");
  await page.goto(`/favourites#move=${moved}`);
  await expect(page.getByText("Chattan", { exact: true }).first()).toBeVisible();
  expect(new URL(page.url()).hash).toBe("");
});
