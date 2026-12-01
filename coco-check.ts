import { parse, convert } from "@f12io/coco";

function luminace(color: string, digits?: number): number {
   //validate and normalize color using @f12io/coco library
   function toRgbLinear(color: string): [number, number, number] {
      let c1Res = parse(color);
      if (!c1Res) throw Error(`"${color}" does not represent a valid color`);
      if (c1Res.space !== "rgb") c1Res = convert(c1Res, "rgb");
      const rgb: [number, number, number] = c1Res.coords.map((v) => v / 255);
      return rgb;
   }
   const rgbNum = toRgbLinear(color);
   const rgbLin = rgbNum.map((v) => (v < 0.03929 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)));
   const rmul = Math.pow(10, digits ?? 5);
   const [r, g, b] = rgbLin;
   return Math.round((r * 0.212621 + g * 0.715166 + b * 0.072175) * rmul) / rmul;
}

const bg = luminace("#00FF00", 4);
const fg = luminace("#FFFFFF", 4);
const r = bg > fg ? (bg + 0.05) / (fg + 0.05) : (fg + 0.05) / (bg + 0.05);
console.log(bg, fg, {
   colors: [bg, fg],
   contrast: Math.round(r * 100) / 100,
   AA: { normal: r >= 4.5, large: r >= 3 },
   AAA: { normal: r >= 7, large: r > 4.5 },
});
