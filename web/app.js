const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const DEFAULTS = [
  { name: "Living room", lengthFt: 18, widthFt: 14, depthInches: 1.5, surface: "carpet", category: 1 },
  { name: "Hallway", lengthFt: 12, widthFt: 4, depthInches: 1, surface: "hardwood", category: 1 },
];
let rooms = DEFAULTS.map((r) => ({ ...r }));

function roomEditor() {
  $("rooms").innerHTML = rooms.map((r, i) =>
    '<div class="room-row" data-i="' + i + '">' +
    '<div class="nmrow"><label>Room<input type="text" data-k="name" value="' + esc(r.name) + '"></label><button type="button" class="icon-btn" data-del="' + i + '" aria-label="Remove room" title="Remove room" style="margin-bottom:6px">×</button></div>' +
    '<label>Length (ft)<input type="number" data-k="lengthFt" value="' + r.lengthFt + '" min="0.5" step="0.5"></label>' +
    '<label>Width (ft)<input type="number" data-k="widthFt" value="' + r.widthFt + '" min="0.5" step="0.5"></label>' +
    '<label>Water depth (in)<input type="number" data-k="depthInches" value="' + r.depthInches + '" min="0" step="0.25"></label>' +
    '<label>Floor surface<select data-k="surface">' + [["carpet", "Carpet + pad"], ["hardwood", "Hardwood"], ["tile", "Tile / vinyl"], ["concrete", "Concrete slab"]].map(([v, l]) => '<option value="' + v + '"' + (r.surface === v ? " selected" : "") + ">" + l + "</option>").join("") + "</select></label>" +
    '<label>Water category<select data-k="category">' + [[1, "Cat 1 \u00b7 clean"], [2, "Cat 2 \u00b7 gray"], [3, "Cat 3 \u00b7 black"]].map(([v, l]) => '<option value="' + v + '"' + (Number(r.category) === v ? " selected" : "") + ">" + l + "</option>").join("") + "</select></label></div>"
  ).join("");
}

function run() {
  const out = $("results");
  if (!rooms.length) { out.innerHTML = '<p class="empty">Add a room to plan extraction.</p>'; return; }
  let plan;
  try {
    plan = ToolA.planMultiRoomExtraction(rooms.map((r) => ({
      lengthFt: Number(r.lengthFt), widthFt: Number(r.widthFt), depthInches: Number(r.depthInches),
      surface: r.surface, category: Number(r.category),
    })));
  } catch (e) {
    out.innerHTML = '<div class="err">' + esc(e.message) + "</div>";
    return;
  }
  const warnings = [...new Set(plan.rooms.flatMap((r) => r.safetyWarnings))];
  const circuits = plan.rooms.reduce((s, r) => s + r.equipment.dedicatedCircuitsNeeded, 0);
  out.innerHTML =
    '<div class="result-head"><div><div class="lbl">Water to extract</div><div class="big">' + plan.totalExtractableGallons.toLocaleString() + ' <span style="font-size:16px;font-weight:600">gallons</span></div></div>' +
    '<span class="badge ' + (plan.maxCategory === 3 ? "critical" : plan.maxCategory === 2 ? "moderate" : "low") + '">Category ' + plan.maxCategory + " water</span></div>" +
    '<div class="metrics four">' +
      '<div class="metric"><strong>' + Math.round(plan.totalWaterWeightLbs).toLocaleString() + ' lb</strong><span>Weight of water</span></div>' +
      '<div class="metric"><strong>' + plan.combinedExtractionHours + ' h</strong><span>Estimated pump-out time</span></div>' +
      '<div class="metric"><strong>' + plan.totalAirMovers + '</strong><span>Air movers</span></div>' +
      '<div class="metric"><strong>' + plan.totalDehumidifierPintsPerDay + ' PPD</strong><span>Dehumidifier capacity</span></div>' +
    "</div>" +
    '<h3 class="sec">Room-by-room plan</h3>' +
    '<table><thead><tr><th>Room</th><th class="num">Area</th><th class="num">Gallons</th><th>Pump / extractor</th><th class="num">Hours</th><th class="num">Dry days</th></tr></thead><tbody>' +
    plan.rooms.map((r, i) => "<tr><td>" + esc(rooms[i].name || "Room " + (i + 1)) + '</td><td class="num">' + r.areaSqFt + ' sq ft</td><td class="num">' + r.totalExtractableGallons + "</td><td>" + esc(r.equipment.pumpTier) + '</td><td class="num">' + r.estimatedExtractionHours + '</td><td class="num">~' + r.estimatedDryingDays + "</td></tr>").join("") +
    "</tbody></table>" +
    '<p style="font-size:13px;margin:8px 0 0;color:#5b6b7a">Plan on about ' + circuits + " dedicated 15A circuit" + (circuits === 1 ? "" : "s") + " for the drying equipment (" + plan.rooms.reduce((s, r) => s + r.equipment.estimatedAmpDraw, 0).toFixed(1) + " A estimated draw).</p>" +
    (warnings.length ? '<h3 class="sec">Safety notes</h3><ul class="list">' + warnings.map((w) => "<li>" + esc(w) + "</li>").join("") + "</ul>" : "") +
    '<p class="disc">' + esc(plan.disclaimer) + "</p>";
}

$("rooms").addEventListener("input", (e) => {
  const row = e.target.closest(".room-row");
  if (!row || !e.target.dataset.k) return;
  rooms[Number(row.dataset.i)][e.target.dataset.k] = e.target.value;
  run();
});
$("rooms").addEventListener("click", (e) => {
  const d = e.target.dataset.del;
  if (d === undefined) return;
  rooms.splice(Number(d), 1);
  roomEditor();
  run();
});
$("addRoom").addEventListener("click", () => {
  rooms.push({ name: "Room " + (rooms.length + 1), lengthFt: 12, widthFt: 10, depthInches: 1, surface: "carpet", category: 1 });
  roomEditor();
  run();
});
$("resetRooms").addEventListener("click", () => { rooms = DEFAULTS.map((r) => ({ ...r })); roomEditor(); run(); });
roomEditor();
run();
