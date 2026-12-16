import Campaign from "../../../models/Campaign";
import CampaignOptOut from "../../../models/CampaignOptOut";
import CampaignShipping from "../../../models/CampaignShipping";
import ApplyMetaShippingStatus from "../ApplyMetaShippingStatus";

const emit = jest.fn();
const to = jest.fn(() => ({ emit }));

jest.mock("../../../libs/socket", () => ({
  getIO: () => ({ to })
}));
jest.mock("../OfficialCampaignDispatch", () => ({
  optOutKey: (n: string) => String(n).replace(/\D/g, "")
}));

const found = (status: string) => {
  const record = {
    status,
    number: "5568999990000",
    campaign: { id: 1 },
    update: jest.fn(async function update(values) {
      Object.assign(record, values);
    })
  };
  jest.spyOn(CampaignShipping, "findOne").mockResolvedValue(record as never);
  return record;
};

describe("ApplyMetaShippingStatus", () => {
  beforeEach(() => {
    jest.restoreAllMocks();
    emit.mockClear();
    to.mockClear();
  });

  it("escopa a busca pela empresa da conexao", async () => {
    const spy = jest.spyOn(CampaignShipping, "findOne").mockResolvedValue(null);

    const handled = await ApplyMetaShippingStatus(9, {
      id: "wamid.X",
      status: "delivered"
    });

    expect(handled).toBe(false);
    const options = spy.mock.calls[0][0] as {
      include: { model: unknown; where: unknown }[];
    };
    expect(options.include[0].model).toBe(Campaign);
    expect(options.include[0].where).toEqual({ companyId: 9 });
  });

  it("avanca SENT -> DELIVERED -> READ e emite o evento da empresa", async () => {
    const record = found("SENT");

    await ApplyMetaShippingStatus(9, { id: "w", status: "delivered" });
    expect(record.status).toBe("DELIVERED");

    await ApplyMetaShippingStatus(9, {
      id: "w",
      status: "read",
      timestamp: "1765850000"
    });
    expect(record.status).toBe("READ");
    expect(record.update).toHaveBeenLastCalledWith(
      expect.objectContaining({
        status: "READ",
        readAt: new Date(1765850000 * 1000)
      })
    );
    expect(to).toHaveBeenCalledWith("company-9-mainchannel");
    expect(emit).toHaveBeenCalledWith(
      "company-9-campaign",
      expect.objectContaining({ action: "update" })
    );
  });

  it("ignora recibo atrasado (delivered depois de read)", async () => {
    const record = found("READ");

    const handled = await ApplyMetaShippingStatus(9, {
      id: "w",
      status: "delivered"
    });

    expect(handled).toBe(true);
    expect(record.update).not.toHaveBeenCalled();
    expect(emit).not.toHaveBeenCalled();
  });

  it("grava FAILED com codigo e motivo", async () => {
    const record = found("SENT");

    await ApplyMetaShippingStatus(9, {
      id: "w",
      status: "failed",
      errors: [{ code: 131026, title: "Message undeliverable" }]
    });

    expect(record.update).toHaveBeenCalledWith({
      status: "FAILED",
      failureCode: 131026,
      failureReason: "Message undeliverable"
    });
  });

  it("131050 grava descadastro da empresa", async () => {
    found("SENT");
    const create = jest
      .spyOn(CampaignOptOut, "findOrCreate")
      .mockResolvedValue([{}, true] as never);

    await ApplyMetaShippingStatus(9, {
      id: "w",
      status: "failed",
      recipient_id: "5568999990000",
      errors: [{ code: 131050, title: "opted out" }]
    });

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { companyId: 9, number: "5568999990000" }
      })
    );
  });

  it("nao regride um envio FAILED por recibo posterior", async () => {
    const record = found("FAILED");

    await ApplyMetaShippingStatus(9, { id: "w", status: "delivered" });

    expect(record.update).not.toHaveBeenCalled();
  });
});
