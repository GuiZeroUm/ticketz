import {
  brandShades,
  brandCssVars,
  contrastRatio,
  mixOklab,
  normalizeBrand,
  readableOn
} from "./brandShades";

describe("brandShades", () => {
  it("usa o azul do design quando a empresa nao tem cor salva", () => {
    expect(normalizeBrand("")).toBe("#024BF4");
    expect(normalizeBrand(undefined)).toBe("#024BF4");
    // placeholder do App.js enquanto a marca carrega
    expect(normalizeBrand("#888")).toBe("#024BF4");
  });

  it("mantem a cor da marca da empresa", () => {
    expect(brandShades("#7c3aed").brand).toBe("#7C3AED");
    expect(brandShades("#0E7A52").brand).toBe("#0E7A52");
  });

  it("deriva o accent escuro como o design (oklab 58% com branco)", () => {
    expect(brandShades("#024BF4").accentDark).toBe(
      mixOklab("#024BF4", "#FFFFFF", 0.58)
    );
  });

  it.each(["#024BF4", "#FFD400", "#00FF00", "#7C3AED", "#C2410C", "#111111"])(
    "texto sobre %s tem contraste >= 4.5:1 nos dois modos",
    color => {
      const s = brandShades(color);
      expect(contrastRatio(s.brand, s.onBrand)).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(s.accentDark, s.onAccentDark)
      ).toBeGreaterThanOrEqual(4.5);
    }
  );

  it("escolhe branco no azul padrao e tinta escura no amarelo", () => {
    expect(readableOn("#024BF4")).toBe("#FFFFFF");
    expect(readableOn("#FFD400")).toBe("#0B0F15");
  });

  it("expoe as variaveis lidas pelo re.css", () => {
    expect(Object.keys(brandCssVars("#024BF4"))).toEqual([
      "--re-brand",
      "--re-on-brand",
      "--re-brand-dark",
      "--re-on-brand-dark"
    ]);
  });
});
