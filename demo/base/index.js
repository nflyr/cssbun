import { colorContrast } from "./color.mts";

function load() {
   const load = () => {
      const _ColorIndex = ["050", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"];
      const _SizeFromXs = ["xs", "s", "m", "l", "xl"];
      const _SizeFromS = ["s", "m", "l"];

      //build background map
      const colorMapBg = document.querySelector("#color-map-bg");
      const colorMapTx = document.querySelector("#color-map-tx");
      _ColorIndex.forEach((c) => {
         //background colors
         const bg = document.createElement("div");
         bg.classList.add("p-m", `text-${_ColorIndex.length - 1}`, `bg-${c}`);
         bg.textContent = `bg-${c}`;
         colorMapBg?.appendChild(bg);
         //text colors
         const tx = document.createElement("div");
         tx.classList.add("p-m", `bg-${_ColorIndex.length - 1}`, `text-${c}`);
         tx.textContent = `text-${c} -- ${colorContrast("#FA6734", "#a3df14").ratio}`;
         colorMapTx?.appendChild(tx);
      });
   };
}

//when page ready...
let r = false;
document.onreadystatechange = () => {
   if (document.readyState !== "loading" && r === false) {
      r = true;
      load();
   }
};
