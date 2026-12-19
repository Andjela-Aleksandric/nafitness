/* ==========================================================================
   Natalija & Anđela × 180 - Kinetic 180 Motion, Interactive Process & Duo Studio
   ========================================================================== */

var VSL_URL = "";
var CAL_URL = "";
var MEDIA_CONFIG = {
  videos: {
    strength: "",
    running1: "",
    running2: "",
  },
  photos: {
    natalija: [],
    andjela: [],
  },
};

document.documentElement.classList.add("js");

(function () {
  "use strict";

  var $ = function (sel, root) {
    return (root || document).querySelector(sel);
  };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };
  var clamp = function (v, min, max) {
    return Math.max(min, Math.min(max, v));
  };
  var lerp = function (a, b, t) {
    return a + (b - a) * t;
  };
  var easeInOut = function (t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  };

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;


  /* ------------------------------------------------------------------------
     Scroll-driven steps: pins a block while the page scrolls and moves
     through its steps one by one (Sistem 180 pillars and process).
     Falls back to plain clicks when the block is taller than the screen
     or the visitor prefers reduced motion.
     ------------------------------------------------------------------------ */
  var NO_SCROLL_LOCK = true;
  function scrollySteps(el, count, onIndex) {
    /* Scroll no longer drives the steps: the user taps through them, scrolling stays free */
    if (!el || count < 2 || reducedMotion || NO_SCROLL_LOCK) return;
    var track = document.createElement("div");
    track.className = "scrolly-track";
    el.parentNode.insertBefore(track, el);
    track.appendChild(el);
    el.classList.add("scrolly-pin");
    var lastIdx = -1;
    var measuredH = 0;
    var measuredVh = 0;
    var ticking = false;

    function layout() {
      var vh = window.innerHeight;
      track.classList.remove("is-on");
      track.style.height = "";
      el.style.top = "";
      var h = el.offsetHeight;
      measuredH = h;
      measuredVh = vh;
      if (!h) return;
      var navH = 84;
      if (h > vh - navH - 16) return;
      var stepLen = Math.max(220, Math.round(vh * 0.45));
      track.style.height = h + (count - 1) * stepLen + "px";
      el.style.top = Math.max(navH, Math.round((vh - h) / 2 + navH / 3)) + "px";
      track.classList.add("is-on");
    }

    function update() {
      ticking = false;
      if (measuredH <= 0 || !el.offsetHeight || Math.abs(window.innerHeight - measuredVh) > 120) layout();
      if (!track.classList.contains("is-on")) return;
      var r = track.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var top = parseFloat(el.style.top) || 0;
      var span = track.offsetHeight - el.offsetHeight;
      if (span <= 0) return;
      var p = clamp((top - r.top) / span, 0, 0.9999);
      var idx = Math.floor(p * count);
      if (idx !== lastIdx) {
        lastIdx = idx;
        onIndex(idx);
      }
    }

    function request() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(update);
    }

    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", function () {
      measuredH = -1;
      request();
    });
    window.addEventListener("hashchange", function () {
      measuredH = -1;
      setTimeout(request, 60);
    });
    request();
  }

  /* ------------------------------------------------------------------------
     1. Drop-in Authentic Media Loader
     ------------------------------------------------------------------------ */
  Object.keys(MEDIA_CONFIG.videos).forEach(function (key) {
    var src = MEDIA_CONFIG.videos[key];
    if (!src) return;
    var slot = $('[data-video-slot="' + key + '"]');
    if (!slot) return;
    var vid = document.createElement("video");
    vid.src = src;
    vid.autoplay = true;
    vid.muted = true;
    vid.loop = true;
    vid.playsInline = true;
    vid.setAttribute("aria-hidden", "true");
    slot.insertBefore(vid, slot.firstChild);
    slot.classList.add("has-video");
    var art = $(".motion-card-art", slot);
    if (art) art.hidden = true;
  });

  function mountPhotoIntoFrame(slot, src, altText) {
    if (!slot || !src) return;
    var existingImg = $("img", slot);
    if (existingImg) {
      existingImg.src = src;
      existingImg.alt = altText || existingImg.alt;
    } else {
      var img = document.createElement("img");
      img.src = src;
      img.alt = altText || slot.getAttribute("data-alt") || "";
      img.loading = "lazy";
      slot.insertBefore(img, slot.firstChild);
    }
    var ph = $(".fg-placeholder", slot);
    if (ph) ph.hidden = true;
    slot.classList.add("has-photo");
  }

  Object.keys(MEDIA_CONFIG.photos).forEach(function (key) {
    var val = MEDIA_CONFIG.photos[key];
    if (Array.isArray(val)) {
      var list = val.filter(Boolean);
      if (!list.length) return;
      var gallery = $('[data-founder-gallery="' + key + '"]');
      var frames = [
        $('[data-photo-slot="' + key + '-1"]'),
        $('[data-photo-slot="' + key + '-2"]'),
        $('[data-photo-slot="' + key + '-3"]'),
      ];
      list.forEach(function (item, idx) {
        if (!frames[idx]) return;
        var src = typeof item === "string" ? item : item.src;
        var alt = typeof item === "object" && item.alt ? item.alt : frames[idx].getAttribute("data-alt");
        var caption = typeof item === "object" && item.caption ? item.caption : "";
        mountPhotoIntoFrame(frames[idx], src, alt);
        if (caption) {
          var tag = $(".fg-tag", frames[idx]);
          if (tag) tag.textContent = caption;
          frames[idx].setAttribute("data-caption", caption);
        }
      });
      if (gallery && list.length === 2 && frames[2]) {
        frames[2].hidden = true;
        gallery.classList.add("is-pair");
      }
      return;
    }
    if (typeof val === "string" && val) {
      var slot = $('[data-photo-slot="' + key + '"]') || $('[data-photo-slot="' + key + '-1"]');
      mountPhotoIntoFrame(slot, val, slot && slot.getAttribute("data-alt"));
    }
  });

  /* Interactive click-to-feature swap inside Natalija & Anđela photo galleries */
  $$("[data-founder-gallery]").forEach(function (gallery) {
    var mainFrame = $(".fg-main", gallery);
    var subFrames = $$(".fg-sub", gallery);
    if (!mainFrame || !subFrames.length) return;

    subFrames.forEach(function (sub) {
      sub.addEventListener("click", function () {
        mainFrame.classList.add("is-swapping");
        sub.classList.add("is-swapping");

        setTimeout(function () {
          var mainImg = $("img", mainFrame);
          var subImg = $("img", sub);
          var mainPh = $(".fg-placeholder", mainFrame);
          var subPh = $(".fg-placeholder", sub);
          var mainTag = $(".fg-tag", mainFrame);
          var subTag = $(".fg-tag", sub);

          if (mainImg && subImg) {
            var tmpSrc = mainImg.src;
            var tmpAlt = mainImg.alt;
            mainImg.src = subImg.src;
            mainImg.alt = subImg.alt;
            subImg.src = tmpSrc;
            subImg.alt = tmpAlt;
          } else if (mainImg && !subImg) {
            sub.insertBefore(mainImg, sub.firstChild);
            if (subPh) subPh.hidden = true;
            if (mainPh) mainPh.hidden = false;
            mainFrame.classList.remove("has-photo");
            sub.classList.add("has-photo");
          } else if (!mainImg && subImg) {
            mainFrame.insertBefore(subImg, mainFrame.firstChild);
            if (mainPh) mainPh.hidden = true;
            if (subPh) subPh.hidden = false;
            mainFrame.classList.add("has-photo");
            sub.classList.remove("has-photo");
          } else if (mainPh && subPh) {
            var tmpHtml = mainPh.innerHTML;
            var tmpCls = mainPh.className;
            mainPh.innerHTML = subPh.innerHTML;
            mainPh.className = subPh.className;
            subPh.innerHTML = tmpHtml;
            subPh.className = tmpCls;
          }

          if (mainTag && subTag) {
            var tmpTag = mainTag.textContent;
            mainTag.textContent = subTag.textContent;
            subTag.textContent = tmpTag;
          }

          mainFrame.classList.remove("is-swapping");
          sub.classList.remove("is-swapping");
        }, 150);
      });
    });
  });

  /* ------------------------------------------------------------------------
     2. Signature 3D 180° Turning-Point Hero Card (Real 0° -> 180° Flip)
     ------------------------------------------------------------------------ */
  var heroTurn = $("#hero-turn");
  var heroTurnTilt = $("#hero-turn-tilt");
  var turnSetBtns = $$("[data-turn-set]", heroTurn);
  var turnToggleBtns = $$("[data-turn-toggle]", heroTurn);
  var htDegFront = $("#ht-deg-front");
  var isZeroSide = false;

  function animateFrontDegree(from, to, duration) {
    if (!htDegFront) return;
    if (reducedMotion) {
      htDegFront.textContent = to + "°";
      return;
    }
    var start = performance.now();
    (function tick(now) {
      var k = clamp((now - start) / duration, 0, 1);
      var eased = 1 - Math.pow(1 - k, 3);
      htDegFront.textContent = Math.round(from + (to - from) * eased) + "°";
      if (k < 1) requestAnimationFrame(tick);
    })(start);
  }

  function setTurnSide(zeroMode, skipAnim) {
    if (!heroTurn) return;
    isZeroSide = Boolean(zeroMode);
    if (skipAnim) heroTurn.classList.add("is-instant");
    heroTurn.classList.toggle("is-zero", isZeroSide);
    turnSetBtns.forEach(function (btn) {
      var targetZero = btn.getAttribute("data-turn-set") === "0";
      var active = targetZero === isZeroSide;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    if (skipAnim) {
      heroTurn.getBoundingClientRect();
      heroTurn.classList.remove("is-instant");
    } else if (!isZeroSide) {
      animateFrontDegree(0, 180, 900);
      heroTurn.classList.remove("is-drawn");
      setTimeout(function () {
        if (!isZeroSide) heroTurn.classList.add("is-drawn");
      }, 280);
    }
  }

  if (heroTurn) {
    if (reducedMotion) {
      setTurnSide(false, true);
      heroTurn.classList.add("is-drawn");
    } else {
      // Start cleanly on 0° face for one beat, then perform a true 180° 3D turn onto Sistem 180
      setTurnSide(true, true);
      setTimeout(function () {
        setTurnSide(false, false);
      }, 520);
    }

    turnSetBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var targetZero = btn.getAttribute("data-turn-set") === "0";
        if (targetZero !== isZeroSide) {
          setTurnSide(targetZero, false);
        }
      });
    });

    turnToggleBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        setTurnSide(!isZeroSide, false);
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Interactive Cursor Sheen, 3D Tilt & Directional Button Fill Wave
     ------------------------------------------------------------------------ */
  if (finePointer && !reducedMotion) {
    $$(".btn").forEach(function (btn) {
      btn.addEventListener("pointerenter", function (e) {
        var r = btn.getBoundingClientRect();
        btn.style.setProperty("--bx", e.clientX - r.left + "px");
        btn.style.setProperty("--by", e.clientY - r.top + "px");
      });
    });

    $$(".hero-turn-face, .process-stage, .founder-spread").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", e.clientX - r.left + "px");
        card.style.setProperty("--my", e.clientY - r.top + "px");
      });
    });

    if (heroTurnTilt) {
      heroTurnTilt.addEventListener("pointermove", function (e) {
        var r = heroTurnTilt.getBoundingClientRect();
        var nx = (e.clientX - r.left) / r.width - 0.5;
        var ny = (e.clientY - r.top) / r.height - 0.5;
        heroTurnTilt.style.transform =
          "rotateX(" + (-ny * 1.2).toFixed(2) + "deg) rotateY(" + (nx * 1.6).toFixed(2) + "deg)";
      });
      heroTurnTilt.addEventListener("pointerleave", function () {
        heroTurnTilt.style.transform = "";
      });
    }

    var weekPhone = $("#week-iphone");
    if (weekPhone) {
      weekPhone.addEventListener("pointermove", function (e) {
        var r = weekPhone.getBoundingClientRect();
        var nx = (e.clientX - r.left) / r.width - 0.5;
        var ny = (e.clientY - r.top) / r.height - 0.5;
        weekPhone.style.transform =
          "rotateX(" + (-ny * 7).toFixed(2) + "deg) rotateY(" + (nx * 9).toFixed(2) + "deg)";
      });
      weekPhone.addEventListener("pointerleave", function () {
        weekPhone.style.transform = "";
      });
    }
  }

  /* Interactive Day Strip inside Week Overview iPhone */
  var dayBtns = $$(".app-day");
  var todayItems = $$("#today-list .today-item");
  dayBtns.forEach(function (dayBtn) {
    dayBtn.addEventListener("click", function () {
      dayBtns.forEach(function (d) {
        d.classList.toggle("today", d === dayBtn);
      });
      var focusIdx = parseInt(dayBtn.getAttribute("data-day-focus") || "0", 10);
      todayItems.forEach(function (item, idx) {
        item.classList.toggle("active-card", idx === focusIdx);
      });
    });
  });

  /* Interactive Editorial Pillars Atelier + 180° Arc Gauge (Sistem 180 page) */
  var pillarRows = $$("#pillars-atelier .pa-row");
  var pillarPanes = $$("#pillars-atelier .pa-pane");
  var paArcFill = $("#pa-arc-fill");
  var paArcDeg = $("#pa-arc-deg");
  var paArcCaption = $("#pa-arc-caption");
  var PILLAR_ARCS = [
    { deg: "45°", offset: "75", caption: "Snaga gradi temelj za pun zaokret od 180°" },
    { deg: "90°", offset: "50", caption: "Snaga + kondicija zajedno čuvaju srce i zglobove" },
    { deg: "135°", offset: "25", caption: "Ishrana i hormoni zatvaraju krug energije i sna" },
    { deg: "180°", offset: "0", caption: "Pun zaokret od 180° - merljiv sistem koji traje" },
  ];
  if (pillarRows.length && pillarPanes.length) {
    var paStage = $("#pa-stage");
    var paFlashTimer = null;
    pillarPanes.forEach(function (pane, i) {
      pane.setAttribute("data-n", "0" + (i + 1));
    });
    function setPillar(idx, fromClick) {
      pillarRows.forEach(function (row, i) {
        var on = i === idx;
        row.classList.toggle("active", on);
        row.setAttribute("aria-selected", on ? "true" : "false");
      });
      pillarPanes.forEach(function (pane, i) {
        pane.classList.toggle("active", i === idx);
      });
      var arc = PILLAR_ARCS[idx];
      if (arc) {
        if (paArcFill) paArcFill.style.strokeDashoffset = arc.offset;
        if (paArcDeg) paArcDeg.textContent = arc.deg;
        if (paArcCaption) paArcCaption.textContent = arc.caption;
      }
      if (paStage) {
        paStage.setAttribute("data-active", String(idx));
        if (fromClick) {
          paStage.classList.add("pa-flash");
          clearTimeout(paFlashTimer);
          paFlashTimer = setTimeout(function () {
            paStage.classList.remove("pa-flash");
          }, 700);
        }
      }
    }
    var paDots = $$("#pa-stage .pa-dots i");
    var paCount = $("#pa-count");
    var paCurrent = 0;
    var paRail = $(".pa-rail");
    var baseSetPillar = setPillar;
    setPillar = function (idx, fromClick) {
      var total = pillarRows.length;
      idx = (idx + total) % total;
      paCurrent = idx;
      baseSetPillar(idx, fromClick);
      paDots.forEach(function (d, i) {
        d.classList.toggle("on", i === idx);
      });
      if (paCount) paCount.textContent = idx + 1 + " / " + total;
      /* Keep the active tab visible inside the horizontal strip on phones */
      if (paRail && window.innerWidth <= 960) {
        var row = pillarRows[idx];
        paRail.scrollTo({
          left: row.offsetLeft - (paRail.clientWidth - row.offsetWidth) / 2,
          behavior: reducedMotion ? "auto" : "smooth",
        });
      }
    };
    var paPrev = $("#pa-prev");
    var paNext = $("#pa-next");
    if (paPrev) paPrev.addEventListener("click", function () { setPillar(paCurrent - 1, true); });
    if (paNext) paNext.addEventListener("click", function () { setPillar(paCurrent + 1, true); });
    /* Swipe on the stage, horizontal only */
    if (paStage) {
      var sx = 0, sy = 0, tracking = false;
      paStage.addEventListener("touchstart", function (e) {
        var t = e.touches[0];
        sx = t.clientX; sy = t.clientY; tracking = true;
      }, { passive: true });
      paStage.addEventListener("touchend", function (e) {
        if (!tracking) return;
        tracking = false;
        var t = e.changedTouches[0];
        var dx = t.clientX - sx, dy = t.clientY - sy;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          setPillar(paCurrent + (dx < 0 ? 1 : -1), true);
        }
      }, { passive: true });
    }
    var paRoot = $("#pillars-atelier");
    if (paRoot) {
      paRoot.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { setPillar(paCurrent + 1, true); }
        else if (e.key === "ArrowLeft") { setPillar(paCurrent - 1, true); }
      });
    }
    setPillar(0, false);
    scrollySteps($("#pillars-atelier"), pillarRows.length, function (i) {
      setPillar(i, false);
    });
    pillarRows.forEach(function (row, i) {
      row.addEventListener("click", function () {
        setPillar(i, true);
      });
      if (finePointer) {
        row.addEventListener("pointerenter", function () {
          setPillar(i, false);
        });
      }
    });
  }

  /* Interactive 180° Direction Reversal Manifesto Rows (True 3D Reveal on Click) */
  var mfRows = $$(".manifesto-row");
  var mfToggleAll = $("#mf-toggle-all");
  var mfToggleLabel = $("#mf-toggle-label");
  if (mfRows.length) {
    function syncManifestoToggle() {
      if (!mfToggleAll) return;
      var allTurned = mfRows.every(function (r) {
        return r.classList.contains("is-turned");
      });
      mfToggleAll.setAttribute("aria-pressed", allTurned ? "true" : "false");
      if (mfToggleLabel) {
        mfToggleLabel.textContent = allTurned
          ? "Vrati sve na 0°"
          : "Okreni sve za 180°";
      }
    }

    mfRows.forEach(function (row) {
      function toggleRow() {
        row.classList.toggle("is-turned");
        syncManifestoToggle();
      }
      row.addEventListener("click", toggleRow);
      row.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleRow();
        }
      });
    });

    if (mfToggleAll) {
      mfToggleAll.addEventListener("click", function () {
        var nextState = mfToggleAll.getAttribute("aria-pressed") !== "true";
        mfRows.forEach(function (row, idx) {
          var delay = reducedMotion ? 0 : idx * 110;
          setTimeout(function () {
            row.classList.toggle("is-turned", nextState);
            if (idx === mfRows.length - 1) syncManifestoToggle();
          }, delay);
        });
      });
    }
    syncManifestoToggle();
  }

  /* Replayable Calligraphic 180 Signature Stroke in Final CTA (all instances) */
  if (!reducedMotion) {
    $$(".sig-180-wrap").forEach(function (sigWrap) {
      var sigPath = $(".sig-180-path", sigWrap);
      sigWrap.addEventListener("click", function () {
        if (!sigPath) return;
        sigPath.style.transition = "none";
        sigPath.style.strokeDashoffset = "1000";
        sigPath.getBoundingClientRect();
        sigPath.style.transition = "";
        sigPath.style.strokeDashoffset = "0";
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Hover & Click Interactive Process Console (Chapter 4 - Kako radimo)
     ------------------------------------------------------------------------ */
  var processConsole = $("#process-console");

  if (processConsole) {
    var processNav = $(".process-nav", processConsole);
    var pStepBtns = $$(".p-step-btn", processConsole);
    var pPanes = $$(".p-stage-pane", processConsole);
    var pDots = $$(".p-dot", processConsole);
    var pPrev = $("#p-prev");
    var pNext = $("#p-next");
    var activePStep = 0;

    function setProcessStep(idx) {
      var nextIdx = (idx + pPanes.length) % pPanes.length;
      if (nextIdx === activePStep && pPanes[nextIdx].classList.contains("active")) return;
      activePStep = nextIdx;
      if (processNav) {
        processNav.style.setProperty("--step-idx", String(activePStep));
      }
      pStepBtns.forEach(function (btn, i) {
        var on = i === activePStep;
        btn.classList.toggle("active", on);
        btn.setAttribute("aria-selected", on ? "true" : "false");
      });
      pPanes.forEach(function (pane, i) {
        pane.classList.toggle("active", i === activePStep);
      });
      pDots.forEach(function (dot, i) {
        dot.classList.toggle("active", i === activePStep);
      });
    }

    pStepBtns.forEach(function (btn, i) {
      btn.addEventListener("click", function () {
        setProcessStep(i);
      });
      if (finePointer) {
        btn.addEventListener("pointerenter", function () {
          setProcessStep(i);
        });
      }
    });

    pDots.forEach(function (dot, i) {
      dot.addEventListener("click", function () {
        setProcessStep(i);
      });
    });

    if (pPrev) {
      pPrev.addEventListener("click", function () {
        setProcessStep(activePStep - 1);
      });
    }
    if (pNext) {
      pNext.addEventListener("click", function () {
        setProcessStep(activePStep + 1);
      });
    }
    scrollySteps(processConsole, pPanes.length, function (i) {
      setProcessStep(i);
    });
  }

  /* ------------------------------------------------------------------------
     5. Creative "Jedna situacija, dva ugla" Live Coaching Board (Chapter 5)
     ------------------------------------------------------------------------ */
  var SCENARIOS = [
    { problem: "Deca, posao, kuća. Ja sam uvek na kraju liste.", natalija: "Obroci koji se spremaju brže nego što deca kažu „gladan sam“.", andjela: "Treninzi koji staju između dva roditeljska.", result: "Vraćaš se na vrh liste." },
    { problem: "Krećem od ponedeljka. Već treću godinu.", natalija: "Prvi obrok po planu stiže odmah, ponedeljak neka se snađe.", andjela: "Prvi trening je danas, a i utorak je sasvim pristojan dan.", result: "Ti 1 : Ponedeljak 0." },
    { problem: "Treniram tri meseca, a vaga se nije ni pomerila.", natalija: "Vaga meri kilograme, a mi merimo sve ostalo.", andjela: "Čučanj je jači za 20 kilograma, a kilometar brži za ceo minut. Vaga to, nažalost, ne vidi.", result: "Farmerke ti kažu ono što vaga ne zna." }
  ];

  var angleBtns = $$(".angle-btn");
  var angleBoard = $("#angle-board");
  var angleNat = $("#angle-natalija");
  var angleAnd = $("#angle-andjela");
  var angleRes = $("#angle-result");

  if (angleBtns.length && angleBoard) {
    /* Swipe the situation board left/right to move between situations */
    var agX = 0, agY = 0, agOn = false;
    var angleStudio = $("#angle-studio") || angleBoard;
    angleStudio.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1 || e.target.closest(".angle-tabs")) return;
      agOn = true; agX = e.touches[0].clientX; agY = e.touches[0].clientY;
    }, { passive: true });
    angleStudio.addEventListener("touchend", function (e) {
      if (!agOn) return;
      agOn = false;
      var t = e.changedTouches[0];
      var dx = t.clientX - agX, dy = t.clientY - agY;
      if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
      var cur = 0;
      angleBtns.forEach(function (b, i) { if (b.classList.contains("active")) cur = i; });
      var nxt = (cur + (dx < 0 ? 1 : -1) + angleBtns.length) % angleBtns.length;
      angleBtns[nxt].click();
      var tabs = angleBtns[nxt].parentNode;
      if (tabs && tabs.scrollWidth > tabs.clientWidth) {
        tabs.scrollTo({ left: angleBtns[nxt].offsetLeft - (tabs.clientWidth - angleBtns[nxt].offsetWidth) / 2, behavior: "smooth" });
      }
    }, { passive: true });

    angleBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = parseInt(btn.getAttribute("data-scenario") || "0", 10);
        var data = SCENARIOS[idx];
        if (!data) return;

        angleBtns.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("active", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });

        angleBoard.classList.add("swapping");
        setTimeout(function () {
          if (angleNat) angleNat.textContent = data.natalija;
          if (angleAnd) angleAnd.textContent = data.andjela;
          if (angleRes) angleRes.textContent = data.result;
          var angleProb = document.getElementById("angle-problem");
          if (angleProb && data.problem) angleProb.textContent = "\u201E" + data.problem + "\u201C";
          angleBoard.classList.remove("swapping");
          angleBoard.classList.remove("rev");
          void angleBoard.offsetWidth;
          angleBoard.classList.add("rev");
        }, 170);
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Fluid Section-to-Section Sheet Transitions, Scroll Reveals & Week Rings
     ------------------------------------------------------------------------ */
  var sheets = $$(".sec-sheet");
  if (!reducedMotion && "IntersectionObserver" in window) {
    var sheetIo = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("sheet-in");
            sheetIo.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: "0px 0px -6% 0px" }
    );
    sheets.forEach(function (sec) {
      sheetIo.observe(sec);
    });

    var rvIo = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            rvIo.unobserve(entry.target);
          }
        });
      },
      { threshold: 0, rootMargin: "0px 0px 8% 0px" }
    );
    $$(".rv").forEach(function (el) {
      rvIo.observe(el);
    });
  } else {
    sheets.forEach(function (sec) {
      sec.classList.add("sheet-in");
    });
    $$(".rv").forEach(function (el) {
      el.classList.add("in");
    });
  }

  var ringEls = $$("[data-ring-pct]");
  function resetRings() {
    ringEls.forEach(function (circle) {
      var r = parseFloat(circle.getAttribute("r")) || 40;
      var c = 2 * Math.PI * r;
      circle.style.transition = "none";
      circle.style.strokeDasharray = String(c);
      circle.style.strokeDashoffset = String(c);
      circle.getBoundingClientRect();
      circle.style.transition = "";
    });
  }

  function fillRings() {
    ringEls.forEach(function (circle) {
      var r = parseFloat(circle.getAttribute("r")) || 40;
      var pct = parseFloat(circle.getAttribute("data-ring-pct")) || 0;
      var c = 2 * Math.PI * r;
      circle.style.strokeDasharray = String(c);
      circle.style.strokeDashoffset = String(c * (1 - clamp(pct, 0, 1)));
    });
  }

  var ringsHost = $("#week-rings-card");
  if (ringsHost && !reducedMotion && "IntersectionObserver" in window) {
    resetRings();
    var ringIo = new IntersectionObserver(
      function (entries) {
        if (entries[0].isIntersecting) {
          requestAnimationFrame(fillRings);
          ringIo.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    ringIo.observe(ringsHost);
  } else {
    fillRings();
  }

  /* Week facts drive the phone beside them: hover, focus or tap */
  var weekPhone = $("#week-iphone");
  var weekFacts = $$("[data-week-focus]");
  if (weekPhone && weekFacts.length) {
    var weekModes = ["rings", "planb", "live"];
    var setWeekFocus = function (mode) {
      weekModes.forEach(function (m) {
        weekPhone.classList.toggle("wk-" + m, m === mode);
      });
      weekPhone.classList.toggle("wk-on", !!mode);
      weekFacts.forEach(function (el) {
        el.classList.toggle("is-on", el.getAttribute("data-week-focus") === mode);
      });
      if (mode && window.innerWidth < 1024) {
        var wkTarget = weekPhone.querySelector(mode === "rings" ? ".rings-card" : mode === "planb" ? ".today-item" : ".wk-live");
        if (wkTarget) {
          var wkR = wkTarget.getBoundingClientRect();
          if (wkR.bottom > window.innerHeight - 12 || wkR.top < 70) {
            window.scrollBy({ top: wkR.top - (window.innerHeight - wkR.height) / 2, behavior: reducedMotion ? "auto" : "smooth" });
          }
        }
      }
      if (mode === "rings" && !reducedMotion) {
        resetRings();
        requestAnimationFrame(function () { requestAnimationFrame(fillRings); });
      }
    };
    var weekCur = "";
    var weekPtr = 0;
    var weekPtrType = "";
    weekFacts.forEach(function (el) {
      var mode = el.getAttribute("data-week-focus");
      el.addEventListener("pointerenter", function (e) {
        if (e.pointerType !== "mouse") return;
        weekCur = mode; setWeekFocus(mode);
      });
      el.addEventListener("pointerdown", function (e) { weekPtr = Date.now(); weekPtrType = e.pointerType || "touch"; });
      el.addEventListener("focus", function () {
        if (Date.now() - weekPtr < 600) return;
        weekCur = mode; setWeekFocus(mode);
      });
      el.addEventListener("click", function () {
        if (weekPtrType === "mouse" && Date.now() - weekPtr < 1500) return;
        weekCur = weekCur === mode ? "" : mode;
        setWeekFocus(weekCur);
      });
    });
    var weekFactsWrap = weekFacts[0].parentNode;
    weekFactsWrap.addEventListener("pointerleave", function (e) {
      if (e.pointerType !== "mouse") return;
      weekCur = ""; setWeekFocus("");
    });
  }

  /* ------------------------------------------------------------------------
     7. Multi-Page Router, Light-First Navigation & Dark Section Detection
     ------------------------------------------------------------------------ */
  var nav = $("#nav");
  var prog = $("#prog");
  var darkSections = $$(".dark-sec, .cinema-stage");
  var sitePages = $$(".site-page");
  var routeLinks = $$("[data-route]");

  var ROUTE_META = {
    home: { hash: "", title: "Natalija & Anđela | Sistem 180" },
    aplikacija: { hash: "#aplikacija", title: "Aplikacija Sistem 180 | Natalija & Anđela" },
    "o-nama": { hash: "#o-nama", title: "O nama | Natalija & Anđela" },
    pitanja: { hash: "#pitanja", title: "Pitanja i saradnja | Natalija & Anđela" },
  };

  function resolvePageFromLocation() {
    var h = (window.location.hash || "").toLowerCase();
    if (h === "#program" || h === "#kako" || h === "#za-koga") return "home";
    if (h === "#aplikacija") return "aplikacija";
    if (h === "#o-nama") return "o-nama";
    if (h === "#pitanja") return "pitanja";
    if (h === "#pocetna" || h === "#vrh") return "home";
    var p = (window.location.pathname || "/").replace(/\/+$/, "").toLowerCase();
    if (p.endsWith("/program")) return "home";
    if (p.endsWith("/aplikacija")) return "aplikacija";
    if (p.endsWith("/o-nama")) return "o-nama";
    if (p.endsWith("/pitanja")) return "pitanja";
    return "home";
  }

  function revealImmediateInPage(pageEl) {
    if (!pageEl) return;
    $$(".sec-sheet, .rv", pageEl).forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.96) {
        if (el.classList.contains("sec-sheet")) el.classList.add("sheet-in");
        if (el.classList.contains("rv")) el.classList.add("in");
      }
    });
  }

  var activePageKey = "home";

  function activatePage(pageKey, opts) {
    var key = ROUTE_META[pageKey] ? pageKey : "home";
    var options = opts || {};
    activePageKey = key;

    var activeEl = null;
    sitePages.forEach(function (pageEl) {
      var isTarget = pageEl.getAttribute("data-page") === key;
      pageEl.hidden = !isTarget;
      pageEl.classList.toggle("active", isTarget);
      if (isTarget) activeEl = pageEl;
    });

    routeLinks.forEach(function (a) {
      var target = a.getAttribute("data-route");
      if (a.classList.contains("brand") || a.classList.contains("closing-mark")) return;
      a.classList.toggle("active", target === key);
      if (target === key) {
        a.setAttribute("aria-current", "page");
      } else {
        a.removeAttribute("aria-current");
      }
    });

    document.title = ROUTE_META[key].title;

    if (options.pushHistory) {
      var targetHash = options.hash || ROUTE_META[key].hash;
      var baseUrl = window.location.pathname + window.location.search;
      var nextUrl = baseUrl + targetHash;
      if (window.location.pathname + window.location.search + window.location.hash !== nextUrl) {
        try {
          window.history.pushState({ page: key }, "", nextUrl);
        } catch (err) {
          // Ignore sandboxed history errors
        }
      }
    }

    /* a page switch cancels any inertial scroll still running from the old page */
    if (window.naLenis) window.naLenis.scrollTo(window.scrollY, { immediate: true, force: true });
    if (options.scrollToId) {
      var anchor = $(options.scrollToId);
      if (anchor) {
        anchor.scrollIntoView({ behavior: "smooth" });
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      }
    } else if (!options.preserveScroll) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      if (window.naLenis) window.naLenis.scrollTo(0, { immediate: true, force: true });
    }

    requestAnimationFrame(function () {
      revealImmediateInPage(activeEl);
      if (key === "aplikacija") {
        if (!reducedMotion) {
          resetRings();
          setTimeout(fillRings, 140);
        } else {
          fillRings();
        }
      }
      updateChrome();
      if (typeof updateCinemaTarget === "function") updateCinemaTarget(true);
    });
  }

  routeLinks.forEach(function (link) {
    link.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      var targetPage = link.getAttribute("data-route") || "home";
      setMenu(false);
      if (targetPage === "program") { activatePage("home", { pushHistory: true, hash: "#program", scrollToId: "#program" }); return; }
      activatePage(targetPage, { pushHistory: true });
    });
  });

  function syncPageFromUrl() {
    var h = (window.location.hash || "").toLowerCase();
    if (h === "#prijava") return;
    activatePage(resolvePageFromLocation(), { pushHistory: false, scrollToId: h === "#program" ? "#program" : null });
  }

  window.addEventListener("popstate", syncPageFromUrl);
  window.addEventListener("hashchange", syncPageFromUrl);

  function updateChrome() {
    var doc = document.documentElement;
    /* All reads first, then writes, so scrolling never forces an extra layout */
    var maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
    var navProbeY = 37;
    var onDark = darkSections.some(function (sec) {
      var r = sec.getBoundingClientRect();
      return r.height > 0 && r.top <= navProbeY && r.bottom >= navProbeY;
    });
    if (prog) {
      prog.style.transform = "scaleX(" + clamp(window.scrollY / maxScroll, 0, 1) + ")";
    }
    if (nav) nav.classList.toggle("on-dark", onDark);
    if (prog) prog.classList.toggle("on-dark", onDark);
  }

  /* Mobile Menu */
  var burger = $("#burger");
  var msheet = $("#msheet");
  function setMenu(open) {
    if (!burger || !msheet) return;
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    msheet.classList.toggle("open", open);
    document.body.style.overflow = open ? "hidden" : "";
  }
  if (burger && msheet) {
    burger.addEventListener("click", function () {
      setMenu(burger.getAttribute("aria-expanded") !== "true");
    });
    $$("a", msheet).forEach(function (a) {
      a.addEventListener("click", function () {
        setMenu(false);
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. Spring-Damped Cinematic Scroll-Driven 3D iPhone Stage (Desktop + Mobile)
     ------------------------------------------------------------------------ */
  var track = $("#cinema-track");
  var rig = $("#phone-rig");
  var screenViews = $$(".screen-view");
  var storyPanels = $$(".story-panel");
  var chapBtns = $$(".chap-btn");
  var callouts = $("#stage-callouts");
  var phoneNavItems = $$(".stage-nav-it");
  var bigMetricEl = $("#big-1rm");
  var progLinePath = $("#prog-line-path");
  var weekPhoneEl = $("#week-iphone");
  var metricAnimated = false;
  var currentScene = 0;

  /* Desktop alternating 3D keyframes synced with left/right story panels:
     Scene 0 (Snaga · panel left)    -> phone sweeps in on RIGHT (px +195, ry -15)
     Scene 1 (Trčanje · panel right) -> 3D turn across to LEFT  (px -195, ry +16)
     Scene 2 (Ishrana · panel left)  -> 3D turn across to RIGHT (px +195, ry -16)
     Scene 3 (Analitika · panel right)-> 3D turn across to LEFT (px -200, ry +14) */
  var DESKTOP_KEYFRAMES = [
    { p: 0.0, px: 210, py: 22, rx: 24, ry: -28, rz: 10, sc: 0.94 },
    { p: 0.11, px: 195, py: 0, rx: 7, ry: -15, rz: 1, sc: 1.02 },
    { p: 0.23, px: 195, py: 0, rx: 6, ry: -14, rz: 0, sc: 1.0 },
    { p: 0.34, px: -195, py: 0, rx: 8, ry: 17, rz: -2, sc: 1.02 },
    { p: 0.49, px: -195, py: 0, rx: 6, ry: 14, rz: 0, sc: 1.0 },
    { p: 0.6, px: 195, py: 0, rx: 8, ry: -17, rz: 2, sc: 1.02 },
    { p: 0.72, px: 195, py: 0, rx: 6, ry: -14, rz: 0, sc: 1.0 },
    { p: 0.81, px: -200, py: 0, rx: 6, ry: 15, rz: -1, sc: 1.01 },
    { p: 0.9, px: -200, py: 0, rx: 4, ry: 12, rz: 0, sc: 1.0 },
    { p: 1.0, px: -200, py: 0, rx: 4, ry: 12, rz: 0, sc: 1.0 },
  ];

  /* Mobile scroll-driven 3D turning keyframes (centered phone rotates dynamically on scroll) */
  var MOBILE_KEYFRAMES = [
    { p: 0.0, px: 0, py: 12, rx: 20, ry: -24, rz: 6, sc: 0.94 },
    { p: 0.11, px: 0, py: 0, rx: 5, ry: -10, rz: 0.5, sc: 1.0 },
    { p: 0.23, px: 0, py: 0, rx: 4, ry: -8, rz: 0, sc: 1.0 },
    { p: 0.28, px: 0, py: -4, rx: 12, ry: 34, rz: -4, sc: 0.94 },
    { p: 0.36, px: 0, py: 0, rx: 5, ry: 11, rz: -0.5, sc: 1.0 },
    { p: 0.48, px: 0, py: 0, rx: 4, ry: 8, rz: 0, sc: 1.0 },
    { p: 0.54, px: 0, py: -4, rx: 12, ry: -34, rz: 4, sc: 0.94 },
    { p: 0.62, px: 0, py: 0, rx: 5, ry: -11, rz: 0.5, sc: 1.0 },
    { p: 0.74, px: 0, py: 0, rx: 4, ry: -8, rz: 0, sc: 1.0 },
    { p: 0.8, px: 0, py: -4, rx: 10, ry: 30, rz: -3, sc: 0.95 },
    { p: 0.88, px: 0, py: 0, rx: 4, ry: 9, rz: 0, sc: 1.0 },
    { p: 1.0, px: 0, py: 0, rx: 3, ry: 6, rz: 0, sc: 1.0 },
  ];

  var curPose = { px: 210, py: 22, rx: 24, ry: -28, rz: 10, sc: 0.94 };
  var tgtPose = { px: 210, py: 22, rx: 24, ry: -28, rz: 10, sc: 0.94 };
  var springRunning = false;

  function animateProgressChart() {
    if (!progLinePath) return;
    if (reducedMotion) {
      progLinePath.style.strokeDashoffset = "0";
      return;
    }
    progLinePath.style.transition = "none";
    progLinePath.style.strokeDashoffset = "100";
    progLinePath.getBoundingClientRect();
    progLinePath.style.transition = "";
    requestAnimationFrame(function () {
      progLinePath.style.strokeDashoffset = "0";
    });
  }

  function animateBigMetric() {
    if (!bigMetricEl || metricAnimated) return;
    metricAnimated = true;
    if (reducedMotion) {
      bigMetricEl.innerHTML = '72,5<span>kg</span>';
      return;
    }
    var start = performance.now();
    var from = 58.0;
    var to = 72.5;
    var duration = 900;
    (function tick(now) {
      var k = clamp((now - start) / duration, 0, 1);
      var eased = 1 - Math.pow(1 - k, 3);
      var val = (from + (to - from) * eased).toFixed(1).replace(".", ",");
      bigMetricEl.innerHTML = val + "<span>kg</span>";
      if (k < 1) requestAnimationFrame(tick);
    })(start);
  }

  var cinemaStageEl = document.querySelector(".cinema-stage");
  function setScene(index) {
    currentScene = index;
    if (cinemaStageEl) cinemaStageEl.setAttribute("data-scene", String(index));
    screenViews.forEach(function (el, i) {
      el.classList.toggle("active", i === index);
    });
    storyPanels.forEach(function (el, i) {
      el.classList.toggle("active", i === index);
    });
    chapBtns.forEach(function (btn, i) {
      btn.classList.toggle("active", i === index);
      btn.setAttribute("aria-current", i === index ? "step" : "false");
    });
    phoneNavItems.forEach(function (it) {
      var sc = (it.getAttribute("data-nav-scenes") || "").split(",");
      it.classList.toggle("on", sc.indexOf(String(index)) !== -1);
    });
    if (index === 3) {
      animateBigMetric();
      animateProgressChart();
    }
  }

  /* iOS toolbars change innerHeight while scrolling. Track a stable height so the phone does not jump. */
  var stableW = window.innerWidth;
  var stableH = window.innerHeight;
  function syncStableViewport() {
    if (window.innerWidth !== stableW || Math.abs(window.innerHeight - stableH) > 160) {
      stableW = window.innerWidth;
      stableH = window.innerHeight;
      return true;
    }
    return false;
  }

  function getMobileBaseScale() {
    var availH = Math.max(460, stableH - 64);
    var storyReserve = window.innerWidth < 480 ? 215 : 195;
    var phoneNaturalH = window.innerWidth <= 380 ? 618 : 636;
    return clamp((availH - storyReserve) / phoneNaturalH, 0.54, 0.86);
  }

  function sampleKeyframes(p, isMobile) {
    var frames = isMobile ? MOBILE_KEYFRAMES : DESKTOP_KEYFRAMES;
    var scaleX = isMobile ? 0 : clamp((window.innerWidth - 1024) / 380, 0.72, 1.05);
    var baseScale = isMobile ? getMobileBaseScale() : 1;

    for (var i = 0; i < frames.length - 1; i++) {
      var a = frames[i];
      var b = frames[i + 1];
      if (p >= a.p && p <= b.p) {
        var local = b.p === a.p ? 0 : easeInOut((p - a.p) / (b.p - a.p));
        return {
          px: lerp(a.px, b.px, local) * scaleX,
          py: lerp(a.py, b.py, local),
          rx: lerp(a.rx, b.rx, local),
          ry: lerp(a.ry, b.ry, local),
          rz: lerp(a.rz, b.rz, local),
          sc: lerp(a.sc, b.sc, local) * baseScale,
        };
      }
    }
    var last = frames[frames.length - 1];
    return {
      px: last.px * scaleX,
      py: last.py,
      rx: last.rx,
      ry: last.ry,
      rz: last.rz,
      sc: last.sc * baseScale,
    };
  }

  function applyPose(pose) {
    if (!rig) return;
    /* Direct transform: custom properties would restyle the whole phone every frame */
    rig.style.transform =
      "translate3d(" + pose.px.toFixed(2) + "px," + pose.py.toFixed(2) + "px,0)" +
      " rotateX(" + pose.rx.toFixed(2) + "deg)" +
      " rotateY(" + pose.ry.toFixed(2) + "deg)" +
      " rotateZ(" + pose.rz.toFixed(2) + "deg)" +
      " scale(" + pose.sc.toFixed(4) + ")";
  }

  function stepSpring() {
    var ease = 0.16;
    var diff = 0;
    ["px", "py", "rx", "ry", "rz", "sc"].forEach(function (k) {
      var d = tgtPose[k] - curPose[k];
      curPose[k] += d * ease;
      diff += Math.abs(d);
    });
    applyPose(curPose);
    if (diff > 0.08) {
      requestAnimationFrame(stepSpring);
    } else {
      curPose = {
        px: tgtPose.px,
        py: tgtPose.py,
        rx: tgtPose.rx,
        ry: tgtPose.ry,
        rz: tgtPose.rz,
        sc: tgtPose.sc,
      };
      applyPose(curPose);
      springRunning = false;
    }
  }

  function updateWeekPhoneScrollTilt() {
    return;
    if (reducedMotion || window.innerWidth >= 1024 || activePageKey !== "aplikacija" || !weekPhoneEl) return;
    var vh = Math.max(1, window.innerHeight);
    var wr = weekPhoneEl.getBoundingClientRect();
    if (wr.height > 0 && wr.bottom > 0 && wr.top < vh) {
      var wp = clamp((wr.top + wr.height * 0.5) / vh - 0.5, -0.5, 0.5);
      weekPhoneEl.style.transform =
        "rotateX(" + (wp * -10).toFixed(2) + "deg) rotateY(" + (wp * 14).toFixed(2) + "deg)";
    }
  }

  /* Phones: the app is a tap/swipe carousel, scroll never drives it */
  var appMq = window.matchMedia("(max-width: 1023px)");
  function isAppTouchMode() { return appMq.matches; }
  function flatPhonePose() {
    if (!rig) return;
    var sc = clamp((window.innerWidth - 56) / 312, 0.7, 0.95);
    var layer = rig.parentElement;
    if (layer) layer.style.height = Math.ceil(636 * sc + 8) + "px";
    curPose = { px: 0, py: 0, rx: 0, ry: 0, rz: 0, sc: sc };
    tgtPose = { px: 0, py: 0, rx: 0, ry: 0, rz: 0, sc: sc };
    applyPose(curPose);
  }
  function updateCinemaTarget(immediate) {
    if (!track || !rig || reducedMotion) return;
    if (isAppTouchMode()) return;
    var isMobile = window.innerWidth < 1024;
    updateWeekPhoneScrollTilt();

    var rect = track.getBoundingClientRect();
    if (rect.height === 0) return;
    var stickyOffset = isMobile ? 64 : 0;
    var stickyH = Math.max(1, (isMobile ? stableH : window.innerHeight) - stickyOffset);
    var scrollable = Math.max(1, rect.height - stickyH);
    var p = clamp((stickyOffset - rect.top) / scrollable, 0, 1);

    tgtPose = sampleKeyframes(p, isMobile);
    if (immediate) {
      curPose = {
        px: tgtPose.px,
        py: tgtPose.py,
        rx: tgtPose.rx,
        ry: tgtPose.ry,
        rz: tgtPose.rz,
        sc: tgtPose.sc,
      };
      applyPose(curPose);
    } else if (!springRunning) {
      springRunning = true;
      requestAnimationFrame(stepSpring);
    }

    var sceneIdx = p < 0.27 ? 0 : p < 0.53 ? 1 : p < 0.76 ? 2 : 3;
    if (sceneIdx !== currentScene) {
      setScene(sceneIdx);
    }

    if (callouts) {
      callouts.classList.toggle("active", !isMobile && p > 0.06 && p < 0.24);
    }
  }

  var CHAPTER_TARGETS = [0.16, 0.42, 0.67, 0.91];
  chapBtns.forEach(function (btn, i) {
    btn.addEventListener("click", function () {
      if (!track || reducedMotion || isAppTouchMode()) {
        setScene(i);
        return;
      }
      var isMobile = window.innerWidth < 1024;
      var stickyOffset = isMobile ? 64 : 0;
      var top = track.getBoundingClientRect().top + window.scrollY - stickyOffset;
      var scrollable = Math.max(1, track.offsetHeight - ((isMobile ? stableH : window.innerHeight) - stickyOffset));
      window.scrollTo({
        top: top + scrollable * CHAPTER_TARGETS[i],
        behavior: "smooth",
      });
    });
  });

  /* Swipe across the app stage to move between screens (phones) */
  if (cinemaStageEl) {
    var swX = 0, swY = 0, swOn = false;
    cinemaStageEl.addEventListener("touchstart", function (e) {
      if (!isAppTouchMode() || e.touches.length !== 1) return;
      swOn = true; swX = e.touches[0].clientX; swY = e.touches[0].clientY;
    }, { passive: true });
    cinemaStageEl.addEventListener("touchend", function (e) {
      if (!swOn) return;
      swOn = false;
      var t = e.changedTouches[0];
      var dx = t.clientX - swX, dy = t.clientY - swY;
      if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
      var n = chapBtns.length || 4;
      setScene(clamp(currentScene + (dx < 0 ? 1 : -1), 0, n - 1));
    }, { passive: true });
  }
  function syncAppMode() {
    if (isAppTouchMode()) { flatPhonePose(); if (callouts) callouts.classList.remove("active"); }
    else { if (rig && rig.parentElement) rig.parentElement.style.height = ""; updateCinemaTarget(true); }
  }
  if (appMq.addEventListener) appMq.addEventListener("change", syncAppMode);

  /* Interactive Set Checkboxes inside WorkoutLogger */
  var restReadout = $("#wl-rest-time");
  var restSeconds = 105;
  var restInterval = null;

  function formatSec(s) {
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ":" + (r < 10 ? "0" : "") + r;
  }

  function startRestTimer() {
    if (!restReadout) return;
    if (restInterval) clearInterval(restInterval);
    restSeconds = 120;
    restReadout.textContent = formatSec(restSeconds);
    restInterval = setInterval(function () {
      restSeconds = Math.max(0, restSeconds - 1);
      restReadout.textContent = restSeconds === 0 ? "Gotovo" : formatSec(restSeconds);
      if (restSeconds === 0) {
        clearInterval(restInterval);
        restInterval = null;
      }
    }, 1000);
  }

  $$(".wl-chk").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var on = !btn.classList.contains("on");
      btn.classList.toggle("on", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      var row = btn.closest(".wl-row");
      if (row) row.classList.toggle("done", on);
      if (on) startRestTimer();
    });
  });

  setScene(0);

  var rafPending = false;
  function onScroll() {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(function () {
      rafPending = false;
      updateCinemaTarget(false);
      updateChrome();
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener(
    "resize",
    function () {
      var real = syncStableViewport();
      updateChrome();
      if (isAppTouchMode()) { if (real) flatPhonePose(); }
      else updateCinemaTarget(true);
    },
    { passive: true }
  );
  updateChrome();
  syncAppMode();

  /* Activate initial page from URL path or hash */
  activatePage(resolvePageFromLocation(), {
    pushHistory: false,
    scrollToId: window.location.hash === "#kako" ? "#kako" : (window.location.hash === "#program" ? "#program" : ""),
  });

  /* Phone posters + O nama film plays only while visible */
  var phoneMq = window.matchMedia ? window.matchMedia("(max-width: 700px)") : null;
  $$("video[data-poster-m]").forEach(function (v) {
    if (phoneMq && phoneMq.matches) v.setAttribute("poster", v.getAttribute("data-poster-m"));
  });
  var aboutFilm = $(".about-film-video");
  if (aboutFilm) {
    aboutFilm.removeAttribute("autoplay");
    var aboutReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if ("IntersectionObserver" in window && !aboutReduced) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            aboutFilm.preload = "auto";
            var pr = aboutFilm.play();
            if (pr && pr.catch) pr.catch(function () {});
          } else if (!aboutFilm.paused) {
            aboutFilm.pause();
          }
        });
      }, { threshold: 0.3 }).observe(aboutFilm);
    }
  }

  /* ------------------------------------------------------------------------
     9. Hero VSL Player
     ------------------------------------------------------------------------ */
  var film = $("#film-video");
  var filmBox = $("#vsl");
  var filmToggle = $("#film-toggle");

  if (film && filmBox) {
    var filmReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var filmUserPaused = filmReduced;
    var filmSetState = function () {
      filmBox.classList.toggle("is-paused", film.paused);
      if (filmToggle) filmToggle.setAttribute("aria-label", film.paused ? "Pusti video" : "Pauziraj video");
    };
    var filmPlay = function () {
      var pr = film.play();
      if (pr && pr.catch) pr.catch(function () { filmSetState(); });
    };
    film.addEventListener("play", filmSetState);
    film.addEventListener("pause", filmSetState);
    film.addEventListener("playing", function () { filmBox.classList.add("is-live"); });
    filmSetState();

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting && !filmUserPaused) {
            if (film.preload !== "auto") film.preload = "auto";
            filmPlay();
          } else if (!en.isIntersecting && !film.paused) {
            film.pause();
          }
        });
      }, { threshold: 0.35 }).observe(filmBox);
    } else if (!filmUserPaused) {
      filmPlay();
    }

    if (filmToggle) {
      filmToggle.addEventListener("click", function () {
        if (film.paused) {
          filmUserPaused = false;
          filmPlay();
        } else {
          filmUserPaused = true;
          film.pause();
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     10. Interactive Saradnja Plan Selector (3 meseca / 6 meseci)
     ------------------------------------------------------------------------ */
  var selectedPlan = "6 meseci";
  var planCards = $$(".plan-card");
  planCards.forEach(function (card) {
    card.addEventListener("click", function () {
      selectedPlan = card.getAttribute("data-plan") || selectedPlan;
      planCards.forEach(function (c) {
        var on = c.getAttribute("data-plan") === selectedPlan;
        c.classList.toggle("selected", on);
        c.setAttribute("aria-pressed", on ? "true" : "false");
      });
    });
  });

  /* ------------------------------------------------------------------------
     11. Smooth Accessible FAQ Accordion
     ------------------------------------------------------------------------ */
  $$(".faq-item").forEach(function (det) {
    var summary = $("summary", det);
    var ans = $(".faq-ans", det);
    if (!summary || !ans) return;
    summary.addEventListener("click", function (e) {
      if (reducedMotion) return;
      e.preventDefault();
      if (det.open) {
        ans.style.height = ans.scrollHeight + "px";
        requestAnimationFrame(function () {
          ans.style.height = "0px";
        });
        setTimeout(function () {
          det.open = false;
          ans.style.height = "";
        }, 340);
      } else {
        $$(".faq-item[open]").forEach(function (other) {
          if (other !== det) {
            var os = $("summary", other);
            if (os) os.click();
          }
        });
        det.open = true;
        var targetH = ans.scrollHeight;
        ans.style.height = "0px";
        requestAnimationFrame(function () {
          ans.style.height = targetH + "px";
        });
        setTimeout(function () {
          ans.style.height = "";
        }, 350);
      }
    });
  });

  /* ------------------------------------------------------------------------
     12. Preserved Multi-Step Application Modal (#prijava)
     ------------------------------------------------------------------------ */
  var modal = $("#prijava");
  var form = $("#pform");
  var steps = $$(".q", form);
  var backBtn = $("#pback");
  var nextBtn = $("#pnext");
  var bar = $("#pbar");
  var errEl = $("#perr");
  var doneEl = $("#pdone");
  var doneMsg = $("#pdone-msg");
  var pcal = $("#pcal");
  var pfallback = $("#pfallback");
  var pout = $("#pout");
  var pcopy = $("#pcopy");
  var stepIdx = 0;
  var lastFocused = null;

  function showStep(i) {
    stepIdx = i;
    steps.forEach(function (s, j) {
      s.hidden = j !== i;
    });
    if (backBtn) backBtn.hidden = i === 0;
    if (nextBtn) {
      nextBtn.innerHTML =
        i === steps.length - 1
          ? 'Pošalji prijavu <span class="arr" aria-hidden="true">→</span>'
          : 'Dalje <span class="arr" aria-hidden="true">→</span>';
    }
    if (bar) {
      bar.style.width = ((i + 1) / steps.length) * 100 + "%";
    }
    if (errEl) errEl.hidden = true;
  }

  function openModal(prefill) {
    if (!modal || !form) return;
    lastFocused = document.activeElement;
    if (prefill) {
      if (prefill.ime) $("#p-ime").value = prefill.ime;
      if (prefill.email) $("#p-email").value = prefill.email;
    }
    form.hidden = false;
    if (doneEl) doneEl.hidden = true;
    var barWrap = $(".bar", modal);
    if (barWrap) barWrap.hidden = false;
    var skipFirst =
      prefill && prefill.ime && prefill.email && /.+@.+\..+/.test(prefill.email);
    showStep(skipFirst ? 1 : 0);
    modal.classList.add("open");
    document.body.style.overflow = "hidden";
    setTimeout(function () {
      var firstField = steps[stepIdx].querySelector("input, button, textarea");
      if (firstField) firstField.focus();
    }, 200);
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove("open");
    document.body.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  $$("[data-apply]").forEach(function (trigger) {
    trigger.addEventListener("click", function (e) {
      e.preventDefault();
      setMenu(false);
      openModal();
    });
  });

  $$("[data-close]").forEach(function (btn) {
    btn.addEventListener("click", closeModal);
  });

  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });
  }

  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal && modal.classList.contains("open")) {
      closeModal();
    }
  });

  $$("form.mini-form").forEach(function (mini) {
    mini.addEventListener("submit", function (e) {
      e.preventDefault();
      var ime = mini.ime ? mini.ime.value.trim() : "";
      var email = mini.email ? mini.email.value.trim() : "";
      openModal({ ime: ime, email: email });
    });
  });

  $$(".opts", form).forEach(function (group) {
    var multi = group.hasAttribute("data-multi");
    $$("button", group).forEach(function (btn) {
      btn.setAttribute("aria-pressed", "false");
      btn.addEventListener("click", function () {
        if (!multi) {
          $$("button", group).forEach(function (other) {
            other.setAttribute("aria-pressed", "false");
          });
        }
        var nextState = btn.getAttribute("aria-pressed") === "true" && multi ? "false" : "true";
        btn.setAttribute("aria-pressed", nextState);
      });
    });
  });

  function picked(group) {
    return $$('button[aria-pressed="true"]', group).map(function (b) {
      return b.textContent;
    });
  }

  function validateStep(i) {
    if (i === 0) {
      if (!$("#p-ime").value.trim()) return "Upiši ime i prezime.";
      if (!/.+@.+\..+/.test($("#p-email").value.trim())) {
        return "Upiši ispravan email da bismo mogle da ti potvrdimo termin.";
      }
    }
    if (i === 1 || i === 2 || i === 4) {
      var missing = $$(".opts", steps[i]).some(function (g) {
        return !picked(g).length;
      });
      if (missing) return "Izaberi odgovor da bismo nastavile.";
    }
    return "";
  }

  if (backBtn) {
    backBtn.addEventListener("click", function () {
      if (stepIdx > 0) showStep(stepIdx - 1);
    });
  }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var msg = validateStep(stepIdx);
      if (msg) {
        errEl.textContent = msg;
        errEl.hidden = false;
        return;
      }
      if (stepIdx < steps.length - 1) {
        showStep(stepIdx + 1);
        return;
      }
      var ime = $("#p-ime").value.trim();
      var email = $("#p-email").value.trim();
      var kon = $("#p-kontakt").value.trim();
      var lines = [
        "Prijava za Sistem 180 · Natalija & Anđela",
        "Ime: " + ime,
        "Email: " + email,
        "Interesovanje: " + selectedPlan,
      ];
      if (kon) lines.push("Kontakt: " + kon);
      $$(".opts", form).forEach(function (g) {
        lines.push(g.getAttribute("data-name") + ": " + picked(g).join(", "));
      });
      var koc = $("#p-kocnica").value.trim();
      if (koc) lines.push("Šta me je kočilo: " + koc);
      var text = lines.join("\n");

      form.hidden = true;
      var barWrap = $(".bar", modal);
      if (barWrap) barWrap.hidden = true;
      doneEl.hidden = false;
      pout.textContent = text;

      var investGroup = $('[data-name="Ulaganje"]', form);
      var notPriority = investGroup && picked(investGroup).join("").indexOf("nije prioritet") > -1;
      if (notPriority) {
        doneMsg.textContent =
          "Hvala na iskrenosti. Možeš i dalje da zakažeš razgovor, a možeš i da nas pratiš na Instagramu dok ne dođe pravi trenutak.";
      }

      if (CAL_URL) {
        var u = new URL(CAL_URL);
        u.searchParams.set("name", ime);
        u.searchParams.set("email", email);
        u.searchParams.set(/calendly\.com/.test(CAL_URL) ? "a1" : "notes", text);
        pcal.href = u.toString();
        pcal.hidden = false;
        pfallback.hidden = true;
      } else {
        pcal.hidden = true;
        pfallback.hidden = false;
        if (!notPriority) {
          doneMsg.textContent =
            "Pošalji nam odgovore u poruci na Instagramu i javljamo ti se sa predlogom termina za razgovor.";
        }
      }
    });
  }

  if (pcopy && pout) {
    pcopy.addEventListener("click", function () {
      var text = pout.textContent;
      var btn = pcopy;
      (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(
        function () {
          btn.textContent = "Kopirano ✓";
        },
        function () {
          var range = document.createRange();
          range.selectNodeContents(pout);
          var sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
          btn.textContent = "Označeno, kopiraj";
        }
      );
    });
  }

  if (window.location.hash === "#prijava") {
    openModal();
  }
})();

