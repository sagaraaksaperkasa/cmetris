import { expect, test } from "@playwright/test";

const viewports = [
  { name: "phone", width: 375, height: 667, mode: "sheet" },
  { name: "tablet portrait", width: 768, height: 1024, mode: "floating" },
] as const;

for (const viewport of viewports) {
  test(`${viewport.name} chat layout stays usable`, async ({ page }) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await page.goto("/");

    const metaViewport = page.locator('meta[name="viewport"]');
    const viewportContent = await metaViewport.getAttribute("content");
    expect(viewportContent).not.toContain("maximum-scale");
    expect(viewportContent).not.toContain("user-scalable=no");

    await page.getByRole("button", { name: "Tanya AI Interior" }).click();
    const panel = page.getByRole("dialog", { name: "Asisten C.METRIS" });
    await expect(panel).toBeVisible();
    await expect(panel).toHaveClass(new RegExp(viewport.mode === "sheet" ? "sheetPanel" : "desktopPanel"));

    const launcher = page.locator('div[class*="launcher"][data-open]');
    if (viewport.mode === "sheet") {
      await expect(launcher).toBeHidden();
    } else {
      await expect(launcher).toBeVisible();
    }

    const input = panel.getByRole("textbox", { name: "Ceritakan kebutuhan ruang Anda..." });
    const send = panel.getByRole("button", { name: "Kirim pesan" });
    await expect(input).toBeFocused();
    expect(Number.parseFloat(await input.evaluate((element) => getComputedStyle(element).fontSize))).toBeGreaterThanOrEqual(16);

    await input.fill("Permintaan proyek panjang untuk menguji posisi input. ".repeat(8));
    for (const control of [input, send]) {
      const box = await control.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.y).toBeGreaterThanOrEqual(0);
      expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height);
      const pointIsInside = await control.evaluate((element) => {
        const box = element.getBoundingClientRect();
        const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
        return Boolean(hit && (hit === element || element.contains(hit)));
      });
      expect(pointIsInside).toBe(true);
    }

    if (viewport.mode === "floating") {
      const panelBox = await panel.boundingBox();
      const launcherBox = await launcher.boundingBox();
      expect(panelBox).not.toBeNull();
      expect(launcherBox).not.toBeNull();
      expect(panelBox!.y + panelBox!.height).toBeLessThan(launcherBox!.y);
    }
  });
}

test("chat sheet follows a shrinking viewport and keeps the composer visible", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");
  await page.getByRole("button", { name: "Tanya AI Interior" }).click();

  const panel = page.getByRole("dialog", { name: "Asisten C.METRIS" });
  const input = panel.getByRole("textbox", { name: "Ceritakan kebutuhan ruang Anda..." });
  const send = panel.getByRole("button", { name: "Kirim pesan" });
  await input.fill("Pesan panjang saat keyboard tampil. ".repeat(8));
  await page.setViewportSize({ width: 375, height: 300 });
  await expect
    .poll(() =>
      panel.evaluate((element) => {
        const gutter = Number.parseFloat(
          getComputedStyle(element).getPropertyValue("--chat-wide-gutter"),
        );
        return element.getBoundingClientRect().height + gutter * 2;
      }),
    )
    .toBe(300);

  for (const control of [input, send]) {
    const box = await control.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(
      box!.y + box!.height,
      `${await control.getAttribute("aria-label")} should remain inside the resized viewport`,
    ).toBeLessThanOrEqual(300);
  }
  await expect(page.locator('div[class*="launcher"][data-open]')).toBeHidden();
});

