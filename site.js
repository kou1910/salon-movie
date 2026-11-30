// works.js の内容をページに表示する。フォームの送信先を設定した場合だけ、Formspree へ送る。
(function () {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const genreOf = (id) => GENRES.find((genre) => genre.id === id);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  $$(".js-name").forEach((el) => { el.textContent = SITE.name; });
  $$(".js-brand").forEach((el) => { el.textContent = SITE.brand || SITE.name; });
  $$(".js-brand-en").forEach((el) => { el.textContent = SITE.brandEn || SITE.name; });
  $$(".js-area").forEach((el) => { el.textContent = SITE.area; });
  $$(".js-year").forEach((el) => { el.textContent = String(new Date().getFullYear()); });
  $$(".js-mail-text").forEach((el) => { el.textContent = SITE.email; });
  $$(".js-mail").forEach((el) => {
    el.href = "mailto:" + SITE.email + "?subject=" + encodeURIComponent("ショート動画のご相談");
  });

  // ---- 動画のカード ----
  function makeVideo(work) {
    const video = document.createElement("video");
    video.src = work.video;
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";
    if (work.poster) video.poster = work.poster;
    return video;
  }

  function makeCard(work, withAsk) {
    const card = document.createElement("article");
    card.className = "card";
    const frame = document.createElement("div");
    frame.className = "frame";
    frame.appendChild(makeVideo(work));
    card.appendChild(frame);
    // 業種の印と長さを1行に並べる
    const row = document.createElement("div");
    row.className = "tag-row";
    const genre = genreOf(work.genre);
    if (genre) {
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = genre.label.replace(/の紹介$/, "");
      row.appendChild(badge);
    }
    if (work.length) {
      const length = document.createElement("span");
      length.className = "length";
      length.textContent = work.length;
      row.appendChild(length);
    }
    card.appendChild(row);
    const title = document.createElement("h3");
    title.textContent = work.title;
    const meta = document.createElement("p");
    meta.className = "meta";
    meta.textContent = work.client || "";
    card.append(title, meta);
    if (work.note) {
      const note = document.createElement("p");
      note.className = "desc";
      note.textContent = work.note;
      card.appendChild(note);
    }
    if (withAsk) {
      const ask = document.createElement("a");
      ask.className = "ask";
      ask.href = "#contact";
      ask.textContent = "この見本のような動画を相談する";
      ask.addEventListener("click", () => prefill("「" + work.title + "」の見本のような動画を相談したいです。"));
      card.appendChild(ask);
    }
    return card;
  }

  const list = $("#work-list");
  WORKS.forEach((work, index) => {
    const card = makeCard(work, true);
    card.classList.add("reveal");
    card.style.setProperty("--d", String(index % 3));
    list.appendChild(card);
  });
  // 1本を再生したら、ほかの動画は止める
  document.addEventListener("play", (event) => {
    if (event.target.id === "hero-video") return;
    $$("video").forEach((v) => { if (v !== event.target && v.id !== "hero-video") v.pause(); });
  }, true);

  // ---- 最初の画面のスマホ枠：見本を音なしで順番に流す ----
  const heroVideo = $("#hero-video");
  const heroCaption = $("#hero-caption");
  let heroIndex = 0;
  function playHero(index) {
    if (!WORKS.length) return;
    heroIndex = index % WORKS.length;
    const work = WORKS[heroIndex];
    heroVideo.src = work.video;
    heroVideo.poster = work.poster || "";
    heroCaption.textContent = (genreOf(work.genre) || {}).label || work.title;
    heroVideo.play().catch(() => {});
  }
  heroVideo.addEventListener("ended", () => playHero(heroIndex + 1));
  if (!reduceMotion) playHero(0);
  else if (WORKS[0]) { heroVideo.poster = WORKS[0].poster || ""; heroCaption.textContent = genreOf(WORKS[0].genre).label; }

  // ---- 業種ボタンと、その業種の見本だけを見る画面 ----
  const modal = $("#genre-modal");
  const modalWorks = $("#modal-works");
  let openedFrom = null;

  const genreList = $("#genre-list");
  GENRES.forEach((genre, index) => {
    const item = document.createElement("li");
    item.className = "reveal";
    item.style.setProperty("--d", String(index % 3 + 1));
    const count = WORKS.filter((work) => work.genre === genre.id).length;
    const button = document.createElement(count ? "a" : "span");
    button.textContent = genre.label;
    if (count) {
      button.href = "#" + genre.id;
      button.addEventListener("click", (event) => {
        event.preventDefault();
        openedFrom = button;
        history.pushState({ genre: genre.id }, "", "#" + genre.id);
        openGenre(genre.id, true);
      });
    } else {
      button.className = "disabled";
    }
    item.appendChild(button);
    genreList.appendChild(item);
  });

  function openGenre(id, playNow) {
    const genre = genreOf(id);
    const works = WORKS.filter((work) => work.genre === id);
    if (!genre || !works.length) return false;
    $("#modal-title").textContent = genre.label;
    modalWorks.innerHTML = "";
    modalWorks.classList.toggle("two", works.length > 1);
    works.forEach((work) => modalWorks.appendChild(makeCard(work, false)));
    $("#modal-ask").onclick = () => {
      prefill("「" + genre.label + "」の動画を相談したいです。");
      closeModal(false);
    };
    modal.hidden = false;
    document.body.classList.add("modal-open");
    requestAnimationFrame(() => modal.classList.add("is-open"));
    heroVideo.pause();
    $(".modal-close").focus({ preventScroll: true });
    // 動画は自動で再生しない。見る人が再生ボタンを押したときだけ再生する
    return true;
  }

  function closeModal(fromHistory) {
    if (modal.hidden) return;
    $$("video", modalWorks).forEach((v) => v.pause());
    modal.classList.remove("is-open");
    document.body.classList.remove("modal-open");
    setTimeout(() => { modal.hidden = true; modalWorks.innerHTML = ""; }, reduceMotion ? 0 : 250);
    if (!fromHistory && genreOf(location.hash.slice(1))) {
      history.pushState(null, "", location.pathname + location.search);
    }
    if (!reduceMotion) heroVideo.play().catch(() => {});
    if (openedFrom) openedFrom.focus({ preventScroll: true });
  }

  modal.addEventListener("click", (event) => {
    if (event.target.closest("[data-close]")) closeModal(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal(false);
  });
  window.addEventListener("popstate", () => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (genreOf(id)) openGenre(id, false);
    else closeModal(true);
  });

  // ---- お問い合わせフォーム ----
  const form = $("#contact-form");
  function prefill(message) {
    form.elements.topic.value = "動画制作の相談";
    if (!form.elements.message.value.trim()) form.elements.message.value = message;
  }
  const useService = /^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(SITE.formEndpoint || "");
  $(".js-privacy", form).textContent = useService
    ? "入力内容は、お問い合わせへの返信だけに使います。送信には外部サービス（Formspree）を使い、入力内容は同サービスを経由して届きます。"
    : "入力内容は、お問い合わせへの返信だけに使います。送信ボタンを押すと、入力内容が入ったメールの作成画面が開きます。そのまま送信してください。";
  if (!useService) $(".js-submit-label", form).textContent = "メールの作成画面を開く";

  const errorBox = $(".form-error", form);
  const messages = {
    name: "お名前を入力してください",
    email: "メールアドレスを正しく入力してください",
    topic: "ご相談の内容を選んでください",
    message: "メッセージを入力してください",
  };
  function check() {
    $$(".is-invalid", form).forEach((el) => el.classList.remove("is-invalid"));
    const problems = [];
    Object.keys(messages).forEach((key) => {
      const field = form.elements[key];
      if (!field.value.trim() || !field.checkValidity()) {
        field.classList.add("is-invalid");
        problems.push(messages[key]);
      }
    });
    errorBox.hidden = problems.length === 0;
    errorBox.textContent = problems.join("／");
    if (problems.length) $(".is-invalid", form).focus();
    return problems.length === 0;
  }
  form.addEventListener("input", (event) => event.target.classList.remove("is-invalid"));
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (form.elements._gotcha.value || !check()) return;
    const data = {
      name: form.elements.name.value.trim(),
      email: form.elements.email.value.trim(),
      company: form.elements.company.value.trim(),
      topic: form.elements.topic.value,
      message: form.elements.message.value.trim(),
    };
    if (!useService) {
      const body = ["お名前: " + data.name, "メールアドレス: " + data.email,
        "お店・会社: " + (data.company || "（未記入）"), "ご相談の内容: " + data.topic, "", data.message].join("\n");
      location.href = "mailto:" + SITE.email + "?subject=" + encodeURIComponent("【ご相談】" + data.topic) +
        "&body=" + encodeURIComponent(body);
      return;
    }
    const button = $(".submit", form);
    button.disabled = true;
    $(".js-submit-label", form).textContent = "送信しています";
    try {
      const response = await fetch(SITE.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...data, _subject: "【ご相談】" + data.topic }),
      });
      if (!response.ok) throw new Error(String(response.status));
      $$("label, .privacy, .submit, .form-error", form).forEach((el) => { el.hidden = true; });
      $(".form-done", form).hidden = false;
    } catch (error) {
      errorBox.hidden = false;
      errorBox.textContent = "送信できませんでした。時間をおいてもう一度お試しいただくか、メールで直接ご連絡ください。";
      button.disabled = false;
      $(".js-submit-label", form).textContent = "制作について相談する";
    }
  });

  // ---- スマホ用の固定ボタン：最初の画面とお問い合わせ欄では隠す ----
  const floating = $(".floating-cta");

  // ---- 上部のメニュー：影、読み進めた量、今見ている場所 ----
  const header = $(".top");
  const progress = $(".progress");
  const navLinks = $$("nav a");
  const spySections = navLinks.map((a) => document.getElementById(a.getAttribute("href").slice(1))).filter(Boolean);
  function updateHeader() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
    if (progress) progress.style.transform = "scaleX(" + (max > 0 ? Math.min(window.scrollY / max, 1) : 0) + ")";
    const line = window.innerHeight * 0.35;
    let current = null;
    spySections.forEach((section) => { if (section.getBoundingClientRect().top <= line) current = section.id; });
    navLinks.forEach((a) => a.classList.toggle("is-current", a.getAttribute("href") === "#" + current));
  }

  // ---- スクロールで、ぼかしから現れる ----
  let pending = false;
  function onScroll() {
    pending = false;
    updateHeader();
    const bottom = window.innerHeight * 0.92;
    $$(".reveal:not(.is-visible)").forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < bottom && rect.bottom > 0) el.classList.add("is-visible");
    });
    if (floating) {
      const contact = $("#contact").getBoundingClientRect();
      const pastHero = window.scrollY > window.innerHeight * 0.6;
      floating.classList.toggle("is-hidden", !pastHero || contact.top < window.innerHeight);
    }
  }
  const schedule = () => { if (!pending) { pending = true; requestAnimationFrame(onScroll); } };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("load", () => { onScroll(); setTimeout(onScroll, 500); });
  onScroll();

  // ---- URLで開いたときは、いつもページの上から見せる ----
  // 業種のURL（…/#food など）は、ページの上にその業種の画面を開く。
  // それ以外の「#」付きURL（…/#contact など）は、上から表示して「#」の部分を消す。
  const startId = decodeURIComponent(location.hash.slice(1));
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  const toTop = () => { window.scrollTo({ top: 0, behavior: "instant" }); onScroll(); };
  if (genreOf(startId)) {
    history.replaceState({ genre: startId }, "", location.href);
    openGenre(startId, false);
  } else if (startId) {
    history.replaceState(null, "", location.pathname + location.search);
  }
  toTop();
  window.addEventListener("load", () => { toTop(); setTimeout(toTop, 300); });
})();