/* ==========================================================================
   Editorial motion layer (Dec 14)
   - headings rise word by word from behind a mask as they enter
   - one statement per page lights up word by word while you scroll past it
   - nav links and buttons roll their label on hover
   - soft inertial wheel scrolling on desktop (Lenis), never on touch
   Everything is skipped when the visitor prefers reduced motion.
   ========================================================================== */
(function () {
  "use strict";
  var root = document.getElementById("vrh");
  if (!root) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;
  var docEl = document.documentElement;
  docEl.classList.add("na-motion");

  function each(list, fn) {
    Array.prototype.forEach.call(list, fn);
  }

  /* Wrap every word of an element (keeping <em>, <strong>, <br>) into spans */
  function splitWords(el, outerCls, innerCls) {
    var words = [];
    function walk(node) {
      var kids = Array.prototype.slice.call(node.childNodes);
      kids.forEach(function (child) {
        if (child.nodeType === 3) {
          var parts = child.nodeValue.split(/(\s+)/);
          if (parts.length === 1 && !parts[0]) return;
          var frag = document.createDocumentFragment();
          parts.forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              frag.appendChild(document.createTextNode(part));
              return;
            }
            var outer = document.createElement("span");
            outer.className = outerCls;
            if (innerCls) {
              var inner = document.createElement("span");
              inner.className = innerCls;
              inner.textContent = part;
              outer.appendChild(inner);
            } else {
              outer.textContent = part;
            }
            frag.appendChild(outer);
            words.push(outer);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1 && child.tagName !== "BR" && child.tagName !== "svg") {
          walk(child);
        }
      });
    }
    walk(el);
    return words;
  }

  /* 1. Word-by-word light-up while scrolling past a statement */
  var lights = [];
  each(root.querySelectorAll("[data-light]"), function (el) {
    var words = splitWords(el, "lw");
    if (!words.length) return;
    el.classList.add("light-ready");
    lights.push({ el: el, words: words, lit: 0 });
  });

  function updateLights() {
    var vh = window.innerHeight;
    lights.forEach(function (item) {
      var r = item.el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2 || r.height === 0) return;
      /* starts lighting when the line reaches 85% of the screen, done at 45% */
      var start = vh * 0.85;
      var end = vh * 0.45 - r.height * 0.5;
      var p = (start - r.top) / (start - end);
      if (p < 0) p = 0;
      if (p > 1) p = 1;
      var n = Math.round(p * item.words.length);
      if (n === item.lit) return;
      for (var i = Math.min(n, item.lit); i < Math.max(n, item.lit); i++) {
        item.words[i].classList.toggle("on", i < n);
      }
      item.lit = n;
    });
  }

  /* 2. Headings rise word by word as they come into view */
  var heads = [];
  each(root.querySelectorAll("h1, h2"), function (h) {
    if (h.hasAttribute("data-light") || h.closest(".cinema-stage, #prijava")) return;
    var words = splitWords(h, "mw", "mw-i");
    words.forEach(function (w, i) {
      w.firstChild.style.transitionDelay = Math.min(i * 55, 650) + "ms";
    });
    h.classList.add("split-ready");
    heads.push(h);
  });
  var headIo = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("split-in");
          headIo.unobserve(entry.target);
        }
      });
    },
    { threshold: 0, rootMargin: "0px 0px -8% 0px" }
  );
  heads.forEach(function (h) {
    headIo.observe(h);
  });

  /* 3. Rolling labels on hover (desktop only) */
  if (fine) {
    var rollTargets = document.querySelectorAll("#vrh a.btn, #vrh .btn[type=submit]");
    each(rollTargets, function (el) {
      if (el.closest("#prijava") || el.querySelector(".roll")) return;
      each(Array.prototype.slice.call(el.childNodes), function (node) {
        if (node.nodeType !== 3 || !node.nodeValue.trim()) return;
        var label = node.nodeValue.trim();
        var roll = document.createElement("span");
        roll.className = "roll";
        var inner = document.createElement("span");
        inner.className = "roll-i";
        inner.setAttribute("data-t", label);
        inner.textContent = label;
        roll.appendChild(inner);
        var lead = /^\s/.test(node.nodeValue) ? " " : "";
        var tail = /\s$/.test(node.nodeValue) ? " " : "";
        var frag = document.createDocumentFragment();
        if (lead) frag.appendChild(document.createTextNode(lead));
        frag.appendChild(roll);
        if (tail) frag.appendChild(document.createTextNode(tail));
        el.replaceChild(frag, node);
      });
      el.classList.add("has-roll");
    });
  }

  /* 4. Scroll loop: one rAF per frame, only while something scrolls */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      updateLights();
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  window.addEventListener("hashchange", function () {
    setTimeout(onScroll, 60);
  });
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("[data-route]")) setTimeout(onScroll, 80);
  });
  onScroll();

  /* 5. Soft inertial wheel scrolling on desktop */
  if (fine) {
    var startLenis = function () {
      if (!window.Lenis || window.naLenis) return;
      var lenis = new window.Lenis({
        lerp: 0.11,
        wheelMultiplier: 0.95,
        smoothWheel: true,
        syncTouch: false,
        prevent: function (node) {
          return !!(node.closest && node.closest("#prijava, #msheet, [data-lenis-prevent]"));
        },
      });
      window.naLenis = lenis;
      function raf(t) {
        lenis.raf(t);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
      /* pause while the application form or mobile menu is open */
      var lockTargets = [document.getElementById("prijava"), document.getElementById("msheet")];
      var syncLock = function () {
        var locked = lockTargets.some(function (n) {
          return n && n.classList.contains("open");
        });
        if (locked) lenis.stop();
        else lenis.start();
      };
      if ("MutationObserver" in window) {
        var mo = new MutationObserver(syncLock);
        lockTargets.forEach(function (n) {
          if (n) mo.observe(n, { attributes: true, attributeFilter: ["class"] });
        });
      }
    };
    var s = document.createElement("script");
    s.src = "./public/assets/js/lenis.min.js";
    s.async = true;
    s.onload = startLenis;
    document.head.appendChild(s);
  }

  /* Početna: dugme vodi do koraka saradnje na istoj strani */
  Array.prototype.forEach.call(document.querySelectorAll("[data-scroll]"), function (a) {
    a.addEventListener("click", function (e) {
      var t = document.querySelector(a.getAttribute("data-scroll"));
      if (!t) return;
      e.preventDefault();
      var y = t.getBoundingClientRect().top + window.scrollY - 64;
      if (window.naLenis) window.naLenis.scrollTo(y);
      else window.scrollTo({ top: y, behavior: "smooth" });
    });
  });

  /* Početna: 4 koraka. Blok stoji, a skrol vozi karte s desna na levo (01 -> 04 -> Sistem 180) */
  (function () {
    var track = document.getElementById("hs-track");
    var rail = document.getElementById("hs-rail");
    if (!track || !rail) return;
    var cards = Array.prototype.slice.call(rail.querySelectorAll(".hs-card[data-k]"));
    var steps = Array.prototype.slice.call(track.querySelectorAll(".hs-step"));
    var view = rail.parentNode;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var last = -1, ticking = false;
    function setIdx(i) {
      if (i === last) return;
      last = i;
      cards.forEach(function (el, k) { el.classList.toggle("is-active", k === i); el.classList.toggle("is-done", k < i); });
      steps.forEach(function (el, k) { el.classList.toggle("is-active", k === i); el.classList.toggle("is-done", k < i); });
    }
    if (reduce) {
      track.classList.add("hs-free");
      setIdx(0);
      return;
    }
    track.classList.add("hs-on");
    function span() { return track.offsetHeight - track.firstElementChild.offsetHeight; }
    function update() {
      ticking = false;
      var sp = span();
      var p = sp > 0 ? Math.min(1, Math.max(0, -track.getBoundingClientRect().top / sp)) : 1;
      var n = cards.length;
      steps.forEach(function (el, k) {
        var f = Math.min(1, Math.max(0, p * n - k));
        el.style.setProperty("--f", f.toFixed(3));
      });
      setIdx(Math.min(n - 1, Math.floor(p * n * 0.999)));
    }
    function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", req);
    steps.forEach(function (el, k) {
      el.addEventListener("click", function () {
        var y = track.getBoundingClientRect().top + window.scrollY + span() * ((k + 0.5) / cards.length);
        if (window.naLenis) window.naLenis.scrollTo(y); else window.scrollTo({ top: y, behavior: "smooth" });
      });
    });
    update();
  })();

  /* Početna: telefoni se rašire kad sekcija uđe u ekran; na telefonu prevlačenje sa tačkama */
  (function () {
    var box = document.getElementById("appx");
    var row = document.getElementById("appx-row");
    if (!box || !row) return;
    var items = Array.prototype.slice.call(row.querySelectorAll(".appx-item"));
    var dots = box.querySelectorAll(".appx-dots i");
    var fanMq = window.matchMedia("(min-width: 901px) and (prefers-reduced-motion: no-preference)");
    if (fanMq.matches) {
      /* desktop: telefoni se na skrol razvijaju iz špila u lepezu, pa lebde */
      box.classList.add("appx-scrub");
      var fanTick = false, lastE = -1;
      var fanStep = function () {
        fanTick = false;
        var r = box.getBoundingClientRect(), vh = window.innerHeight;
        var p = (vh * 0.85 - r.top) / (vh * 0.55);
        p = p < 0 ? 0 : p > 1 ? 1 : p;
        var e = 1 - Math.pow(1 - p, 3);
        if (Math.abs(e - lastE) < 0.002) return;
        lastE = e;
        items.forEach(function (it, i) {
          var off = i - 2, k = 1 - e;
          var tx = -off * 100 * k, ty = 60 * k + (i % 2 === 0 && i !== 2 ? 26 * e : 0);
          var sc = 0.84 + 0.16 * e, rz = off * 5 * k, ry = -off * 18 * k;
          it.style.transform = "translate3d(" + tx.toFixed(2) + "%," + ty.toFixed(1) + "px,0) perspective(900px) rotateY(" + ry.toFixed(2) + "deg) rotate(" + rz.toFixed(2) + "deg) scale(" + sc.toFixed(3) + ")";
          it.style.opacity = i === 2 ? "1" : String(Math.min(1, 0.25 + e * 1.4).toFixed(2));
        });
        box.classList.toggle("is-open", e > 0.92);
      };
      window.addEventListener("scroll", function () { if (!fanTick) { fanTick = true; requestAnimationFrame(fanStep); } }, { passive: true });
      window.addEventListener("resize", function () { lastE = -1; fanStep(); });
      fanStep();
    } else if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting) { box.classList.add("is-open"); io.disconnect(); }
      }, { threshold: 0.3 });
      io.observe(box);
    } else box.classList.add("is-open");
    var cur = -1;
    function mark() {
      var mid = row.scrollLeft + row.clientWidth / 2, best = 0, bd = 1e9;
      items.forEach(function (it, k) {
        var c = it.offsetLeft + it.offsetWidth / 2;
        var d = Math.abs(c - mid);
        if (d < bd) { bd = d; best = k; }
      });
      if (best === cur) return;
      cur = best;
      items.forEach(function (it, k) { it.classList.toggle("is-cur", k === best); });
      Array.prototype.forEach.call(dots, function (d, k) { d.classList.toggle("on", k === best); });
    }
    var t = false;
    row.addEventListener("scroll", function () { if (!t) { t = true; requestAnimationFrame(function () { t = false; mark(); }); } }, { passive: true });
    function centerFirst() {
      if (window.innerWidth > 900) return;
      var it = items[0];
      row.scrollLeft = it.offsetLeft - (row.clientWidth - it.offsetWidth) / 2;
      mark();
    }
    window.addEventListener("load", centerFirst);
    centerFirst();
    var zoom = document.getElementById("appx-zoom");
    var zi = 0;
    var zLive = null, zScreens = [], zNav = [];
    function zSet(k) {
      zScreens.forEach(function (sc, j) { sc.classList.toggle("active", j === k); sc.scrollTop = 0; });
      var navK = [0, 1, 1, 2, 3][k];
      zNav.forEach(function (n, j) { n.classList.toggle("on", j === navK); });
      if (k === 0) zRings();
    }
    function zRings() {
      if (!zLive) return;
      Array.prototype.forEach.call(zLive.querySelectorAll("[data-ring-pct]"), function (c) {
        var r = parseFloat(c.getAttribute("r")) || 40, cc = 2 * Math.PI * r;
        var pct = parseFloat(c.getAttribute("data-ring-pct")) || 0;
        c.style.transition = "none";
        c.style.strokeDasharray = String(cc);
        c.style.strokeDashoffset = String(cc);
        c.getBoundingClientRect();
        c.style.transition = "";
        c.style.strokeDashoffset = String(cc * (1 - pct));
      });
    }
    function zCopy(k) {
      var it = items[k];
      document.getElementById("appx-zoom-n").textContent = "0" + (k + 1) + " / 0" + items.length;
      document.getElementById("appx-zoom-t").textContent = it.getAttribute("data-t");
      document.getElementById("appx-zoom-p").textContent = it.getAttribute("data-p");
      document.getElementById("appx-zoom-d").textContent = it.getAttribute("data-d");
    }
    function zGo(k) {
      zi = k;
      zSet(k);
      zCopy(k);
    }
    function zFit() {
      if (!zLive) return;
      var h = window.innerWidth <= 700 ? Math.min(window.innerHeight * 0.5, 440) : Math.min(window.innerHeight * 0.72, 620);
      var sc = h / 652;
      zLive.parentNode.style.setProperty("--zs", sc.toFixed(3));
    }
    function zBuild() {
      var fig = zoom && zoom.querySelector(".appx-zoom-phone");
      var rigScr = document.querySelector("#phone-rig .iphone-screen");
      var weekBody = document.querySelector("#week-iphone .app-body");
      var weekNav = document.querySelector("#week-iphone .app-bottom-nav");
      if (!fig || !rigScr || !weekBody || !weekNav) return;
      var phone = document.createElement("div");
      phone.className = "iphone zp-live";
      var scr = document.createElement("div");
      scr.className = "iphone-screen";
      phone.appendChild(scr);
      scr.appendChild(rigScr.querySelector(".ios-bar").cloneNode(true));
      var d = document.createElement("div");
      d.className = "screen-view zp-danas";
      d.appendChild(weekBody.cloneNode(true));
      scr.appendChild(d);
      Array.prototype.forEach.call(rigScr.querySelectorAll(".screen-view"), function (v) {
        scr.appendChild(v.cloneNode(true));
      });
      var nav = weekNav.cloneNode(true);
      nav.removeAttribute("aria-hidden");
      scr.appendChild(nav);
      Array.prototype.forEach.call(phone.querySelectorAll("[id]"), function (n) { n.removeAttribute("id"); });
      Array.prototype.forEach.call(phone.querySelectorAll("[style*='stroke-dash']"), function (n) { n.style.strokeDasharray = ""; n.style.strokeDashoffset = ""; });
      zScreens = Array.prototype.slice.call(scr.querySelectorAll(".screen-view"));
      zScreens.forEach(function (v) { v.classList.remove("active"); v.removeAttribute("data-screen"); });
      zNav = Array.prototype.slice.call(nav.querySelectorAll(".app-nav-it"));
      zNav.forEach(function (n) { n.setAttribute("role", "button"); n.tabIndex = 0; });
      var img = fig.querySelector("img");
      if (img) img.hidden = true;
      var box = document.createElement("div");
      box.className = "zp-box";
      box.appendChild(phone);
      fig.appendChild(box);
      zLive = phone;
      zFit();
      window.addEventListener("resize", zFit, { passive: true });
      phone.addEventListener("click", function (e) {
        e.stopPropagation();
        var t = e.target;
        var n = t.closest(".app-nav-it");
        if (n) {
          var j = zNav.indexOf(n);
          var target = [0, zi === 1 ? 2 : 1, 3, 4][j];
          zGo(target);
          return;
        }
        var day = t.closest(".app-day");
        if (day) {
          var days = Array.prototype.slice.call(phone.querySelectorAll(".app-day"));
          days.forEach(function (x) { x.classList.toggle("today", x === day); });
          var f = parseInt(day.getAttribute("data-day-focus") || "0", 10);
          Array.prototype.forEach.call(phone.querySelectorAll(".today-item"), function (x, j) { x.classList.toggle("active-card", j === f); });
          return;
        }
        var ti = t.closest(".today-item");
        if (ti) {
          var tis = Array.prototype.slice.call(phone.querySelectorAll(".today-item"));
          zGo([1, 2, 3][tis.indexOf(ti)] || 1);
          return;
        }
        var chk = t.closest(".wl-chk");
        if (chk) {
          var on = !chk.classList.contains("on");
          chk.classList.toggle("on", on);
          chk.setAttribute("aria-pressed", on ? "true" : "false");
          var row = chk.closest(".wl-row");
          if (row) row.classList.toggle("done", on);
          return;
        }
        var meal = t.closest(".meal-row, .pr-row, .macro-box, .run-stat, .rings-legend li");
        if (meal) meal.classList.toggle("zp-sel");
      });
      phone.addEventListener("pointerdown", function (e) {
        var r = phone.getBoundingClientRect(), s = r.width / 320;
        var dot = document.createElement("span");
        dot.className = "appx-tap";
        dot.style.left = ((e.clientX - r.left) / s) + "px";
        dot.style.top = ((e.clientY - r.top) / s) + "px";
        phone.appendChild(dot);
        setTimeout(function () { if (dot.parentNode) dot.parentNode.removeChild(dot); }, 700);
      });
    }
    function showZoom(k) {
      if (!zoom) return;
      zi = (k + items.length) % items.length;
      var it = items[zi];
      if (zLive) zSet(zi);
      else {
        document.getElementById("appx-zoom-img").src = it.querySelector("img").getAttribute("src");
        document.getElementById("appx-zoom-img").alt = it.querySelector("img").alt;
      }
      document.getElementById("appx-zoom-n").textContent = "0" + (zi + 1) + " / 0" + items.length;
      document.getElementById("appx-zoom-t").textContent = it.getAttribute("data-t");
      document.getElementById("appx-zoom-p").textContent = it.getAttribute("data-p");
      document.getElementById("appx-zoom-d").textContent = it.getAttribute("data-d");
      zoom.classList.remove("swap");
      void zoom.offsetWidth;
      zoom.classList.add("swap");
    }
    function openZoom(k) {
      if (!zoom) return;
      showZoom(k);
      zoom.hidden = false;
      requestAnimationFrame(function () { zoom.classList.add("is-open"); });
      document.documentElement.classList.add("appx-lock");
      if (window.naLenis) window.naLenis.stop();
      zoom.querySelector(".appx-zoom-x").focus({ preventScroll: true });
    }
    function closeZoom() {
      if (!zoom || zoom.hidden) return;
      zoom.classList.remove("is-open");
      document.documentElement.classList.remove("appx-lock");
      if (window.naLenis) window.naLenis.start();
      setTimeout(function () { zoom.hidden = true; }, 320);
      items[zi].focus({ preventScroll: true });
    }
    if (zoom) {
      (document.getElementById("vrh") || document.body).appendChild(zoom);
      zoom.querySelector(".appx-zoom-x").addEventListener("click", closeZoom);
      zoom.querySelector(".appx-zoom-prev").addEventListener("click", function () { showZoom(zi - 1); });
      zoom.querySelector(".appx-zoom-next").addEventListener("click", function () { showZoom(zi + 1); });
      zoom.addEventListener("click", function (e) { if (e.target === zoom) closeZoom(); });
      document.addEventListener("keydown", function (e) {
        if (zoom.hidden) return;
        if (e.key === "Escape") closeZoom();
        else if (e.key === "ArrowRight") showZoom(zi + 1);
        else if (e.key === "ArrowLeft") showZoom(zi - 1);
      });
      zBuild();
      var sx = null;
      zoom.addEventListener("touchstart", function (e) { sx = (e.target.closest && e.target.closest(".zp-live")) ? null : e.touches[0].clientX; }, { passive: true });
      zoom.addEventListener("touchend", function (e) {
        if (sx === null) return;
        var dx = e.changedTouches[0].clientX - sx;
        sx = null;
        if (Math.abs(dx) > 50) showZoom(zi + (dx < 0 ? 1 : -1));
      });
    }
    items.forEach(function (it, k) {
      it.addEventListener("click", function () {
        if (window.innerWidth <= 900 && k !== cur) {
          row.scrollTo({ left: it.offsetLeft - (row.clientWidth - it.offsetWidth) / 2, behavior: "smooth" });
          return;
        }
        openZoom(k);
      });
      it.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openZoom(k); }
      });
    });
  })();

  /* Sistem 180, O nama, Pitanja: prelazi na skrol */
  (function () {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) return;
    /* Kako radimo: linija se puni dok skroluješ, koraci se pale jedan po jedan */
    var pf = document.querySelector("#kako .pf");
    if (pf) {
      var fill = document.createElement("li");
      fill.className = "pf-fill";
      fill.setAttribute("aria-hidden", "true");
      pf.insertBefore(fill, pf.firstChild);
      pf.classList.add("js-lit");
      var pSteps = Array.prototype.slice.call(pf.querySelectorAll(".pf-step"));
      var tk = false;
      var pfUpdate = function () {
        tk = false;
        if (!pf.offsetParent) return;
        var r = pf.getBoundingClientRect(), vh = window.innerHeight;
        var p = Math.min(1, Math.max(0, (vh * 0.62 - r.top) / Math.max(1, r.height)));
        fill.style.transform = "scaleY(" + p.toFixed(3) + ")";
        pSteps.forEach(function (st) {
          st.classList.toggle("is-lit", st.getBoundingClientRect().top < vh * 0.72);
        });
      };
      window.addEventListener("scroll", function () { if (!tk) { tk = true; requestAnimationFrame(pfUpdate); } }, { passive: true });
      window.addEventListener("hashchange", function () { setTimeout(pfUpdate, 60); });
      document.addEventListener("click", function () { setTimeout(pfUpdate, 80); });
      pfUpdate();
    }
    /* O nama: kartice uleću sa strane; na telefonu prevlačenje sa tačkama */
    var duo = document.querySelector(".tm-duo, .duo-cards");
    if (duo) {
      new IntersectionObserver(function (en, o) {
        if (en[0].isIntersecting) { duo.classList.add("is-in"); o.disconnect(); }
      }, { threshold: 0.15 }).observe(duo);
      var dDots = document.querySelectorAll(".duo-swipe-hint i");
      var cards = duo.querySelectorAll(".pc");
      Array.prototype.forEach.call(cards, function (c) {
        function flip() { c.classList.toggle("is-flipped"); }
        c.addEventListener("click", flip);
        c.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } });
      });
      duo.addEventListener("scroll", function () {
        var k = cards[0] && duo.scrollLeft > (cards[0].offsetWidth / 2) ? 1 : 0;
        Array.prototype.forEach.call(dDots, function (d, i) { d.classList.toggle("on", i === k); });
      }, { passive: true });
    }
    /* Pitanja: ulaze jedno po jedno */
    var faqs = document.querySelectorAll(".faq-wrap .faq-item");
    if (faqs.length) {
      var fo = new IntersectionObserver(function (en) {
        en.forEach(function (e) {
          if (!e.isIntersecting) return;
          var el = e.target;
          var idx = Array.prototype.indexOf.call(faqs, el);
          el.style.transitionDelay = (idx % 4) * 70 + "ms";
          el.classList.add("is-in");
          fo.unobserve(el);
        });
      }, { threshold: 0.1 });
      Array.prototype.forEach.call(faqs, function (f) { fo.observe(f); });
    }
  })();

  /* Početna: boja pozadine prati sekciju na sredini ekrana; kartice "Šta dobijaš" se blago smanjuju kad ih sledeća prekrije */
  (function () {
    var home = document.querySelector(".home-flow");
    if (!home) return;
    var secs = Array.prototype.slice.call(home.querySelectorAll(":scope > section[data-tone]"));
    var body = document.body, cur = "";
    function setTone(t) {
      if (t === cur) return;
      cur = t;
      body.classList.toggle("tone-sand", t === "sand");
      body.classList.toggle("tone-plum", t === "plum");
    }
    var cards = Array.prototype.slice.call(document.querySelectorAll("#gs-stack .gs-card"));
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    secs.forEach(function (s) { if (!s.classList.contains("hero") && s.id !== "koraci") s.classList.add("tone-pre"); });
    var tk = false;
    function update() {
      tk = false;
      if (home.hidden) { setTone(""); return; }
      var vh = window.innerHeight, mid = vh * 0.5, tone = "";
      secs.forEach(function (s) {
        var r = s.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) tone = s.getAttribute("data-tone");
        if (r.top < vh * 0.82) s.classList.remove("tone-pre");
      });
      setTone(tone === "ivory" ? "" : tone);
      if (reduce) return;
      for (var i = 0; i < cards.length - 1; i++) {
        var a = cards[i].getBoundingClientRect(), b = cards[i + 1].getBoundingClientRect();
        var d = Math.min(1, Math.max(0, 1 - (b.top - a.top) / Math.max(1, a.height)));
        cards[i].style.transform = d > 0 ? "scale(" + (1 - d * 0.05).toFixed(4) + ")" : "";
        cards[i].style.opacity = d > 0 ? (1 - d * 0.35).toFixed(3) : "";
      }
    }
    function req() { if (!tk) { tk = true; requestAnimationFrame(update); } }
    window.addEventListener("scroll", req, { passive: true });
    window.addEventListener("resize", req);
    window.addEventListener("hashchange", function () { setTimeout(update, 50); });
    document.addEventListener("click", function () { setTimeout(update, 60); });
    update();
  })();

  /* Šta da (ne) očekuješ: prekidač NE -> DA; sam se prebaci kad sekcija stigne do sredine ekrana */
  (function () {
    var sw = document.getElementById("yn-switch"), list = document.getElementById("yn");
    if (!sw || !list) return;
    var touched = false;
    function set(on) {
      sw.setAttribute("aria-checked", on ? "true" : "false");
      list.classList.toggle("is-yes", on);
    }
    sw.addEventListener("click", function () { touched = true; set(sw.getAttribute("aria-checked") !== "true"); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) {
        en.forEach(function (e) {
          if (touched) return;
          if (e.isIntersecting) setTimeout(function () { if (!touched) set(true); }, 900);
          else if (e.boundingClientRect.top > 0) set(false);
        });
      }, { threshold: 0.6 }).observe(list);
    }
  })();
})();