for (const width of [320, 375, 408, 768]) {
  test(`chat panel keeps its token gutter at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1024 });
    await page.goto("/");
    await page.getByRole("button", { name: "Tanya AI Interior" }).click();

    const panel = page.getByRole("dialog", { name: "Asisten C.METRIS" });
    await expect(panel).toBeVisible();
    const measured = await panel.evaluate((element) => {
      const box = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      const gutter = Number.parseFloat(
        style.getPropertyValue(
          window.innerWidth < 360 ? "--chat-narrow-gutter" : "--chat-wide-gutter",
        ),
      );
      return {
        left: box.left,
        top: box.top,
        right: window.innerWidth - box.right,
        bottom: window.innerHeight - box.bottom,
        gutter,
      };
    });

    expect(measured.left).toBeGreaterThanOrEqual(measured.gutter);
    expect(measured.top).toBeGreaterThanOrEqual(measured.gutter);
    expect(measured.right).toBeGreaterThanOrEqual(measured.gutter);
    expect(measured.bottom).toBeGreaterThanOrEqual(measured.gutter);
  });
}

test("WebKit opens chat and displays a streamed response", async ({ page, browserName }) => {
  test.skip(browserName !== "webkit", "This smoke test targets the reported Safari/WebKit failure.");
  await page.addInitScript(() => {
    const nativeFetch = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      if (typeof input === "string" && input === "/api/chat") {
        const encoder = new TextEncoder();
        return new Response(
          new ReadableStream({
            async start(controller) {
              controller.enqueue(encoder.encode("Jawaban "));
              await new Promise((resolve) => window.setTimeout(resolve, 120));
              controller.enqueue(encoder.encode("bertahap berhasil."));
              controller.close();
            },
          }),
          { headers: { "Content-Type": "text/plain; charset=utf-8" } },
        );
      }

      return nativeFetch(input, init);
    };
  });

  await page.goto("/");
  await page.getByRole("button", { name: "Tanya AI Interior" }).click();
  const panel = page.getByRole("dialog", { name: "Asisten C.METRIS" });
  await expect(panel).toBeVisible();
  await panel.getByRole("textbox", { name: "Ceritakan kebutuhan ruang Anda..." }).fill("Uji streaming");
  await panel.getByRole("button", { name: "Kirim pesan" }).click();
  const streamedResponse = panel.locator('[class*="markdownParagraph"]').filter({ hasText: "Jawaban" });
  await expect(streamedResponse).toBeVisible();
  await expect(streamedResponse).toContainText("Jawaban bertahap berhasil.");
});

test("professional room concept suggestion sends its full design brief", async ({ page }) => {
  let submittedMessages: Array<{ role: string; content: string }> = [];
  await page.route("**/api/chat", async (route) => {
    const body = route.request().postDataJSON() as {
      messages: Array<{ role: string; content: string }>;
    };
    submittedMessages = body.messages;
    await route.fulfill({
      status: 200,
      contentType: "text/plain; charset=utf-8",
      body: "Konsep: Japandi yang fungsional untuk ruang keluarga.",
    });
  });

  await page.goto("/");
  await page.getByRole("button", { name: "Tanya AI Interior" }).click();
  const panel = page.getByRole("dialog", { name: "Asisten C.METRIS" });
  await expect(panel).toBeVisible();
  await panel.getByRole("button", { name: "Konsep ruang keluarga 4 × 5 m" }).click();
  await expect(
    panel.locator('[class*="markdownParagraph"]').filter({ hasText: "Konsep: Japandi" }),
  ).toContainText("Konsep: Japandi yang fungsional");
  const submittedPrompt = submittedMessages[submittedMessages.length - 1];
  expect(submittedPrompt).toMatchObject({
    role: "user",
    content: expect.stringContaining("ukuran 4 × 5 m"),
  });
  expect(submittedPrompt?.content).toContain("tata ruang");
});

test("accepts and sends messages longer than 500 characters", async ({ page }) => {
  let submittedMessages: Array<{ role: string; content: string }> = [];
  await page.route("**/api/chat", async (route) => {
    const body = route.request().postDataJSON() as {
      messages: Array<{ role: string; content: string }>;
    };
    submittedMessages = body.messages;
    await route.fulfill({
      status: 200,
      contentType: "text/plain; charset=utf-8",
      body: "Pesan panjang diterima.",
    });
  });

  await page.goto("/");
  await page.getByRole("button", { name: "Tanya AI Interior" }).click();
  const panel = page.getByRole("dialog", { name: "Asisten C.METRIS" });
  const input = panel.getByRole("textbox", { name: "Ceritakan kebutuhan ruang Anda..." });
  const longMessage = "Saya ingin berkonsultasi tentang desain interior. ".repeat(14);

  await input.fill(longMessage);
  await expect(input).toHaveValue(longMessage);
  await panel.getByRole("button", { name: "Kirim pesan" }).click();
  await expect(
    panel.locator('[class*="markdownParagraph"]').filter({ hasText: "Pesan panjang diterima." }),
  ).toBeVisible();
  expect(submittedMessages[submittedMessages.length - 1]?.content).toBe(longMessage.trim());
});

test("formats Markdown assistant answers and keeps comparison tables in a scroll wrapper", async ({ page }) => {
  await page.route("**/api/chat", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "text/plain; charset=utf-8",
      body: [
        "**Konsep Interior Ruang Keluarga 4 × 5 m – Gaya Japandi**",
        "",
        "> Japandi memadukan kesederhanaan dan nuansa hangat.<br />Pilih warna netral.",
        "",
        "---",
        "",
        "### Ide Tata Ruang",
        "",
        "| Area | Penempatan & Fungsi | Tips |",
        "|------|---------------------|------|",
        "| Area bersantai | Sofa menghadap dinding utama. | Sisakan jalur sirkulasi. |",
        "| Penyimpanan | Rak di dinding samping. | Pilih warna kayu natural. |",
        "",
        "- Gunakan palet warna netral.",
        "- **Karakter**",
        ": perpaduan gaya natural.",
        "• **Material**",
        ": kayu terang dan tekstil natural.",
        "- **Ruang Penyimpanan:**",
        "",
        ": rak built-in di dinding belakang sofa.",
        "- **Zona:**",
        ":",
        "  - Area bersilaturahmi.",
        "- **Kabinet atas & bawah**",
        "",
        "",
        "",
        "： Rp18–24 juta (termasuk desain 3D).",
        "- Maksimalkan cahaya alami.",
      ].join("\n"),
    });
  });

  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByRole("button", { name: "Tanya AI Interior" }).click();
  const panel = page.getByRole("dialog", { name: "Asisten C.METRIS" });
  await panel.getByRole("textbox", { name: "Ceritakan kebutuhan ruang Anda..." }).fill("Bantu tata ruang keluarga.");
  await panel.getByRole("button", { name: "Kirim pesan" }).click();

  const renderedAnswer = panel.locator('[class*="formattedMessage"]').last();
  await expect(renderedAnswer).toContainText("Konsep Interior Ruang Keluarga");
  expect(
    await renderedAnswer.evaluate((element) => getComputedStyle(element).fontFamily),
  ).toContain("Instrument");
  await expect(renderedAnswer).toContainText("Japandi memadukan");
  await expect(renderedAnswer).toContainText("Pilih warna netral.");
  await expect(renderedAnswer).not.toContainText("<br");
  expect(await renderedAnswer.innerText()).toContain(
    "nuansa hangat.\nPilih warna netral.",
  );
  await expect(
    renderedAnswer.locator(".ant-table-tbody > tr:not(.ant-table-measure-row)"),
  ).toHaveCount(2);
  await expect(renderedAnswer.locator('[class*="markdownTableWrap"]')).toBeVisible();
  await expect(renderedAnswer).toContainText("Gunakan palet warna netral.");
  await expect(renderedAnswer).toContainText("Karakter: perpaduan gaya natural.");
  await expect(renderedAnswer).toContainText("Material: kayu terang dan tekstil natural.");
  await expect(renderedAnswer).toContainText("Ruang Penyimpanan: rak built-in di dinding belakang sofa.");
  await expect(renderedAnswer).toContainText("Zona:");
  await expect(renderedAnswer).toContainText("Area bersilaturahmi.");
  await expect(renderedAnswer).toContainText("Kabinet atas & bawah: Rp18–24 juta (termasuk desain 3D).");
  expect(await renderedAnswer.innerText()).not.toContain("\n: perpaduan gaya natural.");
  expect(await renderedAnswer.innerText()).not.toContain("\n: kayu terang dan tekstil natural.");
  expect(await renderedAnswer.innerText()).not.toContain("\n: rak built-in di dinding belakang sofa.");
  expect(await renderedAnswer.innerText()).not.toContain("\n： Rp18–24 juta");
  expect(await renderedAnswer.innerText()).not.toContain("\n:");
  await expect(renderedAnswer).not.toContainText("| Area |");
  await expect(renderedAnswer).not.toContainText("###");
});

test("development Markdown fixtures stay contained and render unsafe content inert", async ({ page }) => {
  test.skip(
    process.env.E2E_DEV_SERVER !== "1",
    "This route is intentionally unavailable outside the development server.",
  );
  const externalRequests: string[] = [];
  let dialogCount = 0;
  page.on("dialog", async (dialog) => {
    dialogCount += 1;
    await dialog.dismiss();
  });
  page.on("request", (request) => {
    if (request.url().startsWith("https://contoh.invalid/")) {
      externalRequests.push(request.url());
    }
  });

  for (const width of [320, 375, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/dev/chat-markdown");

    await expect(page.getByText("Area Tamu", { exact: true })).toBeVisible();
    await expect(page.locator(".ant-table-tbody > tr:not(.ant-table-measure-row)").first()).toBeVisible();
    await expect(page.getByText("Jawaban bertahap dengan", { exact: false })).toBeVisible();
    await expect(page.locator('[class*="formattedMessage"]').nth(5)).not.toContainText("**");
    await expect(page.locator('a[href^="javascript:"]')).toHaveCount(0);
    await expect(page.locator('[class*="formattedMessage"] script')).toHaveCount(0);
    await expect(page.locator('[class*="formattedMessage"] img')).toHaveCount(0);
    await expect(page.getByText("<script>alert(1)</script>", { exact: false })).toBeVisible();
    await expect(page.getByRole("link", { name: "situs eksternal" })).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );
    await expect(page.getByRole("link", { name: "situs eksternal" })).toHaveAttribute(
      "target",
      "_blank",
    );
    await expect(page.getByRole("link", { name: "layanan internal" })).toHaveAttribute(
      "href",
      "/kontak",
    );
    expect(dialogCount).toBe(0);
    const tableHasInternalOverflow = await page
      .locator('[class*="markdownTableWrap"]')
      .evaluateAll((wrappers) =>
        wrappers.some((wrapper) => wrapper.scrollWidth > wrapper.clientWidth),
      );
    if (width <= 375) {
      expect(tableHasInternalOverflow).toBe(true);
    }
    const listDepths = await page
      .locator('[class*="markdownListItem"]')
      .evaluateAll((items) => [...new Set(items.map((item) => item.getAttribute("data-depth")))]);
    expect(listDepths.length).toBeLessThanOrEqual(2);

    const dimensions = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
    expect(externalRequests).toEqual([]);
  }
});

test("development Markdown fixtures are not served in production", async ({ page }) => {
  const response = await page.goto("/dev/chat-markdown");
  expect(response?.status()).toBe(404);
});

test("chat pauses auto-scroll when the reader moves up and offers the latest-message button", async ({ page }) => {
  await page.addInitScript(() => {
    const nativeFetch = window.fetch.bind(window);
    window.fetch = async (input, init) => {
      if (typeof input === "string" && input === "/api/chat") {
        const encoder = new TextEncoder();
        const answer = [
          "### Jawaban",
          ...Array.from(
            { length: 18 },
            (_, index) => `Paragraf ${index + 1}: rekomendasi tata ruang untuk keluarga.`,
          ),
        ].join("\n\n");
        return new Response(
          new ReadableStream({
            async start(controller) {
              controller.enqueue(encoder.encode(answer));
              await new Promise((resolve) => window.setTimeout(resolve, 600));
              controller.enqueue(encoder.encode("\n\nJawaban selesai."));
              controller.close();
            },
          }),
          { headers: { "Content-Type": "text/plain; charset=utf-8" } },
        );
      }

      return nativeFetch(input, init);
    };
  });

  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.getByRole("button", { name: "Tanya AI Interior" }).click();
  const panel = page.getByRole("dialog", { name: "Asisten C.METRIS" });
  await panel.getByRole("textbox", { name: "Ceritakan kebutuhan ruang Anda..." }).fill("Uji scroll");
  await panel.getByRole("button", { name: "Kirim pesan" }).click();

  const messages = panel.locator('[class*="messages"]');
  await expect(messages).toHaveAttribute("aria-busy", "true");
  await messages.evaluate((element) => {
    element.scrollTop = 0;
    element.dispatchEvent(new Event("scroll"));
  });
  await expect(panel.getByRole("button", { name: "Ke pesan terbaru" })).toBeVisible();
  await expect(panel.locator('[class*="formattedMessage"]').last()).toContainText("Jawaban selesai.");
  await expect
    .poll(() => messages.evaluate((element) => element.scrollTop))
    .toBeLessThan(2);
  await panel.getByRole("button", { name: "Ke pesan terbaru" }).click();
  await expect
    .poll(() =>
      messages.evaluate(
        (element) => element.scrollHeight - element.scrollTop - element.clientHeight,
      ),
    )
    .toBeLessThan(80);
});

for (const width of [320, 375, 768, 1024, 1366]) {
  test(`prevents horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({
      width,
      height: width >= 768 ? 1024 : 667,
    });
    await page.goto("/");
    const dimensions = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
  });
}

