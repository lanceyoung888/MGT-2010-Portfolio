/* Recruiter mode, copy email, and the LinkedIn cover export. Everything works without it. */
(function () {
  var root = document.documentElement;
  var KEY = "ly-recruiter";

  function read() { try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } }
  function write(on) { try { localStorage.setItem(KEY, on ? "1" : "0"); } catch (e) {} }

  function apply(on) {
    root.classList.toggle("recruiter", on);
    document.querySelectorAll("[data-recruiter-toggle]").forEach(function (b) {
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  apply(read());
  /* in recruiter mode the full index is hidden: send #portfolio to the quick list */
  function toQuick() {
    if (root.classList.contains("recruiter") && location.hash === "#portfolio") {
      var q = document.getElementById("portfolio-quick");
      if (q) q.scrollIntoView();
    }
  }
  window.addEventListener("hashchange", toQuick);
  window.addEventListener("DOMContentLoaded", toQuick);
  document.querySelectorAll("[data-recruiter-toggle]").forEach(function (b) {
    b.hidden = false;
    b.addEventListener("click", function () {
      var on = !root.classList.contains("recruiter");
      apply(on); write(on);
    });
  });

  document.querySelectorAll("[data-copy]").forEach(function (b) {
    b.hidden = false;
    b.addEventListener("click", function () {
      var text = b.getAttribute("data-copy");
      var done = function () {
        b.classList.add("copied");
        setTimeout(function () { b.classList.remove("copied"); }, 1800);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {});
      }
    });
  });

  /* LinkedIn cover, 1584 x 396, drawn from the same tokens as the site */
  var canvas = document.getElementById("cover-canvas");
  if (canvas) {
    var ctx = canvas.getContext("2d");
    var img = new Image();
    img.src = canvas.getAttribute("data-photo");
    var draw = function () {
      var W = canvas.width, H = canvas.height;
      ctx.fillStyle = "#0a0a0a"; ctx.fillRect(0, 0, W, H);
      if (img.complete && img.naturalWidth) {
        var pw = W * 0.60, ph = H, sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
        var r = pw / ph;
        if (sw / sh > r) { var nw = sh * r; sx = (sw - nw) / 2; sw = nw; } else { var nh = sw / r; sy = (sh - nh) / 2; sh = nh; }
        ctx.drawImage(img, sx, sy, sw, sh, W - pw, 0, pw, ph);
      }
      /* livery rake */
      ctx.fillStyle = "#b11326";
      ctx.beginPath(); ctx.moveTo(W * 0.38, 0); ctx.lineTo(W * 0.46, 0); ctx.lineTo(W * 0.40, H); ctx.lineTo(W * 0.32, H); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#0a0a0a";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W * 0.38, 0); ctx.lineTo(W * 0.32, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
      /* roundel */
      var cx = 430, cy = H * 0.42, rad = 78;
      ctx.fillStyle = "#efefef"; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#0a0a0a"; ctx.font = "86px 'Russo One'"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("88", cx, cy + 4);
      ctx.textAlign = "left";
    };
    var ready = document.fonts && document.fonts.load ? document.fonts.load("86px 'Russo One'") : Promise.resolve();
    ready.then(function () { if (img.complete) draw(); else img.onload = draw; draw(); });
    var dl = document.getElementById("cover-download");
    if (dl) {
      dl.hidden = false;
      dl.addEventListener("click", function () {
        draw();
        try {
          var a = document.createElement("a");
          a.download = "lance-young-linkedin-cover.png";
          a.href = canvas.toDataURL("image/png");
          a.click();
        } catch (e) {}
      });
    }
  }
})();
