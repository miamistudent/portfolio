import { initMotion } from "./motion.js";
initMotion();
const printButton = document.querySelector("#print-project");
printButton.hidden = false;
printButton.addEventListener("click", () => window.print());
