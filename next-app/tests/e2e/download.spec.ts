import { test, expect } from "@playwright/test";
import { mockBackend } from "./helpers/mockBackend";

test.describe("Download page", () => {
  test.beforeEach(async ({ page }) => {
    await mockBackend(page);
    await page.goto("/download");
  });

  test("Download button is disabled with no selection", async ({ page }) => {
    await expect(page.getByRole("button", { name: "Download" })).toBeDisabled();
  });

  test("single-gene selection triggers FASTA download", async ({ page }) => {
    await page.getByRole("checkbox", { name: "Select IGHV" }).check();

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download" }).click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toMatch(/Homo-sapiens_Igh_V_genomic/);
    expect(download.suggestedFilename()).toContain(".fasta");
  });

  test("multi-gene selection triggers ZIP download", async ({ page }) => {
    await page.getByRole("checkbox", { name: "Select IGHV" }).check();
    await page.getByRole("checkbox", { name: "Select IGHD" }).check();

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download" }).click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toMatch(/-fastas\.zip$/);
  });

  test("switching FASTA type to translated disables incompatible gene checkboxes", async ({
    page,
  }) => {
    await expect(
      page.getByRole("checkbox", { name: "Select IGHJ" }),
    ).toBeEnabled();

    await page.getByText("Translated sequences").click();

    await expect(
      page.getByRole("checkbox", { name: "Select IGHJ" }),
    ).toBeDisabled();
    await expect(
      page.getByRole("checkbox", { name: "Select IGHD" }),
    ).toBeDisabled();
    await expect(
      page.getByRole("checkbox", { name: "Select IGHV" }),
    ).toBeEnabled();
  });

  test("switching FASTA type clears existing selection", async ({ page }) => {
    await page.getByRole("checkbox", { name: "Select IGHV" }).check();
    await expect(page.getByRole("button", { name: "Download" })).toBeEnabled();

    await page.getByText("Translated sequences").click();

    await expect(page.getByRole("button", { name: "Download" })).toBeDisabled();
  });

  // The FASTA type used to be set only by onClick on the label text, so the
  // radio button itself, the keyboard and assistive tech all moved the visible
  // selection without changing it: incompatible genes stayed enabled and the
  // genomic data was downloaded. The tests above click the label, so they
  // missed it. These go through the other paths.
  test("clicking the radio button itself disables incompatible gene checkboxes", async ({
    page,
  }) => {
    await page
      .getByRole("radio", { name: "Select translated sequences" })
      .click();

    await expect(
      page.getByRole("checkbox", { name: "Select IGHJ" }),
    ).toBeDisabled();
    await expect(
      page.getByRole("checkbox", { name: "Select IGHD" }),
    ).toBeDisabled();
  });

  test("selecting the FASTA type with the keyboard disables incompatible gene checkboxes", async ({
    page,
  }) => {
    // A keypress sent before hydration is dropped.
    await page.waitForLoadState("networkidle");

    // Radix moves roving focus in a setTimeout after keydown, and a radio only
    // selects itself on focus while an arrow key is still held. keyboard.press()
    // sends keyup immediately, so it usually lands first and the radio is
    // focused but not selected. Hold the key the way a real keypress does.
    const arrowDownTo = async (name: string) => {
      await page.keyboard.down("ArrowDown");
      await expect(page.getByRole("radio", { name, exact: true })).toBeChecked();
      await page.keyboard.up("ArrowDown");
    };

    await page
      .getByRole("radio", { name: "Select genomic sequences", exact: true })
      .focus();
    await arrowDownTo("Select genomic sequences with flanking regions");
    await arrowDownTo("Select translated sequences");

    await expect(
      page.getByRole("checkbox", { name: "Select IGHJ" }),
    ).toBeDisabled();
    await expect(
      page.getByRole("checkbox", { name: "Select IGHD" }),
    ).toBeDisabled();
  });

  test("radio button selection determines the downloaded FASTA type", async ({
    page,
  }) => {
    await page
      .getByRole("radio", { name: "Select translated sequences" })
      .click();
    await page.getByRole("checkbox", { name: "Select IGHV" }).check();

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download" }).click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toMatch(
      /Homo-sapiens_Igh_V_translated/,
    );
  });

  test("segment checkbox selects and clears every available gene", async ({
    page,
  }) => {
    const all = page.getByRole("checkbox", { name: "Select all IGH genes" });
    const genes = ["IGHV", "IGHD", "IGHJ"].map((gene) =>
      page.getByRole("checkbox", { name: `Select ${gene}`, exact: true }),
    );

    await all.click();
    for (const gene of genes) await expect(gene).toBeChecked();

    // Unticking one gene unticks the segment but keeps the other genes.
    await genes[2].click();
    await expect(all).not.toBeChecked();
    await expect(genes[0]).toBeChecked();
    await expect(genes[1]).toBeChecked();

    // Ticking the last missing gene ticks the segment.
    await genes[2].click();
    await expect(all).toBeChecked();

    await all.click();
    for (const gene of genes) await expect(gene).not.toBeChecked();
    await expect(page.getByRole("button", { name: "Download" })).toBeDisabled();
  });

  test("segment checkbox skips genes unavailable for the FASTA type", async ({
    page,
  }) => {
    await page
      .getByRole("radio", { name: "Select translated sequences" })
      .click();
    await page.getByRole("checkbox", { name: "Select all IGH genes" }).click();

    await expect(
      page.getByRole("checkbox", { name: "Select IGHV", exact: true }),
    ).toBeChecked();
    for (const gene of ["IGHD", "IGHJ"]) {
      await expect(
        page.getByRole("checkbox", { name: `Select ${gene}`, exact: true }),
      ).not.toBeChecked();
    }
  });
});

test("prepub download combines IGH and TRG selections", async ({ page }) => {
  await mockBackend(page);
  // Registered after mockBackend, so it takes precedence.
  await page.route("**/meta/version", (route) =>
    route.fulfill({
      json: { frontendImage: "", backendImage: "", currentEnv: "prepub" },
    }),
  );
  await page.goto("/download");

  await page.getByRole("checkbox", { name: "Select IGHV", exact: true }).check();
  await page.getByRole("checkbox", { name: "Select TRGV", exact: true }).check();

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toContain("Homo-sapiens_Igh+Trg_genomic");

  // Changing the FASTA type clears both loci.
  await page.getByRole("radio", { name: "Select translated sequences" }).click();
  await expect(page.getByRole("button", { name: "Download" })).toBeDisabled();
});