/* Sistem 180: tri pravila se okreću na klik */
(function () {
  Array.prototype.forEach.call(document.querySelectorAll(".rule-in"), function (b) {
    b.addEventListener("click", function () {
      b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true");
    });
  });
})();

/* Sistem 180: tabla ulazi deo po deo, pa se pravila sama okrenu jedno za drugim */
(function () {
  var page = document.getElementById("program");
  var s7 = page;
  if (!page || !s7) return;
  var rules = Array.prototype.slice.call(document.querySelectorAll(".s7-rules .rule-in"));
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var touched = false;
  rules.forEach(function (b) { b.addEventListener("click", function () { touched = true; }); });
  var deg = document.getElementById("s8-deg");
  var needle = document.getElementById("s8-needle"), fill = document.getElementById("s8-fill");
  var dialEl = document.querySelector(".s8-dial");
  var chipEls = document.querySelectorAll(".s8-seg li");
  var sweepId = 0;
  function light(k) {
    if (!dialEl) return;
    Array.prototype.forEach.call(dialEl.querySelectorAll('[data-k="' + k + '"]'), function (e) { e.classList.add("on"); });
    if (chipEls[k]) chipEls[k].classList.add("lit");
  }
  function setAng(a) {
    if (needle) needle.setAttribute("transform", "rotate(" + a.toFixed(2) + " 100 100)");
    if (fill) fill.style.strokeDashoffset = String(100 - (a / 180) * 100);
    if (deg) deg.textContent = Math.round(a) + "°";
  }
  function countDeg() {
    var my = ++sweepId;
    if (dialEl) Array.prototype.forEach.call(dialEl.querySelectorAll(".on"), function (e) { e.classList.remove("on"); });
    Array.prototype.forEach.call(chipEls, function (c) { c.classList.remove("lit"); });
    s7.classList.remove("s8-done");
    if (reduce) { setAng(180); [0, 1, 2, 3].forEach(light); s7.classList.add("s8-done"); return; }
    setAng(0);
    var MOVE = 560, DWELL = 280, START = 450, t0 = null, lit = -1;
    function step(t) {
      if (my !== sweepId || s7.classList.contains("s8-manual")) return;
      if (t0 === null) t0 = t;
      var e = t - t0 - START, ang = 0;
      if (e > 0) {
        var seg = Math.floor(e / (MOVE + DWELL)), r = e - seg * (MOVE + DWELL);
        if (seg >= 4) ang = 180;
        else {
          var k = Math.min(1, r / MOVE), ease = 1 - Math.pow(1 - k, 3);
          ang = seg * 45 + 45 * ease;
          if (k >= 1 && lit < seg) { lit = seg; light(seg); }
        }
      }
      setAng(ang);
      if (ang >= 180) { for (var i = lit + 1; i < 4; i++) light(i); s7.classList.add("s8-done"); return; }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  function run() {
    if (page.offsetParent === null) return;
    s7.classList.remove("s7-go", "s8-go");
    void s7.offsetWidth;
    requestAnimationFrame(function () { s7.classList.add("s7-go", "s8-go"); countDeg(); });
  }
  if ("IntersectionObserver" in window) {
    var s8io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { s8io.disconnect(); run(); } });
    }, { threshold: 0.45 });
    s8io.observe(page);
  } else run();
  if (reduce || !("IntersectionObserver" in window) || !rules.length) return;
  var box = document.querySelector(".s7-rules .rules");
  var io = new IntersectionObserver(function (en) {
    if (!en[0].isIntersecting || touched) return;
    io.disconnect();
    rules.forEach(function (b, i) {
      setTimeout(function () { if (!touched) b.setAttribute("aria-pressed", "true"); }, 700 + i * 650);
    });
  }, { threshold: 0.55 });
  io.observe(box);
})();

