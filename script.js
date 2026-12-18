document.getElementById("year").textContent = new Date().getFullYear();
var menuBtn = document.getElementById("menuBtn");
var mainNav = document.getElementById("mainNav");
menuBtn.addEventListener("click", function () {
  mainNav.classList.toggle("open");
});
mainNav.querySelectorAll("a").forEach(function (a) {
  a.addEventListener("click", function () { mainNav.classList.remove("open"); });
});
