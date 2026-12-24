(function () {
  "use strict";
  // Presets: manufacturer spec values (see the sources on this page). The fridge is a calculated average.
  var PRESETS = [
    ["電気しき毛布 シングル（DB-U13T 定格）", 54],
    ["電気しき毛布 ダブル（DB-UC6W）", 78],
    ["扇風機 強（F-CP338）", 19],
    ["冷蔵庫 406L 平均（NR-E412PV、計算値）", 34.2],
    ["スマホ充電器（EcoFlow の例）", 20]
  ];
  var rows = document.getElementById("rows");
  var out = document.getElementById("out");
  function el(tag, attrs) { var e = document.createElement(tag); for (var k in attrs) { e.setAttribute(k, attrs[k]); } return e; }
  function addRow(name, w, n) {
    var tr = document.createElement("tr");
    var a = el("input", { type: "text", value: name || "", "aria-label": "家電の名前" }); a.style.width = "12em";
    var b = el("input", { type: "number", min: "0", step: "0.1", value: w == null ? "" : String(w), "aria-label": "消費電力（W）", inputmode: "decimal" });
    var c = el("input", { type: "number", min: "1", step: "1", value: String(n || 1), "aria-label": "台数", inputmode: "numeric" });
    var del = el("button", { type: "button", "aria-label": "この行を削除" }); del.textContent = "削除";
    del.onclick = function () { tr.remove(); calc(); };
    [a, b, c].forEach(function (x) { x.oninput = calc; });
    [a, b, c, del].forEach(function (x) { var td = document.createElement("td"); td.appendChild(x); tr.appendChild(td); });
    rows.appendChild(tr);
  }
  function num(id) { var v = parseFloat(document.getElementById(id).value); return isFinite(v) ? v : NaN; }
  function r1(x) { return Math.round(x * 10) / 10; }
  function calc() {
    var cap = num("cap"), k = parseFloat(document.getElementById("coef").value), rated = num("rated"), want = num("want");
    var total = 0, any = false;
    Array.prototype.forEach.call(rows.querySelectorAll("tr"), function (tr) {
      var ins = tr.querySelectorAll("input"); var w = parseFloat(ins[1].value), n = parseInt(ins[2].value, 10);
      if (isFinite(w) && w > 0 && n > 0) { total += w * n; any = true; }
    });
    if (!(cap > 0)) { out.setAttribute("data-valid", "0"); out.textContent = "容量（Wh）を入れてください。"; return; }
    if (!any) { out.setAttribute("data-valid", "0"); out.textContent = "家電の消費電力（W）を1つ以上入れてください。"; return; }
    var usable = cap * k, hours = usable / total;
    var html = "消費電力の合計：<b>" + r1(total) + " W</b><br>使える電力量：" + r1(usable) + " Wh（" + cap + " Wh × " + k + "、計算値）<br>" +
      "使用時間の目安：<b>" + r1(hours) + " 時間</b>（計算値）";
    if (want > 0) { html += "<br>" + want + " 時間使うのに必要な容量：<b>" + Math.ceil(total * want / k) + " Wh</b> 以上（計算値）"; }
    if (rated > 0 && total > rated) { html += '<br><span class="warn">消費電力の合計が定格出力（' + rated + " W）を超えています。同時には使えません。</span>"; }
    out.setAttribute("data-valid", "1"); out.innerHTML = html;
  }
  var p = document.getElementById("presets");
  PRESETS.forEach(function (x) {
    var b = el("button", { type: "button" }); b.textContent = x[0] + " " + x[1] + "W";
    b.onclick = function () { addRow(x[0], x[1], 1); calc(); }; p.appendChild(b);
  });
  document.getElementById("add").onclick = function () { addRow("", null, 1); };
  ["cap", "coef", "rated", "want"].forEach(function (id) { document.getElementById(id).oninput = calc; document.getElementById(id).onchange = calc; });
  addRow(PRESETS[0][0], PRESETS[0][1], 1);
  addRow(PRESETS[3][0], PRESETS[3][1], 1);
  calc();
})();
