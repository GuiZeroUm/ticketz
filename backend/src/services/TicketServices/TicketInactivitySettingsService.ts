import AppError from "../../errors/AppError";
import { GetCompanySetting } from "../../helpers/CheckSettings";
import Company from "../../models/Company";
import Whatsapp from "../../models/Whatsapp";
import UpdateSettingService from "../SettingServices/UpdateSettingService";
import { isInactivityAutomationAvailable } from "./TicketInactivityFeatureService";

export const INACTIVITY_SETTING_KEYS = {
  enabled: "inactivityAutomation",
  warningMessage: "inactivityWarningMessage",
  warningMinutes: "inactivityWarningMinutes",
  closeMinutes: "inactivityCloseMinutes"
} as const;

export const DEFAULT_INACTIVITY_WARNING_MESSAGE = "Olá, você ainda está aí?";
export const DEFAULT_INACTIVITY_WARNING_MINUTES = 30;
export const DEFAULT_INACTIVITY_CLOSE_MINUTES = 60;
export const MAX_INACTIVITY_MINUTES = 7 * 24 * 60;
export const MAX_INACTIVITY_WARNING_MESSAGE_LENGTH = 1000;

const PROTECTED_KEYS = new Set<string>(Object.values(INACTIVITY_SETTING_KEYS));

// The generic PUT /settings/:key would skip the cross-field validation, so
// these keys can only be written through the dedicated endpoint.
export const isInactivitySettingKey = (key: string): boolean =>
  PROTECTED_KEYS.has(key);

export interface InactivityConfig {
  enabled: boolean;
  warningMessage: string;
  warningMinutes: number;
  closeMinutes: number;
}

const readMinutes = (value: string, fallback: number): number => {
  if (!/^\d{1,6}$/.test(String(value ?? ""))) return fallback;
  const parsed = Number(value);
  return parsed > 0 ? parsed : fallback;
};

export const GetInactivityConfig = async (
  companyId: number
): Promise<InactivityConfig> => {
  const [enabled, warningMessage, warningMinutes, closeMinutes] =
    await Promise.all([
      GetCompanySetting(companyId, INACTIVITY_SETTING_KEYS.enabled, "disabled"),
      GetCompanySetting(
        companyId,
        INACTIVITY_SETTING_KEYS.warningMessage,
        DEFAULT_INACTIVITY_WARNING_MESSAGE
      ),
      GetCompanySetting(
        companyId,
        INACTIVITY_SETTING_KEYS.warningMinutes,
        String(DEFAULT_INACTIVITY_WARNING_MINUTES)
      ),
      GetCompanySetting(
        companyId,
        INACTIVITY_SETTING_KEYS.closeMinutes,
        String(DEFAULT_INACTIVITY_CLOSE_MINUTES)
      )
    ]);

  return {
    enabled: enabled === "enabled",
    warningMessage:
      typeof warningMessage === "string" && warningMessage.trim()
        ? warningMessage
        : DEFAULT_INACTIVITY_WARNING_MESSAGE,
    warningMinutes: readMinutes(
      warningMinutes,
      DEFAULT_INACTIVITY_WARNING_MINUTES
    ),
    closeMinutes: readMinutes(closeMinutes, DEFAULT_INACTIVITY_CLOSE_MINUTES)
  };
};

/**
 * A stored config can still be broken (written before validation existed or
 * edited by hand in the database). The job refuses to act on it.
 */
export const isInactivityConfigUsable = (config: InactivityConfig): boolean =>
  config.enabled &&
  Number.isSafeInteger(config.warningMinutes) &&
  Number.isSafeInteger(config.closeMinutes) &&
  config.warningMinutes > 0 &&
  config.closeMinutes > config.warningMinutes &&
  config.closeMinutes <= MAX_INACTIVITY_MINUTES &&
  Boolean(config.warningMessage?.trim());

const strictPositiveInt = (value: unknown): number | null => {
  const text =
    typeof value === "number" ? String(value) : ((value as string) ?? "");
  if (typeof text !== "string" || !/^\d{1,6}$/.test(text.trim())) return null;
  const parsed = Number(text.trim());
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
};

/**
 * Validates the payload of PUT /ticket-inactivity/settings. Throws an
 * AppError with a translatable code; the frontend shows its own text.
 */
export const validateInactivityConfig = (
  payload: unknown
): InactivityConfig => {
  if (!payload || typeof payload !== "object") {
    throw new AppError("ERR_INACTIVITY_INVALID_CONFIG", 400);
  }
  const { enabled, warningMessage, warningMinutes, closeMinutes } =
    payload as Record<string, unknown>;

  if (typeof enabled !== "boolean") {
    throw new AppError("ERR_INACTIVITY_INVALID_CONFIG", 400);
  }

  if (
    typeof warningMessage !== "string" ||
    !warningMessage.trim() ||
    warningMessage.length > MAX_INACTIVITY_WARNING_MESSAGE_LENGTH
  ) {
    throw new AppError("ERR_INACTIVITY_INVALID_MESSAGE", 400);
  }

  const warning = strictPositiveInt(warningMinutes);
  const close = strictPositiveInt(closeMinutes);
  if (
    warning === null ||
    close === null ||
    warning > MAX_INACTIVITY_MINUTES ||
    close > MAX_INACTIVITY_MINUTES
  ) {
    throw new AppError("ERR_INACTIVITY_INVALID_MINUTES", 400);
  }

  if (close <= warning) {
    throw new AppError("ERR_INACTIVITY_CLOSE_BEFORE_WARNING", 400);
  }

  return {
    enabled,
    warningMessage: warningMessage.trim(),
    warningMinutes: warning,
    closeMinutes: close
  };
};

export interface InactivitySettingsView extends InactivityConfig {
  available: boolean;
  whatsappMode: "normal" | "meta";
  hasOfficialConnection: boolean;
}

export const ShowInactivitySettingsService = async (
  companyId: number
): Promise<InactivitySettingsView> => {
  const [available, config, company, officialConnections] = await Promise.all([
    isInactivityAutomationAvailable(companyId),
    GetInactivityConfig(companyId),
    Company.findByPk(companyId, { attributes: ["id", "whatsappMode"] }),
    Whatsapp.count({ where: { companyId, apiMode: "official" } })
  ]);

  return {
    ...config,
    available,
    whatsappMode: company?.whatsappMode === "meta" ? "meta" : "normal",
    hasOfficialConnection: officialConnections > 0
  };
};

export const UpdateInactivitySettingsService = async (
  companyId: number,
  payload: unknown
): Promise<InactivitySettingsView> => {
  if (!(await isInactivityAutomationAvailable(companyId))) {
    throw new AppError("ERR_INACTIVITY_NOT_AVAILABLE", 403);
  }

  const config = validateInactivityConfig(payload);

  await UpdateSettingService({
    companyId,
    key: INACTIVITY_SETTING_KEYS.warningMessage,
    value: config.warningMessage
  });
  await UpdateSettingService({
    companyId,
    key: INACTIVITY_SETTING_KEYS.warningMinutes,
    value: String(config.warningMinutes)
  });
  await UpdateSettingService({
    companyId,
    key: INACTIVITY_SETTING_KEYS.closeMinutes,
    value: String(config.closeMinutes)
  });
  // Written last so the job never sees "enabled" with half-saved values.
  await UpdateSettingService({
    companyId,
    key: INACTIVITY_SETTING_KEYS.enabled,
    value: config.enabled ? "enabled" : "disabled"
  });

  return ShowInactivitySettingsService(companyId);
};
