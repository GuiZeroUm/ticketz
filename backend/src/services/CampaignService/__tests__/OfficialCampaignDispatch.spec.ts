import CampaignOptOut from "../../../models/CampaignOptOut";
import CampaignShipping from "../../../models/CampaignShipping";
import CampaignSetting from "../../../models/CampaignSetting";
import { MetaGraphApiError } from "../../MetaWhatsAppServices/MetaGraphApiClient";
import GetMetaPhoneNumberHealthService from "../../MetaWhatsAppServices/GetMetaPhoneNumberHealthService";
import SendMetaTemplateMessageService from "../../MetaWhatsAppServices/SendMetaTemplateMessageService";
import sentInLast24h from "../sentInLast24h";
import dispatchOfficialCampaignMessage, {
  optOutKey,
  resolveTemplateParams,
  sanitizeParam
} from "../OfficialCampaignDispatch";

jest.mock("../sentInLast24h");
jest.mock("../../MetaWhatsAppServices/GetMetaPhoneNumberHealthService");
jest.mock("../../MetaWhatsAppServices/SendMetaTemplateMessageService");
jest.mock("../../MetaWhatsAppServices/SendMetaMediaMessageService", () => ({
  uploadMetaMedia: jest.fn()
}));

const health = GetMetaPhoneNumberHealthService as jest.Mock;
const sendTemplate = SendMetaTemplateMessageService as jest.Mock;
const used = sentInLast24h as jest.Mock;
const campaign = (extra = {}) =>
  ({
    id: 1,
    companyId: 9,
    templateName: "troca_app",
    templateLanguage: "pt_BR",
    templateParams: [{ source: "name" }],
    templateHeaderType: null,
    ...extra
  }) as never;

const shipping = (extra = {}) => {
  const record = {
    id: 10,
    number: "5568999990000",
    status: "PREPARING",
    deliveredAt: null,
    update: jest.fn(async function update(values) {
      Object.assign(record, values);
    }),
    ...extra
  };
  return record;
};

const whatsapp = { id: 16 } as never;
const contact = { name: "Maria", number: "5568999990000" } as never;
const deps = () => ({ requeue: jest.fn(), halt: jest.fn() });

