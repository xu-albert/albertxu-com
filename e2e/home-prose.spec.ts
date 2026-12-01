import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import * as jsxRuntime from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import { evaluate } from "@mdx-js/mdx";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { test, expect } from "@playwright/test";

import { proseComponents } from "../src/lib/home-prose-components";
import { useMDXComponents } from "../src/mdx-components";

// The home page's written half moved out of src/app/page.tsx into
// content/home.mdx. MDX emits bare tags, so the styling that used to be
// written on each element inline is now a shared components map -- these
// assertions are what stops that map from silently drifting away from the
// look the copy had when it was inline.

const FIXTURE_MDX_PATH = path.join(
  __dirname,
  "fixtures",
  "home-prose-mappings.mdx"
);

async function renderHomeProseFixtureHtml(): Promise<string> {
  const source = fs.readFileSync(FIXTURE_MDX_PATH, "utf-8");
  const { default: FixtureProse } = await evaluate(source, {
    ...jsxRuntime,
    useMDXComponents,
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypeSlug],
  });
  return renderToStaticMarkup(
    createElement(FixtureProse, { components: proseComponents })
  );
}

test.describe("home page prose", () => {
  test("the MDX copy renders on the home page with removed sections absent", async ({ page }) => {
    await page.goto("/");

    for (const heading of [
      "Documentation is an extension of the product.",
      "My approach",
    ]) {
      await expect(
        page.getByRole("heading", { level: 2, name: heading, exact: true })
      ).toBeVisible();
    }

    // "Why not have AI do all the writing?" section is removed
    await expect(
      page.getByRole("heading", { level: 2, name: /AI/i })
    ).toHaveCount(0);
  });

  test("the hero reflects the refreshed tagline with removed items absent", async ({ page }) => {
    await page.goto("/");

    await expect(page.getByText("Technical writer at YouTube")).toBeVisible();
    await expect(page.getByText("Technical Writer / Content Engineer")).toHaveCount(0);
    await expect(
      page.getByText("Experience writing software docs at C3 AI, AWS, and EY.")
    ).toHaveCount(0);
    await expect(page.getByText("What's new")).toHaveCount(0);
  });

  test("headings and body keep the type scale they had inline", async ({ page }) => {
    await page.goto("/");

    // text-xl / font-semibold, not the typography plugin's 1.5em / 700.
    const heading = page.getByRole("heading", { level: 2, name: "My approach" });
    await expect(heading).toHaveCSS("font-size", "20px");
    await expect(heading).toHaveCSS("font-weight", "600");

    // leading-relaxed: 1.625 x 16px.
    await expect(
      page.getByText("Great docs come from collaboration.", { exact: false })
    ).toHaveCSS("line-height", "26px");
  });

  test("hero-to-first-heading gap is tightened while subsequent h2s keep mt-14", async ({
    page,
  }) => {
    await page.goto("/");

    const hero = page.locator("section").first();
    await expect(hero).toHaveCSS("padding-bottom", "64px");

    const firstHeading = page.getByRole("heading", {
      level: 2,
      name: "Documentation is an extension of the product.",
      exact: true,
    });
    await expect(firstHeading).toHaveCSS("margin-top", "0px");

    const secondHeading = page.getByRole("heading", {
      level: 2,
      name: "My approach",
      exact: true,
    });
    await expect(secondHeading).toHaveCSS("margin-top", "56px");
  });

  test("maps a, h3, ol, code, and blockquote from compiled MDX under the live stylesheet", async ({
    page,
  }) => {
    const fixtureHtml = await renderHomeProseFixtureHtml();

    await page.goto("/");

    // Mount the rendered MDX fixture inside the home page's prose container so
    // it inherits the exact compiled stylesheet, Preflight reset, CSS variables,
    // fonts, and absence of `.prose` that content/home.mdx renders under.
    await page.evaluate((html) => {
      const proseWrapper = document.querySelector("main .animate-fade-up.delay-2");
      if (!proseWrapper) {
        throw new Error("Home page prose wrapper not found");
      }
      const host = document.createElement("div");
      host.setAttribute("data-testid", "home-prose-fixture");
      host.innerHTML = html;
      proseWrapper.replaceWith(host);
    }, fixtureHtml);

    const fixture = page.getByTestId("home-prose-fixture");

    // h3: 18px semibold sub-heading with 32px top margin
    const subheading = fixture.getByRole("heading", {
      level: 3,
      name: "Fixture sub-heading",
      exact: true,
    });
    await expect(subheading).toBeVisible();
    await expect(subheading).toHaveCSS("margin-top", "32px");
    await expect(subheading).toHaveCSS("font-size", "18px");
    await expect(subheading).toHaveCSS("font-weight", "600");

    // a: underlined link with 2px offset that shifts to muted color on hover
    const link = fixture.getByRole("link", {
      name: "fixture link",
      exact: true,
    });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", "https://example.com");
    await expect(link).toHaveCSS("text-decoration-line", "underline");
    await expect(link).toHaveCSS("text-underline-offset", "2px");
    await expect(link).toHaveCSS("color", "rgb(43, 37, 34)");
    await link.hover();
    await expect(link).toHaveCSS("color", "rgb(107, 96, 88)");

    // ol: decimal-numbered list with 16px top margin, 20px indent, and 12px item spacing
    const orderedList = fixture.locator("ol");
    await expect(orderedList).toBeVisible();
    await expect(orderedList.locator("li")).toHaveCount(2);
    await expect(orderedList).toHaveCSS("margin-top", "16px");
    await expect(orderedList).toHaveCSS("list-style-type", "decimal");
    await expect(orderedList).toHaveCSS("padding-left", "20px");
    const firstItem = orderedList.locator("li").nth(0);
    const secondItem = orderedList.locator("li").nth(1);
    const listGap = await orderedList.evaluate((ol) => {
      const items = ol.querySelectorAll("li");
      const firstBox = items[0].getBoundingClientRect();
      const secondBox = items[1].getBoundingClientRect();
      return Math.round(secondBox.top - firstBox.bottom);
    });
    expect(listGap).toBe(12);
    await expect(firstItem).toHaveText("First fixture item");
    await expect(secondItem).toHaveText("Second fixture item");

    // code (inline): rounded soft-accent monospace pill at 0.9em
    const paragraph = fixture.locator("p").first();
    const inlineCode = paragraph.locator("code");
    await expect(inlineCode).toBeVisible();
    await expect(inlineCode).toHaveText("inlineCode()");
    await expect(inlineCode).toHaveCSS("border-radius", "4px");
    await expect(inlineCode).toHaveCSS(
      "background-color",
      "rgba(181, 97, 63, 0.12)"
    );
    await expect(inlineCode).toHaveCSS("padding-left", "6px");
    await expect(inlineCode).toHaveCSS("padding-right", "6px");
    await expect(inlineCode).toHaveCSS("padding-top", "2px");
    await expect(inlineCode).toHaveCSS("padding-bottom", "2px");
    await expect(inlineCode).toHaveCSS("font-size", "14.4px");
    const [bodyFont, inlineCodeFont] = await Promise.all([
      paragraph.evaluate((el) => getComputedStyle(el).fontFamily),
      inlineCode.evaluate((el) => getComputedStyle(el).fontFamily),
    ]);
    expect(inlineCodeFont).not.toBe(bodyFont);
    expect(inlineCodeFont).toMatch(/Geist Mono|monospace/i);

    // code (inside fenced pre): drops the inline pill background and padding
    const fencedPre = fixture.locator("pre");
    const fencedCode = fencedPre.locator("> code");
    await expect(fencedPre).toBeVisible();
    await expect(fencedPre).toHaveCSS("background-color", "rgb(221, 211, 199)");
    await expect(fencedCode).toBeVisible();
    await expect(fencedCode).toContainText("fencedCode()");
    await expect(fencedCode).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(fencedCode).toHaveCSS("padding-top", "0px");
    await expect(fencedCode).toHaveCSS("padding-right", "0px");
    await expect(fencedCode).toHaveCSS("padding-bottom", "0px");
    await expect(fencedCode).toHaveCSS("padding-left", "0px");
    await expect(fencedCode).toHaveCSS("font-size", "12.6px");

    // blockquote: upright aside with 4px accent left rule and 16px left padding
    const blockquote = fixture.locator("blockquote");
    await expect(blockquote).toBeVisible();
    await expect(blockquote).toContainText("Fixture aside note.");
    await expect(blockquote).toHaveCSS("margin-top", "16px");
    await expect(blockquote).toHaveCSS("border-left-width", "4px");
    await expect(blockquote).toHaveCSS("border-left-style", "solid");
    await expect(blockquote).toHaveCSS("border-left-color", "rgb(181, 97, 63)");
    await expect(blockquote).toHaveCSS("padding-left", "16px");
    await expect(blockquote).toHaveCSS("font-style", "normal");
  });
});
