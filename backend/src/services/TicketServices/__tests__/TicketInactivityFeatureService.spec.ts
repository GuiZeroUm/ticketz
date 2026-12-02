import Company from "../../../models/Company";
import { getIO } from "../../../libs/socket";
import {
  isInactivityAutomationAvailable,
  listCompaniesWithInactivityFlag,
  setInactivityAutomationAvailable
} from "../TicketInactivityFeatureService";

jest.mock("../../../models/Company");
jest.mock("../../../libs/socket", () => ({ getIO: jest.fn() }));

const emit = jest.fn();
const to = jest.fn(() => ({ emit }));

const fakeCompany = (inactivityAutomationEnabled: boolean) => {
  const company = {
    id: 7,
    name: "Empresa Exemplo",
    inactivityAutomationEnabled,
    update: jest.fn(
      async (values: { inactivityAutomationEnabled: boolean }) => {
        company.inactivityAutomationEnabled =
          values.inactivityAutomationEnabled;
        return company;
      }
    )
  };
  return company;
};

beforeEach(() => {
  jest.clearAllMocks();
  (getIO as jest.Mock).mockReturnValue({ to });
});

it("treats missing company or false flag as unavailable", async () => {
  await expect(isInactivityAutomationAvailable(0)).resolves.toBe(false);

  (Company.findByPk as jest.Mock).mockResolvedValueOnce(null);
  await expect(isInactivityAutomationAvailable(7)).resolves.toBe(false);

  (Company.findByPk as jest.Mock).mockResolvedValueOnce({
    inactivityAutomationEnabled: false
  });
  await expect(isInactivityAutomationAvailable(7)).resolves.toBe(false);

  (Company.findByPk as jest.Mock).mockResolvedValueOnce({
    inactivityAutomationEnabled: true
  });
  await expect(isInactivityAutomationAvailable(7)).resolves.toBe(true);
});

it("switches the flag and notifies only that company", async () => {
  const company = fakeCompany(false);
  (Company.findByPk as jest.Mock).mockResolvedValue(company);

  const result = await setInactivityAutomationAvailable(7, true);

  expect(company.update).toHaveBeenCalledWith({
    inactivityAutomationEnabled: true
  });
  expect(result).toEqual({
    id: 7,
    name: "Empresa Exemplo",
    inactivityAutomationEnabled: true
  });
  expect(to).toHaveBeenCalledWith("company-7-mainchannel");
  expect(emit).toHaveBeenCalledWith(
    "company-7-inactivity-automation-availability",
    { enabled: true }
  );
});

it("rejects an unknown company", async () => {
  (Company.findByPk as jest.Mock).mockResolvedValue(null);

  await expect(
    setInactivityAutomationAvailable(99, true)
  ).rejects.toMatchObject({
    message: "ERR_COMPANY_NOT_FOUND",
    statusCode: 404
  });
});

it("lists companies with the flag normalized to a boolean", async () => {
  (Company.findAndCountAll as jest.Mock).mockResolvedValue({
    rows: [
      {
        get: () => ({
          id: 1,
          name: "Empresa A",
          whatsappMode: "normal",
          inactivityAutomationEnabled: true
        })
      },
      {
        get: () => ({
          id: 2,
          name: "Empresa B",
          whatsappMode: "meta",
          inactivityAutomationEnabled: null
        })
      }
    ],
    count: 2
  });

  await expect(listCompaniesWithInactivityFlag({})).resolves.toEqual({
    companies: [
      {
        id: 1,
        name: "Empresa A",
        whatsappMode: "normal",
        inactivityAutomationEnabled: true
      },
      {
        id: 2,
        name: "Empresa B",
        whatsappMode: "meta",
        inactivityAutomationEnabled: false
      }
    ],
    hasMore: false
  });
});