test("contact form controls use a non-zooming text size", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/");
  const fontSizes = await page.locator("#kontak").evaluate((section) =>
    Array.from(
      section.querySelectorAll("input, textarea, .ant-select-selector, .ant-select-input"),
    ).map((element) => Number.parseFloat(getComputedStyle(element).fontSize)),
  );

  expect(fontSizes.length).toBeGreaterThan(0);
  expect(fontSizes.every((fontSize) => fontSize >= 16)).toBe(true);
});

test("disables iOS telephone auto-detection that can mutate hydrated contact text", async ({ page }) => {
  await page.goto("/#kontak");

  await expect(page.locator('meta[name="format-detection"]')).toHaveAttribute(
    "content",
    "telephone=no",
  );
});

for (const width of [320, 375, 768, 1024]) {
  test(`contact form and chat bubble spacing fit ${width}px viewports`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/#kontak");

    const formCard = page.locator("#kontak .ant-card");
    const expectedPadding = await page.evaluate(() =>
      Number.parseFloat(
        getComputedStyle(document.body).getPropertyValue(
          window.innerWidth < 768 ? "--design-mobile-margin" : "--design-page-margin",
        ),
      ),
    );
    await expect
      .poll(async () => {
        const box = await formCard.boundingBox();
        return box ? Math.round(box.width) : 0;
      })
      .toBe(width - expectedPadding * 2);
    const cardBox = await formCard.boundingBox();
    expect(cardBox).not.toBeNull();
    expect(cardBox!.x).toBe(expectedPadding);
    expect(cardBox!.width).toBe(width - expectedPadding * 2);

    const contactSection = page.locator("#kontak");
    const contactTitleBox = await page.locator("#contact-title").boundingBox();
    const contactSectionBox = await contactSection.boundingBox();
    expect(contactTitleBox).not.toBeNull();
    expect(contactSectionBox).not.toBeNull();
    const actualPadding = contactTitleBox!.x - contactSectionBox!.x;
    expect(actualPadding).toBeGreaterThanOrEqual(expectedPadding);

    await page.getByRole("button", { name: "Tanya AI Interior" }).click();
    const panel = page.getByRole("dialog", { name: "Asisten C.METRIS" });
    const bubble = panel.locator('[class*="messageBubble"]').first();
    const padding = await bubble.evaluate((element) => {
      const style = getComputedStyle(element);
      const tokenPadding = Number.parseFloat(
        getComputedStyle(document.body).getPropertyValue("--design-gap-medium"),
      );
      return {
        tokenPadding,
        sides: [
          Number.parseFloat(style.paddingTop),
          Number.parseFloat(style.paddingRight),
          Number.parseFloat(style.paddingBottom),
          Number.parseFloat(style.paddingLeft),
        ],
      };
    });

    expect(padding.sides.every((value) => value >= padding.tokenPadding)).toBe(true);
  });
}

for (const width of [320, 375, 768, 1024, 1366]) {
  test(`all sections use balanced side padding at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");

    const expectedPadding = await page.evaluate(() =>
      Number.parseFloat(
        getComputedStyle(document.body).getPropertyValue(
          window.innerWidth < 768 ? "--design-mobile-margin" : "--design-page-margin",
        ),
      ),
    );
    const sectionIds = ["beranda", "portofolio", "layanan", "tentang", "faq", "kontak"];
    const paddings = await page.evaluate((ids) =>
      ids.map((id) => {
        const section = document.getElementById(id);
        if (!section) return null;
        const style = getComputedStyle(section);
        return {
          left: Number.parseFloat(style.paddingLeft),
          right: Number.parseFloat(style.paddingRight),
        };
      }),
    sectionIds);

    expect(paddings.every((padding) =>
      padding !== null &&
      padding.left === expectedPadding &&
      padding.right === expectedPadding
    )).toBe(true);
  });
}