describe("dispatchOfficialCampaignMessage", () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.spyOn(CampaignOptOut, "findOne").mockResolvedValue(null);
    jest.spyOn(CampaignSetting, "findOne").mockResolvedValue(null);
    jest.spyOn(CampaignShipping, "update").mockResolvedValue([1] as never);
    jest.spyOn(CampaignShipping, "findAll").mockResolvedValue([]);
    health.mockResolvedValue({
      qualityRating: "GREEN",
      messagingLimit: 1000,
      status: "CONNECTED",
      messagingLimitTier: "TIER_1K"
    });
    used.mockResolvedValue(0);
    sendTemplate.mockResolvedValue("wamid.OK");
  });

  it("grava SENDING antes da chamada de rede e termina em SENT com o wamid", async () => {
    const order: string[] = [];
    (CampaignShipping.update as jest.Mock).mockImplementation(async () => {
      order.push("SENDING");
      return [1];
    });
    sendTemplate.mockImplementation(async () => {
      order.push("NETWORK");
      return "wamid.OK";
    });
    const record = shipping();

    const result = await dispatchOfficialCampaignMessage(
      campaign(),
      record as never,
      contact,
      whatsapp,
      deps()
    );

    expect(result).toBe("SENT");
    expect(order).toEqual(["SENDING", "NETWORK"]);
    expect(record.update).toHaveBeenCalledWith(
      expect.objectContaining({ status: "SENT", messageId: "wamid.OK" })
    );
    expect(sendTemplate).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "5568999990000",
        name: "troca_app",
        parameters: ["Maria"]
      })
    );
  });

  it.each(["SENT", "FAILED", "UNCERTAIN", "SENDING", "SKIPPED"])(
    "nunca reenvia um destinatario em %s",
    async status => {
      const result = await dispatchOfficialCampaignMessage(
        campaign(),
        shipping({ status }) as never,
        contact,
        whatsapp,
        deps()
      );

      expect(result).toBe("IGNORED");
      expect(sendTemplate).not.toHaveBeenCalled();
    }
  );

  it("pula numero descadastrado sem enviar", async () => {
    jest.spyOn(CampaignOptOut, "findOne").mockResolvedValue({ id: 1 } as never);
    const record = shipping();

    const result = await dispatchOfficialCampaignMessage(
      campaign(),
      record as never,
      contact,
      whatsapp,
      deps()
    );

    expect(result).toBe("SKIPPED");
    expect(record.update).toHaveBeenCalledWith({
      status: "SKIPPED",
      failureReason: "OPTED_OUT"
    });
    expect(sendTemplate).not.toHaveBeenCalled();
  });

  it("pula numero invalido", async () => {
    const result = await dispatchOfficialCampaignMessage(
      campaign(),
      shipping({ number: "123" }) as never,
      contact,
      whatsapp,
      deps()
    );

    expect(result).toBe("SKIPPED");
    expect(sendTemplate).not.toHaveBeenCalled();
  });

  it("para a campanha quando a qualidade do numero e RED", async () => {
    health.mockResolvedValue({ qualityRating: "RED", messagingLimit: 1000 });
    const d = deps();

    const result = await dispatchOfficialCampaignMessage(
      campaign(),
      shipping() as never,
      contact,
      whatsapp,
      d
    );

    expect(result).toBe("HALTED");
    expect(d.halt).toHaveBeenCalledWith("QUALITY_RED");
    expect(sendTemplate).not.toHaveBeenCalled();
  });

  it("reagenda sem enviar quando o teto das ultimas 24 h foi atingido", async () => {
    health.mockResolvedValue({ qualityRating: "GREEN", messagingLimit: 250 });
    // teto 250 * 0.9 = 225; campanha ja enviou 225 e a cobranca 0
    used.mockResolvedValue(225);
    const d = deps();

    const result = await dispatchOfficialCampaignMessage(
      campaign(),
      shipping() as never,
      contact,
      whatsapp,
      d
    );

    expect(result).toBe("REQUEUED");
    expect(d.requeue).toHaveBeenCalled();
    expect(sendTemplate).not.toHaveBeenCalled();
  });

  it("conta a cobranca automatica no mesmo teto", async () => {
    health.mockResolvedValue({ qualityRating: "GREEN", messagingLimit: 250 });
    used.mockResolvedValue(225);

    const result = await dispatchOfficialCampaignMessage(
      campaign(),
      shipping() as never,
      contact,
      whatsapp,
      deps()
    );

    expect(result).toBe("REQUEUED");
  });

  it("respeita o teto menor definido pelo operador", async () => {
    jest
      .spyOn(CampaignSetting, "findOne")
      .mockResolvedValue({ value: "50" } as never);
    used.mockResolvedValue(50);

    const result = await dispatchOfficialCampaignMessage(
      campaign(),
      shipping() as never,
      contact,
      whatsapp,
      deps()
    );

    expect(result).toBe("REQUEUED");
  });

  it("reagenda sem enviar quando nao consegue ler a saude do numero", async () => {
    health.mockRejectedValue(new Error("boom"));
    const d = deps();

    const result = await dispatchOfficialCampaignMessage(
      campaign(),
      shipping() as never,
      contact,
      whatsapp,
      d
    );

    expect(result).toBe("REQUEUED");
    expect(sendTemplate).not.toHaveBeenCalled();
  });

  it("falha ambigua (sem resposta da Meta) vira UNCERTAIN e nao e reagendada", async () => {
    sendTemplate.mockRejectedValue(
      new MetaGraphApiError("Meta Graph API request failed")
    );
    const record = shipping();
    const d = deps();

    const result = await dispatchOfficialCampaignMessage(
      campaign(),
      record as never,
      contact,
      whatsapp,
      d
    );

    expect(result).toBe("UNCERTAIN");
    expect(record.status).toBe("UNCERTAIN");
    expect(d.requeue).not.toHaveBeenCalled();
  });

  it("erro com codigo da Meta vira FAILED com o codigo gravado", async () => {
    sendTemplate.mockRejectedValue(new MetaGraphApiError("x", 131026));
    const record = shipping();

    const result = await dispatchOfficialCampaignMessage(
      campaign(),
      record as never,
      contact,
      whatsapp,
      deps()
    );

    expect(result).toBe("FAILED");
    expect(record.update).toHaveBeenCalledWith(
      expect.objectContaining({ status: "FAILED", failureCode: 131026 })
    );
  });

  it.each([130429, 131056])(
    "codigo %s volta para PREPARING e reagenda",
    async code => {
      sendTemplate.mockRejectedValue(new MetaGraphApiError("x", code));
      const record = shipping();
      const d = deps();

      const result = await dispatchOfficialCampaignMessage(
        campaign(),
        record as never,
        contact,
        whatsapp,
        d
      );

      expect(result).toBe("REQUEUED");
      expect(record.status).toBe("PREPARING");
      expect(d.requeue).toHaveBeenCalled();
    }
  );

  it.each([131048, 132015, 132016])(
    "codigo %s para a campanha inteira",
    async code => {
      sendTemplate.mockRejectedValue(new MetaGraphApiError("x", code));
      const d = deps();

      const result = await dispatchOfficialCampaignMessage(
        campaign(),
        shipping() as never,
        contact,
        whatsapp,
        d
      );

      expect(result).toBe("HALTED");
      expect(d.halt).toHaveBeenCalled();
    }
  );

  it("para a campanha quando a taxa de falha passa do limiar", async () => {
    sendTemplate.mockRejectedValue(new MetaGraphApiError("x", 131026));
    jest
      .spyOn(CampaignShipping, "findAll")
      .mockResolvedValue(
        [...Array(10).fill("FAILED"), ...Array(15).fill("SENT")].map(
          status => ({ status })
        ) as never
      );
    const d = deps();

    const result = await dispatchOfficialCampaignMessage(
      campaign(),
      shipping() as never,
      contact,
      whatsapp,
      d
    );

    expect(result).toBe("HALTED");
    expect(d.halt).toHaveBeenCalledWith("HIGH_FAILURE_RATE");
  });

  it("nao dispara o disjuntor com poucos envios resolvidos", async () => {
    sendTemplate.mockRejectedValue(new MetaGraphApiError("x", 131026));
    jest
      .spyOn(CampaignShipping, "findAll")
      .mockResolvedValue([{ status: "FAILED" }] as never);

    const result = await dispatchOfficialCampaignMessage(
      campaign(),
      shipping() as never,
      contact,
      whatsapp,
      deps()
    );

    expect(result).toBe("FAILED");
  });

  it("nao envia se outro worker ja reivindicou o destinatario", async () => {
    (CampaignShipping.update as jest.Mock).mockResolvedValue([0]);

    const result = await dispatchOfficialCampaignMessage(
      campaign(),
      shipping() as never,
      contact,
      whatsapp,
      deps()
    );

    expect(result).toBe("IGNORED");
    expect(sendTemplate).not.toHaveBeenCalled();
  });

  it("falha o destinatario quando uma variavel fica vazia", async () => {
    const record = shipping();

    const result = await dispatchOfficialCampaignMessage(
      campaign({ templateParams: [{ source: "email" }] }),
      record as never,
      { name: "Maria", number: "5568999990000" } as never,
      whatsapp,
      deps()
    );

    expect(result).toBe("FAILED");
    expect(record.update).toHaveBeenCalledWith(
      expect.objectContaining({ failureReason: "INVALID_TEMPLATE_PARAMS" })
    );
    expect(sendTemplate).not.toHaveBeenCalled();
  });

  it("para a campanha sem template selecionado", async () => {
    const d = deps();

    const result = await dispatchOfficialCampaignMessage(
      campaign({ templateName: null }),
      shipping() as never,
      contact,
      whatsapp,
      d
    );

    expect(result).toBe("HALTED");
    expect(d.halt).toHaveBeenCalledWith("TEMPLATE_NOT_SELECTED");
  });
});

describe("helpers", () => {
  it("sanitizeParam remove quebras de linha e espacos repetidos", () => {
    expect(sanitizeParam("  Maria \n\t  Silva  ")).toBe("Maria Silva");
    expect(sanitizeParam(null)).toBe("");
  });

  it("resolveTemplateParams mapeia campos e valores fixos", () => {
    expect(
      resolveTemplateParams(
        [
          { source: "name" },
          { source: "fixed", value: "https://app.example/x" }
        ],
        { name: "Maria" },
        2
      )
    ).toEqual(["Maria", "https://app.example/x"]);
  });

  it("resolveTemplateParams usa 'cliente' quando o nome esta vazio", () => {
    expect(
      resolveTemplateParams([{ source: "name" }], { name: "" }, 1)
    ).toEqual(["cliente"]);
  });

  it("resolveTemplateParams recusa quantidade diferente da esperada", () => {
    expect(
      resolveTemplateParams([{ source: "name" }], { name: "M" }, 2)
    ).toBeNull();
  });

  it("optOutKey iguala o numero com e sem o nono digito", () => {
    expect(optOutKey("+55 (68) 99999-0000")).toBe(optOutKey("556899990000"));
  });
});
