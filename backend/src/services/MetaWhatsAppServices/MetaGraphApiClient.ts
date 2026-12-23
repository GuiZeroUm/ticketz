import axios, { AxiosInstance } from "axios";
import { logger } from "../../utils/logger";
import { logMetaGraphCall } from "./metaLatency";

let client: AxiosInstance | null = null;

// Request start times, keyed by the axios config object that travels from the
// request interceptor to the response/error interceptor.
const startedAtByConfig = new WeakMap<object, number>();

const startedAtOf = (config: unknown): number | undefined =>
  config && typeof config === "object"
    ? startedAtByConfig.get(config)
    : undefined;

export class MetaGraphApiError extends Error {
  public readonly graphCode?: number;

  public readonly graphSubcode?: number;

  // Explicacao da Meta feita para o usuario final (ex.: por que um template
  // foi recusado). Nunca contem token nem corpo da requisicao.
  public readonly userMessage?: string;

  constructor(
    message: string,
    graphCode?: number,
    graphSubcode?: number,
    userMessage?: string
  ) {
    super(message);
    this.graphCode = graphCode;
    this.graphSubcode = graphSubcode;
    this.userMessage = userMessage;
  }
}

// Cliente axios unico pra Graph API, versao fixada explicitamente (nunca
// "latest" implicito - a Meta depreca versoes e muda formatos de payload).
export const getMetaGraphApiClient = (): AxiosInstance => {
  if (client) return client;

  const version = process.env.META_GRAPH_API_VERSION?.trim() || "v21.0";

  client = axios.create({
    baseURL: `https://graph.facebook.com/${version}`,
    timeout: 20000
  });

  client.interceptors.request.use(config => {
    startedAtByConfig.set(config, Date.now());
    return config;
  });

  client.interceptors.response.use(
    response => {
      logMetaGraphCall({
        method: response.config?.method,
        url: response.config?.url,
        status: response.status,
        startedAt: startedAtOf(response.config),
        ok: true
      });
      return response;
    },
    error => {
      // Only method, id-free path template, status and duration: never the
      // URL, query string, headers (token) or bodies.
      logMetaGraphCall({
        method: error?.config?.method,
        url: error?.config?.url,
        status: error?.response?.status,
        startedAt: startedAtOf(error?.config),
        ok: false,
        errorCode: typeof error?.code === "string" ? error.code : undefined
      });
      const graphError = error?.response?.data?.error;
      if (graphError) {
        const graphCode =
          typeof graphError.code === "number" &&
          Number.isFinite(graphError.code)
            ? graphError.code
            : undefined;
        const graphSubcode =
          typeof graphError.error_subcode === "number" &&
          Number.isFinite(graphError.error_subcode)
            ? graphError.error_subcode
            : undefined;
        const userMessage =
          [graphError.error_user_title, graphError.error_user_msg]
            .filter(text => typeof text === "string" && text.trim())
            .join(": ")
            .slice(0, 500) || undefined;
        logger.error({ graphCode, graphSubcode }, "Meta Graph API error");
        return Promise.reject(
          new MetaGraphApiError(
            "Meta Graph API request failed",
            graphCode,
            graphSubcode,
            userMessage
          )
        );
      }
      return Promise.reject(
        new MetaGraphApiError("Meta Graph API request failed")
      );
    }
  );

  return client;
};

export const withAuth = (accessToken: string) => ({
  headers: { Authorization: `Bearer ${accessToken}` }
});
