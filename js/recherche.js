const q = document.getElementById("q");
const nb = document.getElementById("nb-resultats");
const total = document.querySelectorAll(".item").length;
q.addEventListener("input", () => {
  const term = q.value.trim().toLowerCase();
  let visibles = 0;
  document.querySelectorAll(".grid").forEach(grid => {
    let shown = 0;
    grid.querySelectorAll(".item").forEach(item => {
      const match = !term || item.textContent.toLowerCase().includes(term);
      item.style.display = match ? "" : "none";
      if (match) shown++;
    });
    visibles += shown;
    document.querySelector('[data-empty="' + grid.dataset.source + '"]').style.display = shown ? "none" : "block";
  });
  if (nb) {
    nb.textContent = term
      ? visibles + (visibles > 1 ? " ressources affichées" : " ressource affichée") + " sur " + total
      : "";
  }
});
