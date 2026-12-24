(function () {
  "use strict";
  // Presets: manufacturer spec values (see the sources on this page). The fridge is a calculated average (24 h a day).
  var PRESETS = [
    ["電気しき毛布 シングル（DB-U13T 定格）", 54, 8],
    ["電気しき毛布 ダブル（DB-UC6W）", 78, 8],
    ["冷蔵庫 406L 平均（NR-E412PV、計算値）", 34.2, 24],
    ["スマホ充電器（EcoFlow の例）", 20, 2]
  ];
  var rows = document.getElementById("rows");
  var out = document.getElementById("out");
  function el(tag, attrs) { var e = document.createElement(tag); for (var k in attrs) { e.setAttribute(k, attrs[k]); } return e; }
  function addRow(name, w, h) {
    var tr = document.createElement("tr");
    var a = el("input", { type: "text", value: name || "", "aria-label": "家電の名前" }); a.style.width = "12em";
    var b = el("input", { type: "number", min: "0", step: "0.1", value: w == null ? "" : String(w), "aria-label": "消費電力（W）", inputmode: "decimal" });
    var c = el("input", { type: "number", min: "0", max: "24", step: "0.5", value: String(h == null ? 1 : h), "aria-label": "1日に使う時間", inputmode: "decimal" });
    var del = el("button", { type: "button", "aria-label": "この行を削除" }); del.textContent = "削除";
    del.onclick = function () { tr.remove(); calc(); };
    [a, b, c].forEach(function (x) { x.oninput = calc; });
    [a, b, c, del].forEach(function (x) { var td = document.createElement("td"); td.appendChild(x); tr.appendChild(td); });
    rows.appendChild(tr);
  }
  function num(id) { var v = parseFloat(document.getElementById(id).value); return isFinite(v) ? v : NaN; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function calc() {
    var cap = num("cap"), k = parseFloat(document.getElementById("coef").value), days = num("days"), charge = num("charge");
    if (!(charge >= 0)) { charge = 0; }
    var daily = 0, any = false, over = false;
    Array.prototype.forEach.call(rows.querySelectorAll("tr"), function (tr) {
      var ins = tr.querySelectorAll("input"); var w = parseFloat(ins[1].value), h = parseFloat(ins[2].value);
      if (h > 24) { over = true; }
      if (isFinite(w) && w > 0 && isFinite(h) && h > 0) { daily += w * Math.min(h, 24); any = true; }
    });
    if (!(cap > 0)) { out.setAttribute("data-valid", "0"); out.textContent = "容量（Wh）を入れてください。"; return; }
    if (!any) { out.setAttribute("data-valid", "0"); out.textContent = "家電の消費電力（W）と1日に使う時間を1つ以上入れてください。"; return; }
    var usable = cap * k, net = daily - charge;
    var html = "1日の電力量：<b>" + r1(daily) + " Wh/日</b>（計算値）<br>使える電力量：" + r1(usable) + " Wh（" + cap + " Wh × " + k + "）";
    if (charge > 0) { html += "<br>充電を差し引いた1日の不足分：" + r1(net) + " Wh/日"; }
    if (net <= 0) {
      html += "<br>1日に充電できる量が、1日に使う量以上です。計算上は減りません（天気が悪い日は別に考えてください）。";
    } else {
      html += "<br>もつ日数の目安：<b>" + r1(usable / net) + " 日</b>（計算値）";
      if (days > 0) { html += "<br>" + days + " 日もたせるのに必要な容量：<b>" + Math.ceil(net * days / k) + " Wh</b> 以上（計算値）"; }
    }
    if (over) { html += '<br><span class="warn">1日に使う時間は 24 時間までとして計算しています。</span>'; }
    out.setAttribute("data-valid", "1"); out.innerHTML = html;
  }
  var p = document.getElementById("presets");
  PRESETS.forEach(function (x) {
    var b = el("button", { type: "button" }); b.textContent = x[0] + " " + x[1] + "W";
    b.onclick = function () { addRow(x[0], x[1], x[2]); calc(); }; p.appendChild(b);
  });
  document.getElementById("add").onclick = function () { addRow("", null, 1); };
  ["cap", "coef", "days", "charge"].forEach(function (id) { document.getElementById(id).oninput = calc; document.getElementById(id).onchange = calc; });
  addRow(PRESETS[0][0], PRESETS[0][1], PRESETS[0][2]);
  addRow(PRESETS[2][0], PRESETS[2][1], PRESETS[2][2]);
  addRow(PRESETS[3][0], PRESETS[3][1], PRESETS[3][2]);
  calc();
})();
