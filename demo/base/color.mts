///
/// WIP - Calculator of color contrast  (NOT READY)
///

///
/// WIP - Calculator of color contrast  (NOT READY)
///

import { parse, convert } from "@f12io/coco";

/*
# WCAG Color contrast table

| Level | Normal Text (<18pt) | Large (18pt to 14pt+bold) |
| ----- | ------------------- | ------------------------- |
| AA    | ≥ 4.5:1             | ≥   3:1                   |
| AAA   | ≥   7:1             | ≥ 4.5:1                   |

*/

/**
 * Calculate the WCAG luminance index of a Color.
 * @param color The color valur to calculate (any type)
 * @param digits The number of precision digits desired
 * @returns The luminance index of a color.
 */
function colorLuminance(color: string, digits?: number): number {
   //validate and normalize color using @f12io/coco library
   function toRgbLinear(color: string): [number, number, number] {
      let c1Res = parse(color);
      if (!c1Res) throw Error(`"${color}" does not represent a valid color`);
      if (c1Res.space !== "rgb") c1Res = convert(c1Res, "rgb");
      const [r, g, b] = c1Res.coords;
      return [r / 255, g / 255, b / 255];
   }
   const rgbNum = toRgbLinear(color);
   const rgbLin = rgbNum.map((v) => (v < 0.03929 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
   const rmul = Math.pow(10, digits ?? 5);
   const [r, g, b] = rgbLin;
   return Math.round((r * 0.2126 + g * 0.7152 + b * 0.0722) * rmul) / rmul;
}

export type WcagContrast = {
   colors: [string, string];
   ratio: number;
   AA: { normal: boolean; large: boolean };
   AAA: { normal: boolean; large: boolean };
};

/**
 * Calculate the contrast ratio between two colors in the browser.
 * @param bg Background color value in RGB or OKLCH format.
 * @param fg Foreground color value in RGB or OKLCH format.
 * @returns A Map of color contrasts for WCG
 */
export function colorContrast(bg: string, fg: string): WcagContrast {
   //calc luminace
   const lumBG = colorLuminance(bg, 4);
   const lumFG = colorLuminance(fg, 4);
   const r = lumBG > lumFG ? (lumBG + 0.05) / (lumFG + 0.05) : (lumFG + 0.05) / (lumBG + 0.05);
   return {
      colors: [bg, fg],
      ratio: Math.round(r * 100) / 100,
      AA: { normal: r >= 4.5, large: r >= 3 },
      AAA: { normal: r >= 7, large: r > 4.5 },
   };
}
