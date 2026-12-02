import AppError from "../../../errors/AppError";
import { GetCompanySetting } from "../../../helpers/CheckSettings";
import Company from "../../../models/Company";
import Whatsapp from "../../../models/Whatsapp";
import UpdateSettingService from "../../SettingServices/UpdateSettingService";
import { isInactivityAutomationAvailable } from "../TicketInactivityFeatureService";
import {
  DEFAULT_INACTIVITY_CLOSE_MINUTES,
  DEFAULT_INACTIVITY_WARNING_MESSAGE,
  DEFAULT_INACTIVITY_WARNING_MINUTES,
  GetInactivityConfig,
  INACTIVITY_SETTING_KEYS,
  isInactivityConfigUsable,
  isInactivitySettingKey,
  ShowInactivitySettingsService,
  UpdateInactivitySettingsService,
  validateInactivityConfig
} from "../TicketInactivitySettingsService";

jest.mock("../../../models/Company");
jest.mock("../../../models/Whatsapp");
jest.mock("../../../helpers/CheckSettings", () => ({
  GetCompanySetting: jest.fn()
}));
jest.mock("../../SettingServices/UpdateSettingService", () => ({
  __esModule: true,
  default: jest.fn()
}));
jest.mock("../TicketInactivityFeatureService", () => ({
  isInactivityAutomationAvailable: jest.fn()
}));

const valid = {
  enabled: true,
  warningMessage: "Olá, você ainda está aí?",
  warningMinutes: 30,
  closeMinutes: 60
};

const expectCode = (fn: () => unknown, code: string) => {
  try {
    fn();
  } catch (error) {
    expect(error).toBeInstanceOf(AppError);
    expect((error as AppError).message).toBe(code);
    return;
  }
  throw new Error(`expected ${code}`);
};

beforeEach(() => {
  jest.clearAllMocks();
  (GetCompanySetting as jest.Mock).mockImplementation(
    async (_companyId: number, _key: string, fallback: string) => fallback
  );
  (Company.findByPk as jest.Mock).mockResolvedValue({
    id: 1,
    whatsappMode: "normal"
  });
  (Whatsapp.count as jest.Mock).mockResolvedValue(0);
});

describe("defaults", () => {
  it("starts disabled with the default text and times", async () => {
    await expect(GetInactivityConfig(1)).resolves.toEqual({
      enabled: false,
      warningMessage: DEFAULT_INACTIVITY_WARNING_MESSAGE,
      warningMinutes: DEFAULT_INACTIVITY_WARNING_MINUTES,
      closeMinutes: DEFAULT_INACTIVITY_CLOSE_MINUTES
    });
    expect(DEFAULT_INACTIVITY_WARNING_MESSAGE).toBe("Olá, você ainda está aí?");
    expect(DEFAULT_INACTIVITY_WARNING_MINUTES).toBe(30);
    expect(DEFAULT_INACTIVITY_CLOSE_MINUTES).toBe(60);
  });

  it("falls back to defaults for garbage stored values", async () => {
    const stored: Record<string, string> = {
      [INACTIVITY_SETTING_KEYS.enabled]: "enabled",
      [INACTIVITY_SETTING_KEYS.warningMessage]: "   ",
      [INACTIVITY_SETTING_KEYS.warningMinutes]: "-3",
      [INACTIVITY_SETTING_KEYS.closeMinutes]: "abc"
    };
    (GetCompanySetting as jest.Mock).mockImplementation(
      async (_companyId: number, key: string) => stored[key]
    );

    await expect(GetInactivityConfig(1)).resolves.toEqual({
      enabled: true,
      warningMessage: DEFAULT_INACTIVITY_WARNING_MESSAGE,
      warningMinutes: 30,
      closeMinutes: 60
    });
  });
});

