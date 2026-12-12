"use strict";
/* Privacy and Terms pages: keep links in the language the page is shown in. */
(function () {
  const ko = document.documentElement.lang === "ko";
  document.querySelectorAll("[data-home]").forEach((a) => { a.href = ko ? "/ko" : "/"; });
  document.querySelectorAll("[data-doc]").forEach((a) => { a.href = (ko ? "/ko/" : "/") + a.dataset.doc; });
  document.querySelectorAll(".doc-lang a").forEach((a) => {
    if (a.hreflang === (ko ? "ko" : "en")) a.setAttribute("aria-current", "page");
  });
})();
