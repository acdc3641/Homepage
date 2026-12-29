/* 포스터, 캘린더, 연혁 사진 크게 보기 (홈, 교회일정, 주요 연혁에서 함께 사용)
   - PC: 화살표 버튼, 키보드 방향키
   - 휴대폰: 손가락으로 좌우로 밀기 */
(function () {
  "use strict";

  /* 한 묶음 안에서만 앞뒤로 넘어감 */
  const groups = [".s-events .track", ".evt-cal-grid", ".evt-list", "#history", ".car-steps", ".department-gallery", ".department-grid", ".photo-grid"]
    .map((area) =>
      Array.from(
        document.querySelectorAll(
          area +
            " a.card-link, " +
            area +
            " a.gallery-item, " +
            area +
            " a.history-photo, " +
            area +
            " a.step-photo",
        ),
      ),
    )
    .filter((links) => links.length);

  const view = document.createElement("dialog");
  if (!groups.length || !view.showModal) return; // 오래된 브라우저는 이미지 파일로 이동

  view.className = "poster-view";
  view.setAttribute("aria-label", "크게 보기");
  view.innerHTML =
    '<img alt="" />' +
    '<p aria-live="polite"></p>' +
    '<button type="button" class="pv-prev" aria-label="이전">&#10094;</button>' +
    '<button type="button" class="pv-next" aria-label="다음">&#10095;</button>' +
    '<button type="button" class="pv-close" aria-label="닫기">&times;</button>';
  document.body.appendChild(view);

  const img = view.querySelector("img");
  const text = view.querySelector("p");
  let links = [];
  let index = 0;

  function titleOf(link) {
    /* data-title="" 이면 글씨 없이 사진만 보여줌 */
    if (link.dataset.title !== undefined) return link.dataset.title;
    const box = link.closest(".card, .evt-tile");
    const name = box && box.querySelector(".cap-title, .evt-name");
    return (name ? name.textContent : link.querySelector("img").alt).trim();
  }

  function show(i) {
    index = (i + links.length) % links.length;
    const title = titleOf(links[index]);
    img.classList.add("is-loading");
    img.src = links[index].href;
    const thumb = links[index].querySelector("img");
    img.alt = title || (thumb ? thumb.alt : "");
    text.textContent = title;
  }

  img.addEventListener("load", () => img.classList.remove("is-loading"));
  img.addEventListener("error", () => img.classList.remove("is-loading"));

  groups.forEach((group) =>
    group.forEach((link, i) =>
      link.addEventListener("click", (e) => {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        links = group;
        show(i);
        view.showModal();
      }),
    ),
  );

  view
    .querySelector(".pv-prev")
    .addEventListener("click", () => show(index - 1));
  view
    .querySelector(".pv-next")
    .addEventListener("click", () => show(index + 1));
  view.querySelector(".pv-close").addEventListener("click", () => view.close());

  /* 사진 바깥을 누르면 닫기 */
  view.addEventListener("click", (e) => {
    if (e.target === view) view.close();
  });
  view.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(index - 1);
    if (e.key === "ArrowRight") show(index + 1);
  });

  /* 두 손가락으로 확대해서 보는 중인지 */
  const zoomed = () =>
    window.visualViewport && window.visualViewport.scale > 1.05;

  /* 크게 보는 동안 뒤 화면이 움직이지 않게 (확대는 가능) */
  ["wheel", "touchmove"].forEach((type) =>
    view.addEventListener(
      type,
      (e) => {
        if (e.ctrlKey || zoomed() || (e.touches && e.touches.length > 1)) return;
        if (e.cancelable) e.preventDefault();
      },
      { passive: false },
    ),
  );

  /* 휴대폰: 좌우로 밀어서 넘기기 */
  let start = null;
  view.addEventListener(
    "touchstart",
    (e) => {
      start =
        e.touches.length === 1 && !zoomed()
          ? { x: e.touches[0].clientX, y: e.touches[0].clientY }
          : null;
    },
    { passive: true },
  );
  view.addEventListener(
    "touchend",
    (e) => {
      if (!start) return;
      const dx = e.changedTouches[0].clientX - start.x;
      const dy = e.changedTouches[0].clientY - start.y;
      start = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        show(index + (dx < 0 ? 1 : -1));
      }
    },
    { passive: true },
  );
})();
