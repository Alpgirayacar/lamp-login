/*! lamp-login 1.0.0 — switches the lamp room (see lamp-login.css). No dependencies, CSP-safe
   (no inline code; only element.style.transform is set, through the CSSOM).

   The page is drawn lit, so without JavaScript the card is simply there. Here every .lamp-room
   starts dark (unless it has data-open) and the lamp's chain switches the light: off -> on -> off.
   When a mouse user lights the lamp, focus moves to [data-lamp-focus], or else the card's first
   field, once the card has turned in. */
(function () {
  "use strict";

  var media = window.matchMedia || function () { return { matches: false }; };

  function setUp(room) {
    var pull = room.querySelector(".lamp-pull");
    if (!pull || room.getAttribute("data-lamp-ready")) return;
    room.setAttribute("data-lamp-ready", "1");
    var card = document.getElementById(pull.getAttribute("aria-controls"));
    var still = media("(prefers-reduced-motion: reduce)").matches;
    var finePointer = media("(pointer: fine)").matches;

    function show(state) {
      room.setAttribute("data-lamp", state);
      pull.setAttribute("aria-expanded", state === "on" ? "true" : "false");
      var label = pull.getAttribute("data-label-" + state);
      if (label) pull.setAttribute("aria-label", label);
      room.dispatchEvent(new CustomEvent("lamp:" + state, { bubbles: true }));
    }

    room.classList.add("still");
    show(room.hasAttribute("data-open") ? "on" : "off");
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { room.classList.remove("still"); });
    });

    pull.addEventListener("click", function () {
      var state = room.getAttribute("data-lamp") === "on" ? "off" : "on";
      show(state);
      if (!still) {
        pull.classList.remove("pulling");
        void pull.getBoundingClientRect();
        pull.classList.add("pulling");
      }
      // Not on touch screens, where focusing a field would pop the keyboard over the lamp.
      if (state === "on" && finePointer && card) {
        var first = card.querySelector("[data-lamp-focus]") ||
          card.querySelector("input:not([type=hidden]), select, textarea");
        if (first) {
          window.setTimeout(function () { first.focus({ preventScroll: true }); }, still ? 0 : 1300);
        }
      }
    });
    pull.addEventListener("animationend", function (event) {
      if (event.animationName === "lamp-pull") pull.classList.remove("pulling");
    });

    // A soft light floats after the mouse: the ring follows closely, the wide glow lags behind.
    var glow = room.querySelector(".lamp-glow");
    var ring = room.querySelector(".lamp-ring");
    if (glow && ring && finePointer && !still) {
      var target = { x: 0, y: 0 };
      var glowAt = { x: 0, y: 0 };
      var ringAt = { x: 0, y: 0 };
      var moving = false;
      var place = function (node, at) {
        node.style.transform = "translate3d(" + at.x + "px," + at.y + "px,0)";
      };
      var step = function () {
        ringAt.x += (target.x - ringAt.x) * 0.28;
        ringAt.y += (target.y - ringAt.y) * 0.28;
        glowAt.x += (target.x - glowAt.x) * 0.08;
        glowAt.y += (target.y - glowAt.y) * 0.08;
        place(ring, ringAt);
        place(glow, glowAt);
        moving = Math.abs(target.x - glowAt.x) + Math.abs(target.y - glowAt.y) >= 0.5;
        if (moving) requestAnimationFrame(step);
      };
      room.addEventListener("pointermove", function (event) {
        if (event.pointerType !== "mouse") return;
        target.x = event.clientX;
        target.y = event.clientY;
        if (!room.classList.contains("pointer-in")) {
          glowAt.x = ringAt.x = target.x;
          glowAt.y = ringAt.y = target.y;
          room.classList.add("pointer-in");
        }
        if (!moving) {
          moving = true;
          requestAnimationFrame(step);
        }
      });
      room.addEventListener("pointerleave", function () { room.classList.remove("pointer-in"); });
    }

    // Show / hide a password: button.lamp-eye[aria-controls=<input id>].
    Array.prototype.forEach.call(room.querySelectorAll(".lamp-eye"), function (eye) {
      var password = document.getElementById(eye.getAttribute("aria-controls"));
      if (!password) return;
      eye.addEventListener("click", function () {
        var shown = password.type === "text";
        password.type = shown ? "password" : "text";
        eye.setAttribute("aria-pressed", shown ? "false" : "true");
        var label = eye.getAttribute(shown ? "data-label-show" : "data-label-hide");
        if (label) eye.setAttribute("aria-label", label);
      });
    });
  }

  function setUpAll() {
    Array.prototype.forEach.call(document.querySelectorAll(".lamp-room"), setUp);
  }

  window.LampLogin = { init: setUpAll };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setUpAll);
  } else {
    setUpAll();
  }
})();