/* Sistem 180: luk se puni 45° -> 180° kako koja karta stigne */
(function () {
  var cards = document.querySelectorAll("#gs-stack .gs-card");
  if (!cards.length) return;
  if (!("IntersectionObserver" in window)) { Array.prototype.forEach.call(cards, function (c) { c.classList.add("arc-on"); }); return; }
  var io = new IntersectionObserver(function (en) {
    en.forEach(function (e) { if (e.isIntersecting) e.target.classList.add("arc-on"); });
  }, { threshold: 0.6 });
  Array.prototype.forEach.call(cards, function (c) { io.observe(c); });
})();

/* Podvučeni delovi: linija se iscrta kad tekst uđe u ekran */
(function () {
  var els = document.querySelectorAll("#vrh .hl");
  if (!els.length) return;
  if (!("IntersectionObserver" in window)) { Array.prototype.forEach.call(els, function (e) { e.classList.add("hl-on"); }); return; }
  var io = new IntersectionObserver(function (en) {
    en.forEach(function (e) {
      if (!e.isIntersecting) return;
      var el = e.target;
      setTimeout(function () { el.classList.add("hl-on"); }, 250);
      io.unobserve(el);
    });
  }, { threshold: 0.6, rootMargin: "0px 0px -10% 0px" });
  Array.prototype.forEach.call(els, function (e) { io.observe(e); });
})();

