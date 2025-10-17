const addShoeBtn = document.getElementById("addShoeBtn");
const shoeList = document.getElementById("shoeList");
const retiredList = document.getElementById("retiredList");
const undoBar = document.getElementById("undoBar");
const undoBtn = document.getElementById("undoBtn");

let shoes = JSON.parse(localStorage.getItem("shoes") || "[]");
let undoStack = [];
let activeInputIndex = null;

addShoeBtn.addEventListener("click", () => {
  const name = document.getElementById("shoeName").value.trim();
  const color = document.getElementById("shoeColor").value || "#0077cc";
  if (!name) return;

  shoes.push({ name, km: 0, retired: false, color, target: 800 });
  saveData();
  renderShoes();
  document.getElementById("shoeName").value = "";
});

function showAddInput(index) {
  activeInputIndex = activeInputIndex === index ? null : index;
  renderShoes();
}

function confirmAddRun(index) {
  const input = document.getElementById(`distanceInput-${index}`);
  const value = parseFloat(input.value);
  if (isNaN(value) || value <= 0) {
    alert("Please enter a valid distance.");
    return;
  }

  const prev = JSON.parse(JSON.stringify(shoes));
  shoes[index].km += value;
  undoStack.push(prev);
  activeInputIndex = null;
  saveData();
  renderShoes();
  showUndo();
}

function cancelAddRun() {
  activeInputIndex = null;
  renderShoes();
}

function retireShoe(index) {
  const prev = JSON.parse(JSON.stringify(shoes));
  shoes[index].retired = true;
  undoStack.push(prev);
  saveData();
  renderShoes();
  showUndo();
}

function restoreShoe(index) {
  const prev = JSON.parse(JSON.stringify(shoes));
  shoes[index].retired = false;
  undoStack.push(prev);
  saveData();
  renderShoes();
  showUndo();
}

function deleteShoe(index) {
  const prev = JSON.parse(JSON.stringify(shoes));
  shoes.splice(index, 1);
  undoStack.push(prev);
  saveData();
  renderShoes();
  showUndo();
}

function showUndo() {
  undoBar.classList.remove("hidden");
  setTimeout(() => undoBar.classList.add("hidden"), 6000);
}

undoBtn.addEventListener("click", () => {
  if (undoStack.length > 0) {
    shoes = undoStack.pop();
    saveData();
    renderShoes();
  }
  if (undoStack.length === 0) undoBar.classList.add("hidden");
});

function saveData() {
  localStorage.setItem("shoes", JSON.stringify(shoes));
}

function renderShoes() {
  shoeList.innerHTML = "";
  retiredList.innerHTML = "";

  shoes.forEach((shoe, index) => {
    const div = document.createElement("div");
    div.className = "shoe-card" + (shoe.retired ? " retired" : "");

    const target = shoe.target || 800;
    const progressPercent = Math.min((shoe.km / target) * 100, 100);
    const progressColor = shoe.color || "#0077cc";

    div.innerHTML = `
      <div class="shoe-top">
        <span class="color-dot" style="background:${progressColor}"></span>
        <strong>${shoe.name}</strong>&nbsp;
        <small>(${shoe.km.toFixed(1)} / ${target} km)</small>
      </div>
      <div class="progress-row">
        <div class="progress-bar">
          <div class="progress-fill" style="width:${progressPercent}%; background:${progressColor}"></div>
        </div>
        <div class="button-group">
          ${!shoe.retired ? `
            <button onclick="showAddInput(${index})">Add</button>
            <button onclick="retireShoe(${index})">Retire</button>
            <button onclick="deleteShoe(${index})">Delete</button>
          ` : `
            <button onclick="restoreShoe(${index})">Restore</button>
            <button onclick="deleteShoe(${index})">Delete</button>
          `}
        </div>
      </div>

      ${
        activeInputIndex === index
          ? `
          <div class="add-distance-box">
            <input type="number" id="distanceInput-${index}" placeholder="Enter km" min="0" step="0.1" />
            <button class="save-btn" onclick="confirmAddRun(${index})">Save</button>
            <button class="cancel-btn" onclick="cancelAddRun()">Cancel</button>
          </div>
        `
          : ""
      }
    `;

    if (shoe.retired) retiredList.appendChild(div);
    else shoeList.appendChild(div);
  });
}

renderShoes();
