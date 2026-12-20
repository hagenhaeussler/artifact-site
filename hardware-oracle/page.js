// Read-outs for the charts on hover and keyboard focus, and colour for the
// example record. Every value a read-out shows is also printed on the page.
(function () {
  var tip = document.createElement("div");
  tip.className = "tip";
  tip.setAttribute("role", "tooltip");
  tip.hidden = true;
  var value = document.createElement("b");
  var label = document.createElement("span");
  tip.appendChild(value);
  tip.appendChild(label);
  document.body.appendChild(tip);

  var current = null;

  function place(x, y) {
    var box = tip.getBoundingClientRect();
    var left = Math.min(Math.max(8, x - box.width / 2), window.innerWidth - box.width - 8);
    var top = y - box.height - 14;
    if (top < 8) top = y + 20;
    tip.style.left = left + "px";
    tip.style.top = top + "px";
  }

  function show(el, x, y) {
    if (current !== el) {
      current = el;
      value.textContent = el.getAttribute("data-tip-v") || "";
      value.hidden = !value.textContent;
      label.textContent = el.getAttribute("data-tip") || "";
      tip.hidden = false;
    }
    place(x, y);
  }

  function hide() {
    current = null;
    tip.hidden = true;
  }

  function target(node) {
    return node && node.closest ? node.closest("[data-tip]") : null;
  }

  document.addEventListener("pointermove", function (event) {
    if (event.pointerType === "touch") return;
    var el = target(event.target);
    if (el) show(el, event.clientX, event.clientY);
    else if (current) hide();
  });

  document.addEventListener("focusin", function (event) {
    var el = target(event.target);
    if (!el) return;
    var box = el.getBoundingClientRect();
    show(el, box.left + Math.min(box.width / 2, 160), box.top);
  });

  document.addEventListener("focusout", hide);
  document.addEventListener("scroll", hide, { passive: true });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") hide();
  });

  // Colour the example record: keys, strings, numbers, punctuation.
  var block = document.querySelector("pre.json code");
  if (block) {
    var text = block.textContent;
    var pattern = /("(?:[^"\\]|\\.)*")(\s*:)?|(-?\d+(?:\.\d+)?)|(true|false|null)|([{}\[\],])/g;
    var out = document.createDocumentFragment();
    var last = 0;
    var match;
    function span(cls, content) {
      var s = document.createElement("span");
      s.className = cls;
      s.textContent = content;
      out.appendChild(s);
    }
    while ((match = pattern.exec(text))) {
      if (match.index > last) out.appendChild(document.createTextNode(text.slice(last, match.index)));
      if (match[1]) {
        span(match[2] ? "k" : "s", match[1]);
        if (match[2]) span("p", match[2]);
      } else if (match[3] || match[4]) {
        span("n", match[0]);
      } else {
        span("p", match[0]);
      }
      last = pattern.lastIndex;
    }
    if (last < text.length) out.appendChild(document.createTextNode(text.slice(last)));
    block.textContent = "";
    block.appendChild(out);
  }
})();
