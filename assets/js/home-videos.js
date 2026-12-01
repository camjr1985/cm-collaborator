/* Localized, narrated homepage media. UI locale selects audio, poster and transcript
 * together. Never substitute PT-BR audio for a missing localized asset. */
(function () {
  "use strict";
  const variant = window.MB_VARIANT || "pt";
  const locale = { "pt-pt": "pt-PT", es: "es-ES", en: "en-GB" }[variant];
  const labels = {
    pt: { audio: "Áudio: Português (Brasil)", unavailable: "Este vídeo ainda não dispõe de transcrição.", error: "Não foi possível carregar o vídeo. Tente novamente.", retry: "Tentar novamente" },
    "pt-pt": { audio: "Áudio: Português (Portugal) · legendas incluídas", transcript: "Transcrição", captions: "Descarregar legendas (VTT)", error: "Não foi possível carregar o vídeo neste idioma. Tente novamente.", retry: "Tentar novamente", description: "Conheça os cinco módulos com imagens reais da aplicação, narração e transcrição no idioma escolhido. Demonstrações com dados de teste." },
    es: { audio: "Audio: Español (España) · subtítulos incluidos", transcript: "Transcripción", captions: "Descargar subtítulos (VTT)", error: "No se ha podido cargar el vídeo en este idioma. Inténtalo de nuevo.", retry: "Volver a intentar", description: "Conoce los cinco módulos con imágenes reales de la aplicación, narración y transcripción en el idioma elegido. Demostraciones con datos de prueba." },
    en: { audio: "Audio: English (UK) · captions included", transcript: "Transcript", captions: "Download captions (VTT)", error: "The video could not be loaded in this language. Please try again.", retry: "Try again", description: "Explore the five modules with real application screenshots, narration and a transcript in your chosen language. Demonstrations use sample data." }
  };
  const copy = labels[variant] || labels.pt;
  const videos = Array.from(document.querySelectorAll("video[data-home-video]"));
  function pauseAll(except) { videos.forEach(function (video) { if (video !== except) video.pause(); }); }
  // The shared language selector reloads the document. Stop sound immediately,
  // including when navigation is delayed, and never autoplay the new language.
  document.addEventListener("click", function (e) { if (e.target.closest("[data-lang-switch] button")) pauseAll(); }, true);
  window.addEventListener("pagehide", function () { pauseAll(); });
  videos.forEach(function (video) { video.addEventListener("play", function () { pauseAll(video); }); });
  function message(video, text, retry) {
    let panel = video.parentNode.querySelector('[data-video-info="' + video.dataset.homeVideo + '"]');
    if (!panel) {
      panel = document.createElement("div"); panel.className = "home-video-info no-i18n";
      panel.dataset.videoInfo = video.dataset.homeVideo; video.insertAdjacentElement("afterend", panel);
    }
    panel.replaceChildren();
    const status = document.createElement("p"); status.className = "muted small"; status.setAttribute("role", "status"); status.textContent = text; panel.appendChild(status);
    if (retry) { const button = document.createElement("button"); button.type = "button"; button.className = "btn sm"; button.textContent = copy.retry; button.onclick = retry; panel.appendChild(button); }
    return panel;
  }
  const legacy = document.querySelector("[data-video-legacy]");
  const localized = document.querySelector("[data-video-localized]");
  if (!locale) {
    if (legacy) { legacy.hidden = false; legacy.querySelectorAll("iframe[data-src]").forEach(function (frame) { frame.src = frame.dataset.src; }); }
    videos.filter(function (video) { return video.dataset.homeVideo !== "overview"; }).forEach(function (video) { message(video, copy.audio + ". " + copy.unavailable); video.dataset.mediaReady = "pt-BR"; });
    return;
  }
  if (legacy) legacy.remove();
  if (localized) localized.hidden = false;
  const description = document.querySelector("[data-demo-description]"); if (description) { description.classList.add("no-i18n"); description.textContent = copy.description; }
  videos.forEach(function (video) {
    video.pause(); video.controls = false; video.hidden = true;
    video.removeAttribute("src"); video.querySelectorAll("source").forEach(function (source) { source.removeAttribute("src"); });
  });
  fetch("media/modulos/locales.json?v=64").then(function (response) { if (!response.ok) throw new Error("Media catalogue unavailable"); return response.json(); }).then(function (catalogue) {
    const items = catalogue[locale];
    videos.forEach(function (video) {
      const item = items && items[video.dataset.homeVideo];
      if (!item) { message(video, copy.error, function () { location.reload(); }); return; }
      video.src = item.src; video.poster = item.poster; video.lang = locale;
      video.setAttribute("aria-label", item.title + " · " + copy.audio);
      video.controls = true; video.hidden = false; video.load();
      const panel = message(video, copy.audio);
      const details = document.createElement("details"), summary = document.createElement("summary"), transcript = document.createElement("p");
      summary.textContent = copy.transcript; transcript.textContent = item.transcript; transcript.className = "home-video-transcript";
      details.append(summary, transcript); panel.appendChild(details);
      const captions = document.createElement("a"); captions.href = item.vtt; captions.textContent = copy.captions; captions.download = ""; panel.appendChild(captions);
      const successNodes = Array.from(panel.childNodes); let failed = false;
      video.addEventListener("error", function () { failed = true; message(video, copy.error, function () { video.load(); }); });
      video.addEventListener("loadeddata", function () { if (failed) { panel.replaceChildren.apply(panel, successNodes); failed = false; } });
      video.dataset.mediaReady = locale;
    });
  }).catch(function () {
    videos.forEach(function (video) { message(video, copy.error, function () { location.reload(); }); });
  });
})();