/* Ostale strane: svaka sekcija uplovi kad dođe na red */
(function () {
  var secs = document.querySelectorAll(".site-page:not(.home-flow) > section");
  if (!secs.length || !("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (en) {
    en.forEach(function (e) { if (e.isIntersecting) e.target.classList.add("sx-in"); });
  }, { threshold: 0.08, rootMargin: "0px 0px -8% 0px" });
  Array.prototype.forEach.call(secs, function (s) {
    if (s.querySelector(".cinema-scroll-track, .scrolly-track")) return;
    s.classList.add("sx");
    io.observe(s);
  });
})();

/* O nama: pitaš Nataliju ili Anđelu, odgovor stiže u oblačiću */
(function () {
  Array.prototype.forEach.call(document.querySelectorAll(".p3-ask"), function (box) {
    var ans = box.querySelector(".p3-ans");
    var qs = box.querySelectorAll(".p3-q");
    Array.prototype.forEach.call(qs, function (q) {
      q.addEventListener("click", function () {
        Array.prototype.forEach.call(qs, function (x) { x.classList.toggle("on", x === q); });
        ans.classList.add("swap");
        setTimeout(function () { ans.textContent = q.getAttribute("data-a"); ans.classList.remove("swap"); }, 180);
      });
    });
  });
})();

