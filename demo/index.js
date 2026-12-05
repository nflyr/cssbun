const ready_states = { loading: 1, interactive: 2, complete: 3 };

/**
 * STOLE FROM VJS/DOM
 * Enqueue function(s) to execute after DOM is loaded.
 * @param {*} fn A function or an array of functions to be run when page load reaches `safeState`.
 * @param {string} safeState (optional) One of "loading", "interactive" or "complete".
 * @returns The found element or undefined
 */
function onLoad(fn, safeState = "interactive") {
   fn = Array.isArray(fn) ? fn : [fn];
   const runState = ready_states[safeState] || 0;
   const curState = ready_states[document.readyState] || 0;
   let run = curState >= runState;
   if (run) {
      fn.forEach((f) => {
         setTimeout(f);
      });
   } else {
      document.onreadystatechange = () => {
         if (!run && document.readyState === safeState) {
            run = true;
            fn.forEach((f) => {
               setTimeout(f);
            });
         }
      };
   }
}

function getChInPixels(element = document.documentElement) {
   const probe = document.createElement("span");
   probe.style.cssText = "position:absolute;visibility:hidden;width:1ch;white-space:nowrap";
   probe.textContent = "\u200b"; // prevent line/layout issues
   element.append(probe);

   const pixels = probe.getBoundingClientRect().width;
   probe.remove();

   return pixels;
}

/**
 * Isto foi só uma experiência para obter o numero de pixels de um "ch".
 * !SUCESSO!
 */

onLoad(() => {
   console.log(`Chars per pixel: ${getChInPixels()}`);
});
