import { Op, WhereOptions, col } from "sequelize";
import { getWbot } from "../../libs/wbot";
import Company from "../../models/Company";
import Contact from "../../models/Contact";
import Message from "../../models/Message";
import Ticket from "../../models/Ticket";
import Whatsapp from "../../models/Whatsapp";
import { logger } from "../../utils/logger";
import SendWhatsAppMessage from "../WbotServices/SendWhatsAppMessage";
import GetTicketServiceWindowService from "./TicketServiceWindowService";
import {
  GetInactivityConfig,
  InactivityConfig,
  isInactivityConfigUsable
} from "./TicketInactivitySettingsService";
import {
  clearAutomaticOutbound,
  markAutomaticOutbound
} from "./TicketInactivityTracking";
import UpdateTicketService from "./UpdateTicketService";

// Anti-burst: at most this many warnings per company on each run of the job
// (once a minute). The rest wait for the next run while still in the window.
export const INACTIVITY_MAX_WARNINGS_PER_RUN = 20;

// Anti-burst for unofficial (Baileys) connections: at most this many warnings
// per connection on each run, so a single session never fires a burst of
// identical messages. Official connections only follow the per-company limit.
export const INACTIVITY_MAX_WARNINGS_PER_UNOFFICIAL_CONNECTION_PER_RUN = 5;

// Strict warning window: a ticket is only warned while its silence is at most
// this many minutes past the warning time. After an outage or a deploy, older
// silences are not warned all at once; they simply close at the close time.
export const INACTIVITY_WARNING_MAX_LATENESS_MINUTES = 5;

// Candidates read per company on each run, oldest silence first.
export const INACTIVITY_MAX_TICKETS_PER_RUN = 200;

const MINUTE_MS = 60 * 1000;

export type InactivityOutcome = "warned" | "closed" | "skipped";

export interface InactivityRunBudget {
  warningsLeft: number;
  // Warnings already sent on this run, per unofficial connection id.
  unofficialWarningsByConnection?: Map<number, number>;
}

const unofficialConnectionHasRoom = (
  budget: InactivityRunBudget,
  connection: Whatsapp
): boolean => {
  if (connection.apiMode === "official") return true;
  const sent = budget.unofficialWarningsByConnection?.get(connection.id) ?? 0;
  return sent < INACTIVITY_MAX_WARNINGS_PER_UNOFFICIAL_CONNECTION_PER_RUN;
};

const countUnofficialWarning = (
  budget: InactivityRunBudget,
  connection: Whatsapp
): void => {
  if (connection.apiMode === "official") return;
  if (!budget.unofficialWarningsByConnection) {
    budget.unofficialWarningsByConnection = new Map();
  }
  const sent = budget.unofficialWarningsByConnection.get(connection.id) ?? 0;
  budget.unofficialWarningsByConnection.set(connection.id, sent + 1);
};

export interface CompanyInactivityResult {
  companyId: number;
  warned: number;
  closed: number;
  skipped: number;
  failed: number;
}

const isGroupJid = (value?: string | null): boolean =>
  typeof value === "string" && value.includes("@g.us");

export const isPrivateChat = (ticket: Ticket): boolean =>
  !ticket.isGroup &&
  !!ticket.contact &&
  !ticket.contact.isGroup &&
  !isGroupJid(ticket.contact.number);

/**
 * A connection that is not connected cannot deliver the warning, and a silence
 * measured while it is down is not the customer's. Such tickets are left alone
 * until the connection is back.
 */
/**
 * Automation stays away from contacts with the bot disabled and from tickets
 * still being served by the chatbot: no warning and no automatic close.
 */
export const isAutomationAllowed = (ticket: Ticket): boolean =>
  !ticket.contact?.disableBot && !ticket.chatbot;

export const isConnectionReady = (connection?: Whatsapp | null): boolean => {
  if (!connection || connection.status !== "CONNECTED") return false;
  if (connection.apiMode === "official") return true;
  try {
    return !!getWbot(connection.id);
  } catch {
    return false;
  }
};

// Messages is the source of truth: the columns only pre-filter candidates.
const lastMessageIsFromMe = async (ticketId: number): Promise<boolean> => {
  const last = await Message.findOne({
    where: { ticketId, isDeleted: { [Op.not]: true } },
    attributes: ["id", "fromMe", "createdAt"],
    order: [["createdAt", "DESC"]]
  });
  return last?.fromMe === true;
};