/* O nama: "Ko ti treba?" ističe Nataliju, Anđelu ili obe */
(function () {
  var box = document.getElementById("who");
  var duo = document.querySelector(".p3-duo");
  if (!box || !duo) return;
  var say = box.querySelector(".who-say"), tag = box.querySelector(".who-tag"), txt = box.querySelector(".who-txt");
  var cards = { n: duo.querySelector(".p3-n"), a: duo.querySelector(".p3-a") };
  var chips = box.querySelectorAll(".who-c");
  Array.prototype.forEach.call(chips, function (c) {
    c.addEventListener("click", function () {
      var off = c.classList.contains("on");
      Array.prototype.forEach.call(chips, function (x) { x.classList.toggle("on", !off && x === c); });
      var w = off ? "" : c.getAttribute("data-who");
      duo.classList.toggle("picking", !!w);
      cards.n.classList.toggle("pick", w === "n" || w === "both");
      cards.a.classList.toggle("pick", w === "a" || w === "both");
      say.classList.add("swap");
      setTimeout(function () {
        tag.textContent = w === "n" ? "Natalija" : w === "a" ? "Anđela" : "Natalija + Anđela";
        txt.textContent = off ? "Svaka ima svoj teren, a tvoj plan pravimo zajedno." : c.getAttribute("data-say");
        say.classList.remove("swap");
      }, 180);
    });
  });
})();

