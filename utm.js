/* Keep ad/link tags (utm_*) on the way to the app so a signup can record where it
   came from. No cookies and no browser storage: the tags only travel in links.
   If this page was opened with utm_* in its address, copy them onto links to the
   app and to our other pages, and into the mailing-list form. */
(function () {
  var NAMES = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];
  var SAFE = /^[A-Za-z0-9._-]{1,60}$/;
  var here = new URLSearchParams(location.search);
  var tags = [];
  NAMES.forEach(function (n) {
    var v = here.get(n);
    if (v && SAFE.test(v)) tags.push([n, v]);
  });
  if (!tags.length) return;

  var APP = "app.letfile.co.uk";
  document.querySelectorAll("a[href]").forEach(function (a) {
    var raw = a.getAttribute("href");
    if (!raw || raw.charAt(0) === "#") return;
    var u;
    try { u = new URL(raw, location.href); } catch (e) { return; }
    var ours = u.hostname === APP || u.hostname === location.hostname;
    if (!ours || !/^https?:$/.test(u.protocol)) return;
    if (u.hostname !== APP && u.pathname === location.pathname && u.hash) return; // same-page anchor
    tags.forEach(function (t) { u.searchParams.set(t[0], t[1]); });
    a.href = u.toString();
  });

  document.querySelectorAll('form[action^="https://' + APP + '/"]').forEach(function (f) {
    tags.forEach(function (t) {
      if (f.querySelector('input[name="' + t[0] + '"]')) return;
      var i = document.createElement("input");
      i.type = "hidden";
      i.name = t[0];
      i.value = t[1];
      f.appendChild(i);
    });
  });
})();
