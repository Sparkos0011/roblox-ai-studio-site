(() => {
  const button = document.querySelector(".download-button");
  const status = document.querySelector("#downloadStatus");
  if (!button || !status) return;

  button.addEventListener("click", async (event) => {
    event.preventDefault();
    button.setAttribute("aria-busy", "true");
    status.textContent = "Готовим архив…";

    try {
      const response = await fetch(button.getAttribute("href"));
      if (!response.ok) throw new Error("download unavailable");
      const encoded = (await response.text()).replace(/\s/g, "");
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
      URL.revokeObjectURL(url);
      status.textContent = "Загрузка началась.";
    } catch {
      status.textContent = "Не удалось скачать архив. Попробуй ещё раз или открой инструкцию.";
    } finally {
      button.removeAttribute("aria-busy");
    }
  });
})();