/* O nama: okretanje kartica + poravnanje redova između dve kartice */
(function () {
  var duo = document.querySelector(".p3-duo");
  if (!duo) return;
  var cards = duo.querySelectorAll(".p3");
  Array.prototype.forEach.call(cards, function (card) {
    var front = card.querySelector(".p3-front"), back = card.querySelector(".p3-back");
    Array.prototype.forEach.call(card.querySelectorAll(".p3-flip"), function (b) {
      b.addEventListener("click", function () {
        var on = !card.classList.contains("flipped");
        card.classList.toggle("flipped", on);
        front.setAttribute("aria-hidden", on ? "true" : "false");
        back.setAttribute("aria-hidden", on ? "false" : "true");
      });
    });
  });
  var sel = [".p3-front .p3-head", ".p3-front .p3-take", ".p3-back .p3-head", ".p3-back .p3-bio", ".p3-back .p3-statsec"];
  function align() {
    sel.forEach(function (q) {
      var els = duo.querySelectorAll(q);
      Array.prototype.forEach.call(els, function (e) { e.style.minHeight = ""; });
      if (window.innerWidth <= 760 || els.length < 2) return;
      var h = 0;
      Array.prototype.forEach.call(els, function (e) { h = Math.max(h, e.offsetHeight); });
      Array.prototype.forEach.call(els, function (e) { e.style.minHeight = h + "px"; });
    });
  }
  align();
  window.addEventListener("load", align);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { if (en[0].isIntersecting) align(); }).observe(duo);
  window.addEventListener("resize", function () { clearTimeout(align.t); align.t = setTimeout(align, 150); });
  var who = document.getElementById("who");
  if (who) who.addEventListener("click", function (e) {
    if (!e.target.closest(".who-c")) return;
    Array.prototype.forEach.call(cards, function (c) { if (c.classList.contains("flipped")) c.querySelector(".p3-front .p3-flip").click(); });
  });
})();

