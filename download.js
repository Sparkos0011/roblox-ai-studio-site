(() => {
  const button = document.querySelector(".download-button");
  const status = document.querySelector("#downloadStatus");
  if (!button || !status) return;

  button.addEventListener("click", async (event) => {
    event.preventDefault();
    button.setAttribute("aria-busy", "true");
    status.textContent = "Готовим архив…";

    try {
      const chunks = ["001", "002", "003"];
      const encodedParts = await Promise.all(chunks.map(async (part) => {
        const response = await fetch(`downloads/RobloxAI_Studio_Local_3.1.zip.b64.${part}`);
        if (!response.ok) throw new Error("download unavailable");
        return response.text();
      }));
      const encoded = encodedParts.join("").replace(/\s/g, "");
      const binary = atob(encoded);
      const bytes = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index += 1) {
        bytes[index] = binary.charCodeAt(index);
      }

      const url = URL.createObjectURL(new Blob([bytes], { type: "application/zip" }));
      const download = document.createElement("a");
      download.href = url;
      download.download = "RobloxAI_Studio_Local_3.1.zip";
      document.body.append(download);
      download.click();
      download.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      status.textContent = "Загрузка началась.";
    } catch {
      status.textContent = "Не удалось скачать архив. Попробуй ещё раз или открой инструкцию.";
    } finally {
      button.removeAttribute("aria-busy");
    }
  });
})();

