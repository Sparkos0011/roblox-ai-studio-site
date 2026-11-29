(() => {
  const button = document.querySelector(".download-button");
  const status = document.querySelector("#downloadStatus");
  if (!button || !status) return;

  const expectedSha256 = "B5C7C2CF33EAF1203EFCD030729F5C82A3E9EE8BD0A4F4FFC5E715F32AC15D76";
  const toHex = (buffer) => Array.from(new Uint8Array(buffer),
    (byte) => byte.toString(16).padStart(2, "0")).join("").toUpperCase();

  button.addEventListener("click", async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    button.setAttribute("aria-busy", "true");
    status.textContent = "Готовим архив…";

    try {
      const chunks = ["001", "002", "003"];
      const responses = await Promise.all(chunks.map((part) =>
        fetch(`downloads/RobloxAI_Studio_Local_3.1.zip.b64.${part}`)
      ));
      if (responses.some((response) => !response.ok)) {
        throw new Error("download unavailable");
      }

      const encodedParts = await Promise.all(responses.map((response) => response.text()));
      const encoded = encodedParts.join("").replace(/\s/g, "");
      const binary = atob(encoded);
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index += 1) {
        bytes[index] = binary.charCodeAt(index);
      }

      const digest = await crypto.subtle.digest("SHA-256", bytes);
      if (toHex(digest) !== expectedSha256) throw new Error("archive checksum mismatch");

      const url = URL.createObjectURL(new Blob([bytes], { type: "application/zip" }));
      const download = document.createElement("a");
      download.href = url;
      download.download = "RobloxAI_Studio_Local_3.1.zip";
      document.body.append(download);
      download.click();
      download.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 60000);
      status.textContent = "Загрузка началась.";
    } catch {
      status.textContent = "Не удалось собрать или проверить архив. Обнови страницу и попробуй ещё раз.";
    } finally {
      button.disabled = false;
      button.removeAttribute("aria-busy");
    }
  });
})();
