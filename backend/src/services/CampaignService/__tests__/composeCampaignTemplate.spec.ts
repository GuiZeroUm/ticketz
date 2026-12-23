import composeCampaignTemplate from "../composeCampaignTemplate";

const errorOf = (message: string): string => {
  try {
    composeCampaignTemplate(message);
  } catch (error) {
    return (error as { message: string }).message;
  }
  return "";
};

describe("composeCampaignTemplate", () => {
  it("numera as variaveis pela primeira aparicao e reaproveita as repetidas", () => {
    expect(
      composeCampaignTemplate("Ola {nome}, fone {numero}. Tchau {nome}!")
    ).toEqual({
      body: "Ola {{1}}, fone {{2}}. Tchau {{1}}!",
      params: [{ source: "name" }, { source: "number" }],
      examples: ["Maria", "5568999990000"]
    });
  });

  it("mantem emoji e negrito e reduz quebras de linha em excesso", () => {
    const result = composeCampaignTemplate(
      "🎄 *Feliz Natal!*\r\n \r\n\r\n\r\nAbraco"
    );
    expect(result.body).toBe("🎄 *Feliz Natal!*\n\nAbraco");
    expect(result.params).toEqual([]);
  });

  it.each([
    ["   ", "ERR_CAMPAIGN_MESSAGE_REQUIRED"],
    ["Oi {cidade}, tudo bem?", "ERR_CAMPAIGN_MESSAGE_VARIABLE"],
    ["Oi {{1}}, tudo bem?", "ERR_CAMPAIGN_MESSAGE_VARIABLE"],
    ["{nome}, feliz natal", "ERR_CAMPAIGN_MESSAGE_VARIABLE_EDGE"],
    ["Feliz natal {nome}", "ERR_CAMPAIGN_MESSAGE_VARIABLE_EDGE"],
    ["a".repeat(1025), "ERR_META_TEMPLATE_BODY_TOO_LONG"]
  ])("recusa antes da Meta: %#", (message, code) => {
    expect(errorOf(message)).toBe(code);
  });
});
