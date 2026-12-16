import axios from "axios";
import Whatsapp from "../../../models/Whatsapp";
import Message from "../../../models/Message";
import { getIO } from "../../../libs/socket";
import { logger } from "../../../utils/logger";
import HandleMetaInboundMessageService from "../HandleMetaInboundMessageService";
import ProcessMetaWebhookEventService from "../ProcessMetaWebhookEventService";
import { getMetaGraphApiClient } from "../MetaGraphApiClient";
import { sanitizePath } from "../metaLatency";

jest.mock("../../CampaignService/ApplyMetaShippingStatus", () => ({
  __esModule: true,
  default: jest.fn().mockResolvedValue(false)
}));

jest.mock("axios", () => ({ create: jest.fn() }));
jest.mock("../../../utils/logger", () => ({
  logger: {
    trace: jest.fn(),
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn()
  }
}));
jest.mock("../../../models/Whatsapp");
jest.mock("../../../models/Message");
jest.mock("../../../libs/socket");
jest.mock("../HandleMetaInboundMessageService", () => jest.fn());

const TOKEN = "EAAGsecretAccessToken123";
const PHONE = "5568999990000";
const PHONE_NUMBER_ID = "109876543210987";
const BODY = "meu cpf e 123.456.789-00";

const info = logger.info as jest.Mock;
const warn = logger.warn as jest.Mock;
const serializedLogs = () =>
  JSON.stringify([...info.mock.calls, ...warn.mock.calls]);

const expectNoSensitiveData = () => {
  const logs = serializedLogs();
  [TOKEN, PHONE, PHONE_NUMBER_ID, BODY, "wamid.", "Bearer"].forEach(value =>
    expect(logs).not.toContain(value)
  );
};

describe("sanitizePath", () => {
  it.each([
    [`/${PHONE_NUMBER_ID}/messages`, "/{phone_number_id}/messages"],
    [`/${PHONE_NUMBER_ID}/register`, "/{phone_number_id}/register"],
    ["/2233445566/message_templates", "/{waba_id}/message_templates"],
    ["/2233445566/subscribed_apps", "/{waba_id}/subscribed_apps"],
    ["/998877665544", "/{id}"],
    [
      `/oauth/access_token?code=${TOKEN}&client_secret=x`,
      "/oauth/access_token"
    ],
    [`/debug_token?input_token=${TOKEN}`, "/debug_token"],
    [
      `https://graph.facebook.com/v21.0/${PHONE_NUMBER_ID}/messages?access_token=${TOKEN}`,
      "/{phone_number_id}/messages"
    ],
    ["/wamid.HBgMNTU2ODk5OTk5", "/{id}"],
    ["", "/"],
    [undefined, "/"]
  ])("sanitizes %s", (input, expected) => {
    expect(sanitizePath(input)).toBe(expected);
  });
});