export const processInactiveTicket = async (
  ticket: Ticket,
  config: InactivityConfig,
  budget: InactivityRunBudget,
  now: Date = new Date()
): Promise<InactivityOutcome> => {
  if (ticket.status !== "open" || !isPrivateChat(ticket)) return "skipped";
  if (!isAutomationAllowed(ticket)) return "skipped";
  if (!ticket.lastOutboundAt) return "skipped";

  const lastOutboundAt = new Date(ticket.lastOutboundAt);
  if (
    ticket.lastInboundAt &&
    new Date(ticket.lastInboundAt).getTime() >= lastOutboundAt.getTime()
  ) {
    return "skipped";
  }

  if (!isConnectionReady(ticket.whatsapp)) return "skipped";
  if (!(await lastMessageIsFromMe(ticket.id))) return "skipped";

  const silentMinutes = (now.getTime() - lastOutboundAt.getTime()) / MINUTE_MS;

  if (silentMinutes >= config.closeMinutes) {
    // justClose: no rating request and no completion message.
    await UpdateTicketService({
      ticketId: ticket.id,
      ticketData: { status: "closed", justClose: true },
      companyId: ticket.companyId
    });
    return "closed";
  }

  if (silentMinutes < config.warningMinutes) return "skipped";
  // One warning per silence cycle; only a real customer message resets it.
  if (ticket.inactivityWarningSentAt) return "skipped";
  if (
    silentMinutes >
    config.warningMinutes + INACTIVITY_WARNING_MAX_LATENESS_MINUTES
  ) {
    return "skipped";
  }
  if (budget.warningsLeft <= 0) return "skipped";
  if (!unofficialConnectionHasRoom(budget, ticket.whatsapp)) return "skipped";

  if (ticket.whatsapp.apiMode === "official") {
    // Outside the 24h window Meta rejects free text (131047): no warning, the
    // ticket still closes at the close time.
    const window = await GetTicketServiceWindowService(ticket);
    if (!window.open) return "skipped";
  }

  // Claims the cycle before sending, and only if nothing changed since the
  // ticket was read: at most one warning even with concurrent runs.
  const [claimed] = await Ticket.update(
    { inactivityWarningSentAt: now },
    {
      where: {
        id: ticket.id,
        status: "open",
        inactivityWarningSentAt: null,
        lastOutboundAt: ticket.lastOutboundAt,
        lastInboundAt: ticket.lastInboundAt ?? null
      },
      silent: true
    }
  );
  if (!claimed) return "skipped";

  budget.warningsLeft -= 1;
  countUnofficialWarning(budget, ticket.whatsapp);
  markAutomaticOutbound(ticket.id);
  try {
    await SendWhatsAppMessage({ body: config.warningMessage, ticket });
  } finally {
    clearAutomaticOutbound(ticket.id);
  }
  return "warned";
};

export const processCompanyInactivity = async (
  companyId: number,
  now: Date = new Date()
): Promise<CompanyInactivityResult> => {
  const result: CompanyInactivityResult = {
    companyId,
    warned: 0,
    closed: 0,
    skipped: 0,
    failed: 0
  };

  const config = await GetInactivityConfig(companyId);
  if (!isInactivityConfigUsable(config)) return result;

  const tickets = await Ticket.findAll({
    where: {
      companyId,
      status: "open",
      isGroup: false,
      lastOutboundAt: {
        [Op.lte]: new Date(now.getTime() - config.warningMinutes * MINUTE_MS)
      },
      [Op.or]: [
        { lastInboundAt: null },
        { lastInboundAt: { [Op.lt]: col("Ticket.lastOutboundAt") } }
      ]
    },
    include: [
      { model: Contact, as: "contact", required: true },
      { model: Whatsapp, as: "whatsapp", required: false }
    ],
    order: [["lastOutboundAt", "ASC"]],
    limit: INACTIVITY_MAX_TICKETS_PER_RUN
  });

  const budget: InactivityRunBudget = {
    warningsLeft: INACTIVITY_MAX_WARNINGS_PER_RUN,
    unofficialWarningsByConnection: new Map()
  };

  // eslint-disable-next-line no-restricted-syntax
  for (const ticket of tickets) {
    try {
      const outcome = await processInactiveTicket(ticket, config, budget, now);
      result[outcome] += 1;
    } catch (error) {
      result.failed += 1;
      logger.error(
        { companyId, ticketId: ticket.id, message: error?.message },
        "TicketInactivityService: ticket failed"
      );
    }
  }

  return result;
};

/**
 * Inactivity automation, run every minute: warns customers that went silent
 * after the last outbound message and closes the ticket when the silence
 * reaches the close time. Only companies whose flag was switched on by a
 * super admin and that enabled the automation in their settings take part.
 * Errors stay inside the company or ticket that caused them.
 */
const TicketInactivityService = async ({
  companyWhere = {},
  now = new Date()
}: {
  companyWhere?: WhereOptions;
  now?: Date;
} = {}): Promise<CompanyInactivityResult[]> => {
  const companies = await Company.findAll({
    where: { ...companyWhere, inactivityAutomationEnabled: true },
    attributes: ["id"]
  });

  const results: CompanyInactivityResult[] = [];
  // eslint-disable-next-line no-restricted-syntax
  for (const company of companies) {
    try {
      const result = await processCompanyInactivity(company.id, now);
      results.push(result);
      if (result.warned || result.closed || result.failed) {
        logger.info(result, "TicketInactivityService: company processed");
      }
    } catch (error) {
      logger.error(
        { companyId: company.id, message: error?.message },
        "TicketInactivityService: company failed"
      );
    }
  }
  return results;
};

export default TicketInactivityService;
