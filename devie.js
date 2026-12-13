 (function () {
        var root = document.documentElement,
          $ = function (s) {
            return document.querySelector(s);
          },
          $$ = function (s) {
            return document.querySelectorAll(s);
          };
        try {
          $("#yr").textContent = new Date().getFullYear();
        } catch (e) {}

        /* Gmail compose link (shared by the form and the copy-email fallback) */
        var GMAIL =
          "https://mail.google.com/mail/?view=cm&fs=1&to=deviebellen@gmail.com";

        /* Theme */
        var tb = $("#themeToggle");
        function sync() {
          var d = root.getAttribute("data-theme") === "dark";
          tb.setAttribute(
            "aria-label",
            d ? "Switch to light theme" : "Switch to dark theme",
          );
          var m = $("#tc");
          if (m) m.setAttribute("content", d ? "#0f131e" : "#ffffff");
        }
        sync();
        tb.addEventListener("click", function () {
          var n = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
          root.setAttribute("data-theme", n);
          try {
            localStorage.setItem("theme", n);
          } catch (e) {}
          sync();
        });

        /* Mobile nav */
        var mb = $("#menuBtn"),
          nav = $("#nav");
        mb.addEventListener("click", function () {
          var o = nav.classList.toggle("open");
          mb.setAttribute("aria-expanded", o);
        });
        nav.addEventListener("click", function (e) {
          if (e.target.tagName === "A") {
            nav.classList.remove("open");
            mb.setAttribute("aria-expanded", "false");
          }
        });

        /* Filters */
        $$(".tabs").forEach(function (g) {
          var items = $$(g.getAttribute("data-grp")),
            btns = g.querySelectorAll(".tab");
          btns.forEach(function (t) {
            t.addEventListener("click", function () {
              btns.forEach(function (x) {
                x.setAttribute("aria-pressed", x === t);
              });
              var f = t.getAttribute("data-f");
              var visibleCount = 0;
              items.forEach(function (r) {
                var show = f === "all" || r.getAttribute("data-t") === f;
                r.hidden = !show;
                if (show) {
                  visibleCount++;
                  r.classList.add("in");
                }
              });
              // Update art counter and carousel state if this is the art filter
              if (g.getAttribute("data-grp") === ".art-card") {
                updateArtCarousel();
              }
            });
          });
        });

        /* Lightbox */
        var lb = $("#lb"),
          lbc = $("#lbc");
        function openLB(pic, cap) {
          lbc.innerHTML = "";
          lbc.appendChild(pic);
          if (cap) lbc.appendChild(cap);
          if (lb.showModal) lb.showModal();
          else lb.setAttribute("open", "");
        }
        function closeLB() {
          if (lb.close && lb.open) lb.close();
          else lb.removeAttribute("open");
        }

        $$(".pic-btn").forEach(function (btn) {
          btn.addEventListener("click", function () {
            var host = btn.closest(".award-card, .feature-photo, .art-card");
            var img = btn.querySelector("img").cloneNode(true);
            img.removeAttribute("loading");
            var c = document.createElement("div");
            c.className = "cap";
            var b = document.createElement("b"),
              s = document.createElement("span");
            var h = host
              ? host.querySelector("h3") ||
                host.querySelector("figcaption b") ||
                host.querySelector(".art-label span")
              : null;
            var d = host
              ? host.querySelector(".date") ||
                host.querySelector("figcaption span") ||
                host.querySelector(".art-tag")
              : null;
            b.textContent = h ? h.textContent : "";
            s.textContent = d ? d.textContent : "";
            c.appendChild(b);
            if (s.textContent) c.appendChild(s);
            openLB(img, c);
          });
        });

        $("#lbx").addEventListener("click", closeLB);
        lb.addEventListener("click", function (e) {
          if (e.target === lb) closeLB();
        });
        document.addEventListener("keydown", function (e) {
          if (e.key === "Escape" && lb.open) closeLB();
        });

        /* Copy email (falls back to Gmail compose) */
        var toast = $("#toast");
        $("#copyMail").addEventListener("click", function () {
          var m = "deviebellen@gmail.com",
            done = function () {
              toast.classList.add("show");
              setTimeout(function () {
                toast.classList.remove("show");
              }, 1800);
            };
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(m).then(done, function () {
              window.open(GMAIL, "_blank", "noopener");
            });
          } else {
            window.open(GMAIL, "_blank", "noopener");
          }
        });

        /* Contact form -> Gmail compose */
        function upd() {
          var a = $("#fn").value.trim(),
            e = $("#fe").value.trim(),
            m = $("#fm").value.trim();
          var body = m + "\n\n" + a + (e ? "\n" + e : "");
          $("#send").href =
            GMAIL +
            "&su=" +
            encodeURIComponent("Portfolio inquiry" + (a ? " from " + a : "")) +
            "&body=" +
            encodeURIComponent(body);
        }
        ["#fn", "#fe", "#fm"].forEach(function (s) {
          $(s).addEventListener("input", upd);
        });
        upd();

        /* Scroll progress + back to top */
        var prog = $("#prog"),
          tt = $("#toTop");
        function onScroll() {
          var h = root.scrollHeight - window.innerHeight,
            y = window.scrollY;
          prog.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
          tt.classList.toggle("show", y > 600);
        }
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
        tt.addEventListener("click", function () {
          window.scrollTo({ top: 0, behavior: "smooth" });
        });

        /* Active nav + reveal */
        var links = $$("nav a");
        if ("IntersectionObserver" in window) {
          var so = new IntersectionObserver(
            function (es) {
              es.forEach(function (en) {
                if (en.isIntersecting) {
                  links.forEach(function (l) {
                    l.setAttribute(
                      "aria-current",
                      l.getAttribute("href") === "#" + en.target.id
                        ? "true"
                        : "false",
                    );
                  });
                }
              });
            },
            { rootMargin: "-45% 0px -50% 0px" },
          );
          $$("main section[id]").forEach(function (s) {
            so.observe(s);
          });

          if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            root.classList.add("js");
            var io = new IntersectionObserver(
              function (es) {
                es.forEach(function (en) {
                  if (en.isIntersecting) {
                    en.target.classList.add("in");
                    io.unobserve(en.target);
                  }
                });
              },
              { threshold: 0.1, rootMargin: "0px 0px -40px 0px" },
            );
            $$(".reveal").forEach(function (el) {
              io.observe(el);
            });
          }
        }

        /* ---------- Art carousel functionality ---------- */
        var artTrack = $("#artTrack");
        var artPrev = $("#artPrev");
        var artNext = $("#artNext");
        var artProgressBar = $("#artProgressBar");
        var artProgressCount = $("#artProgressCount");
        var artEmpty = $("#artEmpty");
        var artCounter = $("#artCounter");

        function getVisibleArtCards() {
          return Array.from(artTrack.querySelectorAll(".art-card")).filter(
            function (c) {
              return !c.hidden;
            },
          );
        }

        function updateArtCarousel() {
          var visible = getVisibleArtCards();
          var total = visible.length;

          // Update counter badge
          if (artCounter) {
            var modernCount = visible.filter(function (c) {
              return c.getAttribute("data-t") === "modern";
            }).length;
            var tradCount = visible.filter(function (c) {
              return c.getAttribute("data-t") === "traditional";
            }).length;
            var label = modernCount + " modern · " + tradCount + " traditional";
            artCounter.innerHTML =
              "<b>" +
              modernCount +
              "</b> modern · <b>" +
              tradCount +
              "</b> traditional";
          }

          // Empty state
          if (total === 0) {
            artEmpty.classList.add("show");
            artProgressBar.style.width = "0%";
            artProgressCount.innerHTML = "0 / 0";
            return;
          } else {
            artEmpty.classList.remove("show");
          }

          // Scroll progress
          var scrollLeft = artTrack.scrollLeft;
          var scrollWidth = artTrack.scrollWidth - artTrack.clientWidth;
          var pct = scrollWidth > 0 ? (scrollLeft / scrollWidth) * 100 : 0;
          artProgressBar.style.width = Math.min(pct, 100) + "%";

          // Count indicator: which card is in view
          var firstVisibleIndex = 0;
          for (var i = 0; i < visible.length; i++) {
            var card = visible[i];
            var cardLeft = card.offsetLeft - artTrack.offsetLeft;
            if (cardLeft >= scrollLeft - 10) {
              firstVisibleIndex = i;
              break;
            }
          }
          artProgressCount.innerHTML =
            "<b>" + (firstVisibleIndex + 1) + "</b> / " + total;

          // Arrow states
          var atStart = scrollLeft <= 2;
          var atEnd = scrollLeft >= scrollWidth - 2;
          artPrev.disabled = atStart;
          artNext.disabled = atEnd;
        }

        // Scroll left / right by one card width
        function scrollArtByCard(direction) {
          var visible = getVisibleArtCards();
          if (visible.length === 0) return;
          var card = visible[0];
          var gap = parseFloat(getComputedStyle(artTrack).gap) || 20;
          var amount = card.offsetWidth + gap;
          artTrack.scrollBy({ left: direction * amount, behavior: "smooth" });
        }

        if (artPrev)
          artPrev.addEventListener("click", function () {
            scrollArtByCard(-1);
          });
        if (artNext)
          artNext.addEventListener("click", function () {
            scrollArtByCard(1);
          });

        if (artTrack) {
          artTrack.addEventListener("scroll", updateArtCarousel, {
            passive: true,
          });
          // Initialize
          updateArtCarousel();

          // Resize observer to update on layout changes
          if (window.ResizeObserver) {
            new ResizeObserver(updateArtCarousel).observe(artTrack);
          }

          // Keyboard navigation
          artTrack.addEventListener("keydown", function (e) {
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              scrollArtByCard(-1);
            }
            if (e.key === "ArrowRight") {
              e.preventDefault();
              scrollArtByCard(1);
            }
          });
        }

        // Re-run after filters change (already called in filter handler)
      })();