/* Sistem 180: skrol puni luk 0° -> 180°, tekst stuba se menja u jednoj kartici */
(function () {
  var stack = document.getElementById("gs-stack");
  if (!stack) return;
  var cards = Array.prototype.slice.call(stack.querySelectorAll(".gs-card"));
  if (cards.length < 2) return;
  var data = cards.map(function (c) {
    var nm = c.querySelector(".gs2-name"), h = c.querySelector("h3"), p = c.querySelector(".gs2-main p"), q = c.querySelector(".gs2-quote");
    return { name: nm ? nm.textContent : "", h: h ? h.innerHTML : "", p: p ? p.textContent : "", q: q ? q.innerHTML : "" };
  });
  var degs = [45, 90, 135, 180];
  var NS = "http://www.w3.org/2000/svg";
  var track = document.createElement("div"); track.className = "stg-track";
  var pin = document.createElement("div"); pin.className = "stg-pin";
  var gauge = document.createElement("div"); gauge.className = "stg-gauge";
  gauge.innerHTML = '<svg viewBox="-14 -14 228 128" aria-hidden="true"><path class="stg-bg" d="M 12 100 A 88 88 0 0 1 188 100"/><path class="stg-fill" d="M 12 100 A 88 88 0 0 1 188 100" pathLength="100"/><g class="stg-ticks"></g><g class="stg-needle"><line x1="100" y1="100" x2="26" y2="100"/><circle cx="100" cy="100" r="6"/></g></svg><span class="stg-deg tabular">0°</span>';
  var ticks = gauge.querySelector(".stg-ticks");
  var tickEls = degs.map(function (d) {
    var r = d * Math.PI / 180, c = document.createElementNS(NS, "circle");
    c.setAttribute("cx", (100 - 88 * Math.cos(r)).toFixed(1)); c.setAttribute("cy", (100 - 88 * Math.sin(r)).toFixed(1)); c.setAttribute("r", "4");
    c.setAttribute("class", "stg-t"); ticks.appendChild(c); return c;
  });
  var steps = document.createElement("ol"); steps.className = "stg-steps";
  var stepEls = data.map(function (d, k) {
    var li = document.createElement("li");
    li.innerHTML = '<b class="tabular">' + degs[k] + '°</b><span></span>';
    li.querySelector("span").textContent = d.name;
    li.addEventListener("click", function () { go(k); });
    steps.appendChild(li); return li;
  });
  gauge.appendChild(steps);
  var panel = document.createElement("div"); panel.className = "stg-card";
  panel.innerHTML = '<span class="stg-name"></span><h3></h3><p class="stg-p"></p><blockquote class="gs2-quote stg-q"></blockquote>';
  var pName = panel.querySelector(".stg-name"), pH = panel.querySelector("h3"), pP = panel.querySelector(".stg-p"), pQ = panel.querySelector(".stg-q");
  pin.appendChild(gauge); pin.appendChild(panel); track.appendChild(pin);
  stack.innerHTML = ""; stack.appendChild(track); stack.classList.add("stg");
  var needle = gauge.querySelector(".stg-needle"), fill = gauge.querySelector(".stg-fill"), degEl = gauge.querySelector(".stg-deg");
  var cur = -1, swapT = null;
  function fillPanel(k) {
    var d = data[k];
    pName.textContent = degs[k] + "° · " + d.name; pH.innerHTML = d.h; pP.textContent = d.p; pQ.innerHTML = d.q;
    panel.classList.toggle("stg-dark", k === data.length - 1);
  }
  function setIdx(k) {
    if (k === cur) return;
    var first = cur === -1;
    cur = k;
    stepEls.forEach(function (li, j) { li.classList.toggle("on", j === k); });
    if (first) { fillPanel(k); return; }
    panel.classList.add("out");
    clearTimeout(swapT);
    swapT = setTimeout(function () { fillPanel(k); panel.classList.remove("out"); }, 200);
  }
  function setAng(a) {
    needle.setAttribute("transform", "rotate(" + a.toFixed(1) + " 100 100)");
    fill.style.strokeDashoffset = String(100 - a / 1.8);
    degEl.textContent = Math.round(a) + "°";
    tickEls.forEach(function (t, j) { t.classList.toggle("on", a >= degs[j] - 0.5); });
    gauge.classList.toggle("full", a >= 179.5);
  }
  function topPx() { return parseFloat(pin.style.top) || 90; }
  function update() {
    var r = track.getBoundingClientRect();
    var span = Math.max(1, track.offsetHeight - pin.offsetHeight);
    var p = Math.min(1, Math.max(0, (topPx() - r.top) / span));
    var n = data.length;
    setAng(Math.min(180, p * 1.12 * 180));
    setIdx(Math.min(n - 1, Math.floor(p * n * 0.999)));
  }
  function go(k) {
    var span = track.offsetHeight - pin.offsetHeight;
    var y = track.getBoundingClientRect().top + window.scrollY - topPx() + span * (k + 0.55) / data.length;
    if (window.naLenis) window.naLenis.scrollTo(y); else window.scrollTo({ top: y, behavior: "smooth" });
  }
  var extra = document.querySelector(".s7-extra-end"), extraHome = extra ? extra.parentNode : null, extraNext = extra ? extra.nextSibling : null;
  function placeExtra() {
    if (!extra) return;
    var inPin = window.innerWidth > 900;
    if (inPin && extra.parentNode !== pin) { pin.appendChild(extra); extra.classList.add("in-pin"); }
    else if (!inPin && extra.parentNode === pin) { extraHome.insertBefore(extra, extraNext); extra.classList.remove("in-pin"); }
  }
  function centerPin() {
    var top = Math.max(window.innerWidth > 900 ? 96 : 70, Math.round((window.innerHeight - pin.offsetHeight) / 2 + 30));
    pin.style.top = top + "px";
  }
  var tk = false;
  window.addEventListener("scroll", function () { if (!tk) { tk = true; requestAnimationFrame(function () { tk = false; update(); }); } }, { passive: true });
  window.addEventListener("resize", function () { placeExtra(); centerPin(); update(); }, { passive: true });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { if (en[0].isIntersecting) { centerPin(); update(); } }).observe(track);
  placeExtra();
  centerPin();
  setIdx(0);
  update();
})();

/* Link koji skroluje do dela početne (bez promene stranice) */
(function () {
  Array.prototype.forEach.call(document.querySelectorAll("[data-scroll]"), function (a) {
    a.addEventListener("click", function (e) {
      var t = document.querySelector(a.getAttribute("data-scroll"));
      if (!t) return;
      e.preventDefault();
      if (window.naLenis) window.naLenis.scrollTo(t, { offset: -70 });
      else t.scrollIntoView({ behavior: "smooth" });
    });
  });
})();

/* Bočna navigacija: tačkice prate sekcije trenutne stranice */
(function () {
  if (!document.querySelector("[data-rail]")) return;
  var rail = document.createElement("nav");
  rail.className = "srail"; rail.setAttribute("aria-label", "Sekcije stranice");
  document.body.appendChild(rail);
  var items = [], cur = -1, curPage = null;
  function activePage() { return document.querySelector(".site-page:not([hidden])"); }
  function build() {
    var pg = activePage();
    if (pg === curPage && items.length) return;
    curPage = pg; rail.innerHTML = ""; items = []; cur = -1;
    if (!pg) return;
    Array.prototype.forEach.call(pg.querySelectorAll("[data-rail]"), function (sec) {
      var b = document.createElement("button");
      b.type = "button";
      b.innerHTML = '<span class="srail-l"></span><i aria-hidden="true"></i>';
      b.firstChild.textContent = sec.getAttribute("data-rail");
      b.setAttribute("aria-label", sec.getAttribute("data-rail"));
      b.addEventListener("click", function () {
        if (window.naLenis) window.naLenis.scrollTo(sec, { offset: -70 });
        else sec.scrollIntoView({ behavior: "smooth" });
      });
      rail.appendChild(b);
      items.push({ sec: sec, btn: b });
    });
    rail.classList.toggle("srail-on", items.length > 1);
    update();
  }
  function update() {
    if (!items.length) return;
    var line = window.innerHeight * 0.42, k = 0;
    items.forEach(function (it, i) { if (it.sec.getBoundingClientRect().top <= line) k = i; });
    if (k === cur) return;
    cur = k;
    items.forEach(function (it, i) { it.btn.classList.toggle("on", i === k); });
  }
  var tick = false;
  window.addEventListener("scroll", function () {
    if (tick) return; tick = true;
    requestAnimationFrame(function () { tick = false; build(); update(); });
  }, { passive: true });
  Array.prototype.forEach.call(document.querySelectorAll(".site-page"), function (pg) {
    new MutationObserver(function () { setTimeout(build, 30); }).observe(pg, { attributes: true, attributeFilter: ["hidden"] });
  });
  build();
})();

/* O nama: kartice se blago naginju za mišem, potezi se sami smenjuju dok ne klikneš */
(function () {
  var duo = document.querySelector(".pf2-duo");
  var box = document.querySelector(".pzx");
  if (!duo || !box) return;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches;
  if (fine && !duo.classList.contains("xp") && !duo.classList.contains("pf3")) {
    Array.prototype.forEach.call(duo.querySelectorAll(".pf2"), function (c) {
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = "perspective(1100px) rotateX(" + (-y * 5).toFixed(2) + "deg) rotateY(" + (x * 6).toFixed(2) + "deg) translateY(-4px)";
      });
      c.addEventListener("pointerleave", function () { c.style.transform = ""; });
    });
  }
  Array.prototype.forEach.call(box.querySelectorAll(".pz-card"), function (pc) {
    var k = pc.classList.contains("pz-n") ? "hl-n" : "hl-a";
    pc.addEventListener("mouseenter", function () { duo.classList.add(k); if (duo.xpOpen) duo.xpOpen(k === "hl-n" ? 0 : 1); });
    pc.addEventListener("mouseleave", function () { duo.classList.remove(k); });
  });
  var btns = Array.prototype.slice.call(box.querySelectorAll(".angle-btn"));
  btns.forEach(function (b) { var i = document.createElement("i"); i.className = "pzx-prog"; i.setAttribute("aria-hidden", "true"); b.appendChild(i); });
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || btns.length < 2) return;
  var auto = false, timer = null, seen = false, programmatic = false;
  function restart() {
    box.classList.remove("auto"); void box.offsetWidth;
    if (auto && seen) box.classList.add("auto");
  }
  function next() {
    if (!auto || !seen) return;
    var cur = 0;
    btns.forEach(function (b, i) { if (b.classList.contains("active")) cur = i; });
    programmatic = true; btns[(cur + 1) % btns.length].click(); programmatic = false;
  }
  btns.forEach(function (b) {
    b.addEventListener("click", function () {
      if (!programmatic) { auto = false; box.classList.remove("auto"); clearInterval(timer); return; }
      restart();
    });
  });
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) {
      seen = en[0].isIntersecting;
      clearInterval(timer);
      if (seen && auto) { restart(); timer = setInterval(next, 6000); } else box.classList.remove("auto");
    }, { threshold: 0.5 }).observe(box);
  }
})();

/* Sistem 180: klik na 45° / 90° / 135° / 180° okreće iglu na skali */
(function () {
  var sec = document.getElementById("program");
  if (!sec) return;
  var lis = Array.prototype.slice.call(sec.querySelectorAll(".s8-seg li"));
  var needle = document.getElementById("s8-needle"), fill = document.getElementById("s8-fill"), deg = document.getElementById("s8-deg");
  var dial = sec.querySelector(".s8-dial");
  if (!lis.length || !needle) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ang = 180, raf = 0;
  function set(a) {
    needle.setAttribute("transform", "rotate(" + a.toFixed(2) + " 100 100)");
    if (fill) fill.style.strokeDashoffset = String(100 - (a / 180) * 100);
    if (deg) deg.textContent = Math.round(a) + "°";
  }
  function mark(k) {
    lis.forEach(function (li, i) { li.classList.toggle("lit", i <= k); li.classList.toggle("pick", i === k); });
    if (dial) Array.prototype.forEach.call(dial.querySelectorAll("[data-k]"), function (e) {
      e.classList.toggle("on", parseInt(e.getAttribute("data-k"), 10) <= k);
    });
  }
  function go(k) {
    sec.classList.add("s8-manual");
    var from = ang, to = (k + 1) * 45, t0 = null, dur = reduce ? 0 : 700;
    cancelAnimationFrame(raf);
    mark(k);
    if (!dur) { ang = to; set(to); return; }
    function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      /* malo prebaci pa se vrati, kao prava igla */
      var over = Math.sin(p * Math.PI) * 4 * (to > from ? 1 : -1);
      ang = from + (to - from) * e + over * (1 - p);
      set(ang);
      if (p < 1) raf = requestAnimationFrame(step); else { ang = to; set(to); }
    }
    raf = requestAnimationFrame(step);
  }
  lis.forEach(function (li, k) {
    li.setAttribute("role", "button");
    li.setAttribute("tabindex", "0");
    li.addEventListener("click", function () { go(k); });
    li.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(k); } });
  });
})();

/* O nama: paneli se šire, otvorena je ona koju izabereš */
(function () {
  var duo = document.querySelector(".pf2-duo.xp");
  if (!duo) return;
  var panels = Array.prototype.slice.call(duo.querySelectorAll(".pf2"));
  function open(i) {
    panels.forEach(function (p, k) { p.classList.toggle("open", k === i); p.setAttribute("aria-expanded", k === i ? "true" : "false"); });
  }
  duo.xpOpen = open;
  var hover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  panels.forEach(function (p, i) {
    if (hover) p.addEventListener("mouseenter", function () { open(i); });
    p.addEventListener("click", function () { open(i); });
    p.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(i); } });
  });
})();

/* O nama: prekidač Natalija / Anđela, jedna kartica */
(function () {
  var sw = document.querySelector(".pf3-sw"), duo = document.querySelector(".pf3-one");
  if (!sw || !duo) return;
  var btns = Array.prototype.slice.call(sw.querySelectorAll("button"));
  var cards = Array.prototype.slice.call(duo.querySelectorAll(".pf2"));
  var cur = 0;
  function open(i) {
    if (i === cur) return;
    cur = i;
    sw.classList.toggle("r", i === 1);
    btns.forEach(function (b, k) { b.classList.toggle("on", k === i); b.setAttribute("aria-selected", k === i ? "true" : "false"); });
    cards.forEach(function (c, k) { c.classList.toggle("on", k === i); c.classList.toggle("from-l", k !== i && k < i); });
  }
  duo.xpOpen = open;
  btns.forEach(function (b, k) { b.addEventListener("click", function () { open(k); }); });
  sw.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { open(1); btns[1].focus(); }
    if (e.key === "ArrowLeft") { open(0); btns[0].focus(); }
  });
  var x0 = null;
  duo.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  duo.addEventListener("touchend", function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) open(dx < 0 ? 1 : 0);
  }, { passive: true });
})();

/* Situacije: klizač ispod izabrane situacije */
(function () {
  var sw = document.querySelector(".pz-sw");
  if (!sw) return;
  var th = sw.querySelector(".pz-thumb");
  function place() {
    var a = sw.querySelector(".angle-btn.active");
    if (!a || !th) return;
    th.style.width = a.offsetWidth + "px";
    th.style.transform = "translateX(" + (a.offsetLeft - 5) + "px)";
  }
  sw.addEventListener("click", function () { setTimeout(place, 0); });
  window.addEventListener("resize", place, { passive: true });
  var pg = sw.closest(".site-page");
  if (pg) new MutationObserver(function () { setTimeout(place, 60); }).observe(pg, { attributes: true, attributeFilter: ["hidden"] });
  if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { if (en[0].isIntersecting) place(); }).observe(sw);
  place();
})();