describe("meta_graph_call", () => {
  let onRequest: (config: object) => object;
  let onFulfilled: (response: object) => object;
  let onRejected: (error: object) => Promise<never>;

  beforeAll(() => {
    (axios.create as jest.Mock).mockReturnValue({
      interceptors: {
        request: {
          use: (fn: typeof onRequest) => {
            onRequest = fn;
          }
        },
        response: {
          use: (ok: typeof onFulfilled, ko: typeof onRejected) => {
            onFulfilled = ok;
            onRejected = ko;
          }
        }
      }
    });
    getMetaGraphApiClient();
  });

  beforeEach(() => jest.clearAllMocks());

  const sendConfig = () =>
    onRequest({
      method: "post",
      url: `/${PHONE_NUMBER_ID}/messages`,
      headers: { Authorization: `Bearer ${TOKEN}` },
      data: JSON.stringify({ to: PHONE, text: { body: BODY } })
    });

  it("logs operation, path template, status and duration on success", async () => {
    const config = sendConfig();
    onFulfilled({
      status: 200,
      config,
      data: { contacts: [{ wa_id: PHONE }], messages: [{ id: "wamid.X" }] }
    });

    expect(info).toHaveBeenCalledTimes(1);
    const [entry, msg] = info.mock.calls[0];
    expect(msg).toBe("meta_graph_call");
    expect(entry).toEqual({
      event: "meta_graph_call",
      method: "POST",
      pathTemplate: "/{phone_number_id}/messages",
      status: 200,
      durationMs: expect.any(Number),
      ok: true
    });
    expect(entry.durationMs).toBeGreaterThanOrEqual(0);
    expectNoSensitiveData();

    console.log(JSON.stringify(entry));
  });

  it("logs failures with HTTP status and without bodies or tokens", async () => {
    const config = sendConfig();
    await expect(
      onRejected({
        code: "ERR_BAD_REQUEST",
        message: `Request failed for ${PHONE}`,
        config,
        response: {
          status: 400,
          data: { error: { code: 131047, message: `${BODY} ${TOKEN}` } }
        }
      })
    ).rejects.toThrow("Meta Graph API request failed");

    const entry = warn.mock.calls.find(
      ([, msg]) => msg === "meta_graph_call"
    )?.[0];
    expect(entry).toEqual({
      event: "meta_graph_call",
      method: "POST",
      pathTemplate: "/{phone_number_id}/messages",
      status: 400,
      durationMs: expect.any(Number),
      ok: false,
      errorCode: "ERR_BAD_REQUEST"
    });
    expectNoSensitiveData();
  });

  it("logs network timeouts without a status", async () => {
    const config = onRequest({ method: "get", url: `/${PHONE_NUMBER_ID}` });
    await expect(
      onRejected({ code: "ECONNABORTED", config })
    ).rejects.toThrow();

    expect(warn.mock.calls[0][0]).toMatchObject({
      method: "GET",
      pathTemplate: "/{id}",
      status: null,
      ok: false,
      errorCode: "ECONNABORTED"
    });
  });
});

describe("meta_webhook_processed", () => {
  const handle = HandleMetaInboundMessageService as jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
    (Whatsapp.findOne as jest.Mock).mockResolvedValue({
      id: 1,
      companyId: 9,
      status: "CONNECTED",
      metaPhoneNumberId: PHONE_NUMBER_ID
    });
    (Message.findOne as jest.Mock).mockResolvedValue(null);
    (getIO as jest.Mock).mockReturnValue({
      to: jest.fn(() => ({ emit: jest.fn() }))
    });
  });

  const payload = () => ({
    entry: [
      {
        changes: [
          {
            field: "messages",
            value: {
              metadata: { phone_number_id: PHONE_NUMBER_ID },
              contacts: [{ wa_id: PHONE, profile: { name: "Fulano" } }],
              messages: [
                {
                  id: "wamid.A",
                  from: PHONE,
                  type: "text",
                  text: { body: BODY }
                },
                {
                  id: "wamid.B",
                  from: PHONE,
                  type: "text",
                  text: { body: BODY }
                }
              ],
              statuses: [
                { id: "wamid.C", status: "delivered", recipient_id: PHONE }
              ]
            }
          }
        ]
      }
    ]
  });

  it("logs kind, item count and duration per batch without PII", async () => {
    handle
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error("x"));

    await ProcessMetaWebhookEventService(payload());

    const entries = [...info.mock.calls, ...warn.mock.calls]
      .filter(([, msg]) => msg === "meta_webhook_processed")
      .map(([entry]) => entry);

    expect(entries).toEqual(
      expect.arrayContaining([
        {
          event: "meta_webhook_processed",
          field: "messages",
          kind: "messages",
          itemCount: 2,
          durationMs: expect.any(Number),
          ok: false
        },
        {
          event: "meta_webhook_processed",
          field: "messages",
          kind: "statuses",
          itemCount: 1,
          durationMs: expect.any(Number),
          ok: true
        }
      ])
    );
    expectNoSensitiveData();

    entries.forEach(entry => console.log(JSON.stringify(entry)));
  });
});
