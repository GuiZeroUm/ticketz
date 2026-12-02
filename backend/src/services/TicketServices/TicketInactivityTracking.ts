import Ticket from "../../models/Ticket";
import { logger } from "../../utils/logger";

// How long a pending automatic send may stay marked. The send itself persists
// the message before returning, so this only bounds a leak if something goes
// wrong between marking and clearing.
const AUTOMATIC_OUTBOUND_TTL_MS = 2 * 60 * 1000;

const automaticOutbound = new Map<number, number>();

/**
 * Flags the next outbound message persisted for this ticket as automatic, so
 * it does not count as agent activity. The inactivity warning uses it: the
 * warning must never restart the silence cycle it belongs to.
 */
export const markAutomaticOutbound = (ticketId: number): void => {
  automaticOutbound.set(ticketId, Date.now() + AUTOMATIC_OUTBOUND_TTL_MS);
};

export const clearAutomaticOutbound = (ticketId: number): void => {
  automaticOutbound.delete(ticketId);
};

const consumeAutomaticOutbound = (ticketId: number): boolean => {
  const expiresAt = automaticOutbound.get(ticketId);
  if (expiresAt === undefined) return false;
  automaticOutbound.delete(ticketId);
  return expiresAt > Date.now();
};

type TrackedTicket = Pick<Ticket, "id" | "isGroup">;

/**
 * Updates the inactivity columns of a ticket for a message persisted for the
 * first time. A real customer message starts a new cycle (clears the warning);
 * a real outbound message moves the reference the silence is measured from.
 * Never throws: message persistence must not fail because of this.
 */
export const recordTicketMessageActivity = async (
  ticket: TrackedTicket,
  fromMe: boolean,
  at: Date = new Date()
): Promise<void> => {
  if (!ticket?.id || ticket.isGroup) return;

  try {
    if (fromMe) {
      if (consumeAutomaticOutbound(ticket.id)) return;
      await Ticket.update(
        { lastOutboundAt: at },
        { where: { id: ticket.id }, silent: true }
      );
      return;
    }

    await Ticket.update(
      { lastInboundAt: at, inactivityWarningSentAt: null },
      { where: { id: ticket.id }, silent: true }
    );
  } catch (error) {
    logger.warn(
      { ticketId: ticket.id, message: error?.message },
      "recordTicketMessageActivity: could not update inactivity columns"
    );
  }
};