describe("validateInactivityConfig", () => {
  it("accepts a valid payload and trims the text", () => {
    expect(
      validateInactivityConfig({ ...valid, warningMessage: "  Oi?  " })
    ).toEqual({ ...valid, warningMessage: "Oi?" });
    expect(
      validateInactivityConfig({
        ...valid,
        warningMinutes: "10",
        closeMinutes: "20"
      })
    ).toMatchObject({ warningMinutes: 10, closeMinutes: 20 });
  });

  it.each([[null], ["text"], [{ ...valid, enabled: "yes" }]])(
    "rejects a malformed payload %#",
    payload => {
      expectCode(
        () => validateInactivityConfig(payload),
        "ERR_INACTIVITY_INVALID_CONFIG"
      );
    }
  );

  it.each([[""], ["   "], [42], ["x".repeat(1001)]])(
    "rejects the warning text %#",
    warningMessage => {
      expectCode(
        () => validateInactivityConfig({ ...valid, warningMessage }),
        "ERR_INACTIVITY_INVALID_MESSAGE"
      );
    }
  );

  it.each([
    [0, 60],
    [-5, 60],
    [1.5, 60],
    [30, "60min"],
    [30, null],
    [30, 999999]
  ])("rejects non positive integer minutes (%p, %p)", (warn, close) => {
    expectCode(
      () =>
        validateInactivityConfig({
          ...valid,
          warningMinutes: warn,
          closeMinutes: close
        }),
      "ERR_INACTIVITY_INVALID_MINUTES"
    );
  });

  it.each([
    [60, 60],
    [60, 30]
  ])("requires close after warning (%p, %p)", (warn, close) => {
    expectCode(
      () =>
        validateInactivityConfig({
          ...valid,
          warningMinutes: warn,
          closeMinutes: close
        }),
      "ERR_INACTIVITY_CLOSE_BEFORE_WARNING"
    );
  });

  it("flags unusable stored configs", () => {
    expect(isInactivityConfigUsable(valid)).toBe(true);
    expect(isInactivityConfigUsable({ ...valid, enabled: false })).toBe(false);
    expect(isInactivityConfigUsable({ ...valid, closeMinutes: 30 })).toBe(
      false
    );
  });
});

describe("protected keys", () => {
  it("routes the inactivity keys away from the generic settings endpoint", () => {
    Object.values(INACTIVITY_SETTING_KEYS).forEach(key =>
      expect(isInactivitySettingKey(key)).toBe(true)
    );
    expect(isInactivitySettingKey("userRating")).toBe(false);
  });
});

describe("UpdateInactivitySettingsService", () => {
  it("refuses to save when the super admin flag is off", async () => {
    (isInactivityAutomationAvailable as jest.Mock).mockResolvedValue(false);

    await expect(
      UpdateInactivitySettingsService(1, valid)
    ).rejects.toMatchObject({
      message: "ERR_INACTIVITY_NOT_AVAILABLE",
      statusCode: 403
    });
    expect(UpdateSettingService).not.toHaveBeenCalled();
  });

  it("does not save anything when validation fails", async () => {
    (isInactivityAutomationAvailable as jest.Mock).mockResolvedValue(true);

    await expect(
      UpdateInactivitySettingsService(1, { ...valid, closeMinutes: 10 })
    ).rejects.toMatchObject({ message: "ERR_INACTIVITY_CLOSE_BEFORE_WARNING" });
    expect(UpdateSettingService).not.toHaveBeenCalled();
  });

  it("saves every key for the caller's company, the switch last", async () => {
    (isInactivityAutomationAvailable as jest.Mock).mockResolvedValue(true);

    await UpdateInactivitySettingsService(7, valid);

    const calls = (UpdateSettingService as jest.Mock).mock.calls.map(
      ([args]) => args
    );
    expect(calls).toEqual([
      {
        companyId: 7,
        key: "inactivityWarningMessage",
        value: valid.warningMessage
      },
      { companyId: 7, key: "inactivityWarningMinutes", value: "30" },
      { companyId: 7, key: "inactivityCloseMinutes", value: "60" },
      { companyId: 7, key: "inactivityAutomation", value: "enabled" }
    ]);
  });
});

describe("ShowInactivitySettingsService", () => {
  it("reports availability and the official mode hints", async () => {
    (isInactivityAutomationAvailable as jest.Mock).mockResolvedValue(true);
    (Company.findByPk as jest.Mock).mockResolvedValue({
      id: 1,
      whatsappMode: "meta"
    });
    (Whatsapp.count as jest.Mock).mockResolvedValue(1);

    await expect(ShowInactivitySettingsService(1)).resolves.toMatchObject({
      available: true,
      enabled: false,
      whatsappMode: "meta",
      hasOfficialConnection: true
    });
  });
});
