(() => {
  const button = document.querySelector(".download-button");
  const status = document.querySelector("#downloadStatus");
  if (!button || !status) return;

  const packageName = "Tinkeroot_Studio_Local_3.4.zip";
  const expectedSha256 = "0DF3414ABEAFC540AEF047241FF3ABBA0A3389F865F27DAFA29796879C972C70";
  const parts = ["001", "002", "003", "004"];
  const toHex = (buffer) => Array.from(new Uint8Array(buffer),
    (byte) => byte.toString(16).padStart(2, "0")).join("").toUpperCase();

  async function fetchPartWithRetry(part) {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const url = `downloads/${packageName}.b64.${part}?v=3.4&attempt=${attempt + 1}`;
        const response = await fetch(url, { cache: "no-store" });
        if (!response.ok) throw new Error("part-unavailable");
        const encoded = (await response.text()).replace(/\s/g, "");
        if (!encoded || !/^[A-Za-z0-9+/=]+$/.test(encoded)) throw new Error("part-invalid");
        return encoded;
      } catch {
        if (attempt === 2) throw new Error(`part-${part}`);
        await new Promise((resolve) => window.setTimeout(resolve, 300 * (attempt + 1)));
      }
    }
    throw new Error(`part-${part}`);
  }

  button.addEventListener("click", async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    status.textContent = "Загружаем и проверяем архив…";

    let failedPart = null;
    try {
      const encodedParts = await Promise.all(parts.map(async (part) => {
        try {
          return await fetchPartWithRetry(part);
        } catch (error) {
          failedPart = part;
          throw error;
        }
      }));

      const binary = atob(encodedParts.join(""));
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index += 1) {
        bytes[index] = binary.charCodeAt(index);
      }

      const digest = await crypto.subtle.digest("SHA-256", bytes);
      if (toHex(digest) !== expectedSha256) throw new Error("checksum-mismatch");

      const url = URL.createObjectURL(new Blob([bytes], { type: "application/zip" }));
      const download = document.createElement("a");
      download.href = url;
      download.download = packageName;
      document.body.append(download);
      download.click();
      download.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
      status.textContent = "Архив проверен. Загрузка началась.";
    } catch (error) {
      if (failedPart) {
        const partNumber = parts.indexOf(failedPart) + 1;
        status.textContent = `Не удалось загрузить часть ${partNumber} из ${parts.length}. Проверь интернет и нажми кнопку ещё раз.`;
      } else if (error.message === "checksum-mismatch") {
        status.textContent = "Не прошла проверка архива. Нажми ещё раз: сайт запросит свежие части.";
      } else {
        status.textContent = "Не получилось проверить ZIP. Обнови страницу и попробуй ещё раз.";
      }
    } finally {
      button.disabled = false;
      button.removeAttribute("aria-busy");
    }
  });
})();
