import ApiKey from "../../models/ApiKey";
import { logger } from "../../utils/logger";

const THROTTLE_MS = 60 * 1000;
const lastTouch = new Map<number, number>();

// Atualiza lastUsedAt sem bloquear nem derrubar a requisicao. No maximo uma
// escrita por minuto por chave.
export const touchLastUsed = (
  apiKeyId: number,
  now: number = Date.now()
): Promise<void> => {
  const previous = lastTouch.get(apiKeyId);
  if (previous && now - previous < THROTTLE_MS) return Promise.resolve();
  lastTouch.set(apiKeyId, now);
  try {
    return ApiKey.update(
      { lastUsedAt: new Date(now) },
      { where: { id: apiKeyId } }
    )
      .then(() => undefined)
      .catch(error => {
        logger.warn({ apiKeyId, err: error?.message }, "lastUsedAt failed");
      });
  } catch (error) {
    logger.warn({ apiKeyId, err: error?.message }, "lastUsedAt failed");
    return Promise.resolve();
  }
};

export const resetTouchThrottle = (): void => lastTouch.clear();

export default touchLastUsed;
