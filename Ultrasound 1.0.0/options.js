// AI DISCLOSURE: all code in this extension was written by Claude, an AI assistant made by Anthropic (model: Claude Sonnet 5.5), at the request of the Ultrasound capstone team, who review and test it.
(function () {
  const KEY = "trustedSenders";
  const list = document.getElementById("list");
  const empty = document.getElementById("empty");
  const clear = document.getElementById("clear");

  function save(arr, then) {
    chrome.storage.local.set({ [KEY]: arr }, then || function () {});
  }

  function draw(arr) {
    list.textContent = "";
    arr.forEach(function (addr) {
      const li = document.createElement("li");
      const span = document.createElement("span");
      span.textContent = addr;
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = "Remove";
      b.addEventListener("click", function () {
        save(arr.filter(function (x) { return x !== addr; }), load);
      });
      li.appendChild(span);
      li.appendChild(b);
      list.appendChild(li);
    });
    empty.hidden = arr.length > 0;
    clear.hidden = arr.length === 0;
  }

  function load() {
    chrome.storage.local.get(KEY, function (r) { draw((r && r[KEY]) || []); });
  }

  clear.addEventListener("click", function () { save([], load); });
  load();
})();
