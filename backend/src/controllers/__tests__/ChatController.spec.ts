import { Request, Response } from "express";
import { promises as fs } from "fs";
import os from "os";
import path from "path";
import { UniqueConstraintError } from "sequelize";
import sequelize from "../../database";
import { getIO } from "../../libs/socket";
import Chat from "../../models/Chat";
import ChatUser from "../../models/ChatUser";
import User from "../../models/User";
import CreateMessageService from "../../services/ChatService/CreateMessageService";
import DeleteService from "../../services/ChatService/DeleteService";
import ShowFromUuidService from "../../services/ChatService/ShowFromUuidService";
import FindOrCreateDirectChatService from "../../services/ChatService/FindOrCreateDirectChatService";
import {
  checkAsRead,
  direct,
  messages,
  remove,
  saveMessage,
  store,
  update
} from "../ChatController";

jest.mock("../../libs/socket", () => ({ getIO: jest.fn() }));
jest.mock("../../database", () => ({
  __esModule: true,
  default: { transaction: jest.fn() }
}));
jest.mock("../../services/ChatService/CreateMessageService");
jest.mock("../../services/ChatService/DeleteService");
jest.mock("../../services/ChatService/ShowFromUuidService");

const createMessage = CreateMessageService as jest.MockedFunction<
  typeof CreateMessageService
>;
const deleteChat = DeleteService as jest.MockedFunction<typeof DeleteService>;
const showFromUuid = ShowFromUuidService as jest.MockedFunction<
  typeof ShowFromUuidService
>;
const mockedGetIO = getIO as jest.MockedFunction<typeof getIO>;

const COMPANY_A = 1;
const COMPANY_B = 2;

let io: { to: jest.Mock; emit: jest.Mock; emitted: jest.Mock };

const request = ({
  userId = 10,
  companyId = COMPANY_A,
  profile = "user",
  params = {},
  body = {},
  files
}: {
  userId?: number;
  companyId?: number;
  profile?: string;
  params?: Record<string, string>;
  body?: Record<string, unknown>;
  files?: unknown;
}) =>
  ({
    user: { id: String(userId), companyId, profile, isSuper: false },
    params,
    body,
    query: {},
    files
  }) as unknown as Request;

const response = () => {
  const res = {} as Response;
  res.status = jest.fn(() => res);
  res.json = jest.fn(() => res);
  return res;
};

const chatRecord = (data: Partial<Chat>) => data as Chat;

const members = (...ids: number[]) =>
  ids.map(userId => ({ userId }) as ChatUser);

const expectOnlyScopedEmits = () => {
  expect(io.emit).not.toHaveBeenCalled();
  io.to.mock.calls.forEach(([rooms]) => {
    const list = Array.isArray(rooms) ? rooms : [rooms];
    list.forEach(room => expect(room).toMatch(/^user-\d+$/));
  });
};

beforeEach(() => {
  jest.restoreAllMocks();
  jest.clearAllMocks();
  const emitted = jest.fn();
  io = {
    emitted,
    emit: jest.fn(),
    to: jest.fn(() => ({ emit: emitted }))
  };
  mockedGetIO.mockReturnValue(io as never);
});

describe("DELETE /chats/:id", () => {
  it("returns 404 for a chat from another company", async () => {
    jest
      .spyOn(Chat, "findByPk")
      .mockResolvedValue(
        chatRecord({ id: 5, companyId: COMPANY_B, ownerId: 10 })
      );

    await expect(
      remove(request({ params: { id: "5" }, profile: "admin" }), response())
    ).rejects.toMatchObject({ statusCode: 404, message: "ERR_NO_CHAT_FOUND" });
    expect(deleteChat).not.toHaveBeenCalled();
    expect(io.to).not.toHaveBeenCalled();
  });

  it("returns 404 when the chat does not exist", async () => {
    jest.spyOn(Chat, "findByPk").mockResolvedValue(null);

    await expect(
      remove(request({ params: { id: "999" } }), response())
    ).rejects.toMatchObject({ statusCode: 404 });
    expect(deleteChat).not.toHaveBeenCalled();
  });

  it("returns 403 for a member who is neither owner nor admin", async () => {
    jest
      .spyOn(Chat, "findByPk")
      .mockResolvedValue(
        chatRecord({ id: 5, companyId: COMPANY_A, ownerId: 99 })
      );

    await expect(
      remove(request({ params: { id: "5" }, userId: 10 }), response())
    ).rejects.toMatchObject({ statusCode: 403, message: "ERR_FORBIDDEN" });
    expect(deleteChat).not.toHaveBeenCalled();
  });

  it("lets the owner delete and notifies only the members", async () => {
    jest
      .spyOn(Chat, "findByPk")
      .mockResolvedValue(
        chatRecord({ id: 5, companyId: COMPANY_A, ownerId: 10 })
      );
    jest.spyOn(ChatUser, "findAll").mockResolvedValue(members(10, 11));
    const res = response();

    await remove(request({ params: { id: "5" } }), res);

    expect(deleteChat).toHaveBeenCalledWith("5");
    expect(res.status).toHaveBeenCalledWith(200);
    expect(io.to).toHaveBeenCalledWith(["user-10", "user-11"]);
    expect(io.emitted).toHaveBeenCalledWith(`company-${COMPANY_A}-chat`, {
      action: "delete",
      id: 5
    });
    expectOnlyScopedEmits();
  });

  it("lets a company admin delete a chat of the same company", async () => {
    jest
      .spyOn(Chat, "findByPk")
      .mockResolvedValue(
        chatRecord({ id: 5, companyId: COMPANY_A, ownerId: 99 })
      );
    jest.spyOn(ChatUser, "findAll").mockResolvedValue(members(99));
    const res = response();

    await remove(request({ params: { id: "5" }, profile: "admin" }), res);

    expect(deleteChat).toHaveBeenCalledWith("5");
    expect(res.status).toHaveBeenCalledWith(200);
  });
});

describe("POST /chats/:id/messages", () => {
  it("returns 404 for a chat from another company", async () => {
    jest
      .spyOn(Chat, "findByPk")
      .mockResolvedValue(chatRecord({ id: 7, companyId: COMPANY_B }));

    await expect(
      saveMessage(
        request({ params: { id: "7" }, body: { message: "oi" } }),
        response()
      )
    ).rejects.toMatchObject({ statusCode: 404 });
    expect(createMessage).not.toHaveBeenCalled();
    expect(io.to).not.toHaveBeenCalled();
  });

  it("returns 403 for a non member and discards uploaded files", async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "chat-upload-"));
    const filePath = path.join(dir, "upload.png");
    await fs.writeFile(filePath, "x");
    jest
      .spyOn(Chat, "findByPk")
      .mockResolvedValue(chatRecord({ id: 7, companyId: COMPANY_A }));
    jest.spyOn(ChatUser, "count").mockResolvedValue(0);

    await expect(
      saveMessage(
        request({
          params: { id: "7" },
          body: { message: "oi" },
          files: [
            {
              path: filePath,
              filename: "upload.png",
              originalname: "upload.png",
              mimetype: "image/png"
            }
          ]
        }),
        response()
      )
    ).rejects.toMatchObject({ statusCode: 403 });

    await expect(fs.access(filePath)).rejects.toBeTruthy();
    expect(createMessage).not.toHaveBeenCalled();
    await fs.rm(dir, { recursive: true, force: true });
  });

  it("stores the message of a member and emits only to member rooms", async () => {
    const chat = chatRecord({
      id: 7,
      companyId: COMPANY_A,
      users: members(10, 11)
    });
    jest
      .spyOn(Chat, "findByPk")
      .mockResolvedValueOnce(chatRecord({ id: 7, companyId: COMPANY_A }))
      .mockResolvedValueOnce(chat);
    jest.spyOn(ChatUser, "count").mockResolvedValue(1);
    const message = { id: 40, chatId: 7, senderId: 10 };
    createMessage.mockResolvedValue(message as never);
    const res = response();

    await saveMessage(
      request({ params: { id: "7" }, body: { message: "oi" } }),
      res
    );

    expect(createMessage).toHaveBeenCalledWith({
      chatId: 7,
      senderId: 10,
      message: "oi"
    });
    expect(res.json).toHaveBeenCalledWith(message);
    expect(io.to).toHaveBeenCalledWith(["user-10", "user-11"]);
    expect(io.emitted).toHaveBeenCalledWith(
      `company-${COMPANY_A}-chat-7`,
      expect.objectContaining({ action: "new-message" })
    );
    expect(io.emitted).toHaveBeenCalledWith(
      `company-${COMPANY_A}-chat`,
      expect.objectContaining({ action: "new-message" })
    );
    expectOnlyScopedEmits();
  });
});

describe("other chat routes", () => {
  it("rejects listing messages of a chat from another company", async () => {
    jest
      .spyOn(Chat, "findByPk")
      .mockResolvedValue(chatRecord({ id: 7, companyId: COMPANY_B }));

    await expect(
      messages(request({ params: { id: "7" } }), response())
    ).rejects.toMatchObject({ statusCode: 404 });
  });

  it("rejects listing messages for a non member", async () => {
    jest
      .spyOn(Chat, "findByPk")
      .mockResolvedValue(chatRecord({ id: 7, companyId: COMPANY_A }));
    jest.spyOn(ChatUser, "count").mockResolvedValue(0);

    await expect(
      messages(request({ params: { id: "7" } }), response())
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  it("marks as read only the authenticated user's membership", async () => {
    jest
      .spyOn(Chat, "findByPk")
      .mockResolvedValueOnce(chatRecord({ id: 7, companyId: COMPANY_A }))
      .mockResolvedValueOnce(
        chatRecord({ id: 7, companyId: COMPANY_A, users: members(10, 11) })
      );
    const membership = { update: jest.fn() };
    const findOne = jest
      .spyOn(ChatUser, "findOne")
      .mockResolvedValue(membership as never);

    await checkAsRead(
      request({ params: { id: "7" }, body: { userId: 11 } }),
      response()
    );

    expect(findOne).toHaveBeenCalledWith({ where: { chatId: 7, userId: 10 } });
    expect(membership.update).toHaveBeenCalledWith({ unreads: 0 });
    expectOnlyScopedEmits();
  });

  it("rejects update by a member who is not owner nor admin", async () => {
    jest
      .spyOn(Chat, "findByPk")
      .mockResolvedValue(
        chatRecord({ id: 7, companyId: COMPANY_A, ownerId: 99 })
      );

    await expect(
      update(request({ params: { id: "7" }, body: { title: "x" } }), response())
    ).rejects.toMatchObject({ statusCode: 403 });
  });

  it("rejects creating a chat with users from another company", async () => {
    jest.spyOn(User, "count").mockResolvedValue(1);

    await expect(
      store(
        request({ body: { title: "x", users: [{ id: 11 }, { id: 500 }] } }),
        response()
      )
    ).rejects.toMatchObject({ statusCode: 400 });
  });
});

describe("POST /chats/direct", () => {
  const sameCompanyUsers = () =>
    jest
      .spyOn(User, "findOne")
      .mockImplementation(
        async (options: { where: { id: number; companyId: number } }) =>
          options.where.companyId === COMPANY_A &&
          [10, 11].includes(options.where.id)
            ? ({ id: options.where.id, name: `U${options.where.id}` } as User)
            : null
      );

  it("returns the existing conversation without creating another", async () => {
    sameCompanyUsers();
    jest
      .spyOn(Chat, "findOne")
      .mockResolvedValue(chatRecord({ id: 3, uuid: "existing" }));
    const create = jest.spyOn(Chat, "create");
    const full = chatRecord({
      id: 3,
      uuid: "existing",
      users: members(10, 11)
    });
    showFromUuid.mockResolvedValue(full);
    const res = response();

    await direct(request({ body: { userId: 11 } }), res);

    expect(Chat.findOne).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { companyId: COMPANY_A, directKey: "10-11" }
      })
    );
    expect(create).not.toHaveBeenCalled();
    expect(sequelize.transaction).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(full);
    expect(io.to).not.toHaveBeenCalled();
  });

  it("creates the conversation when none exists and notifies both users", async () => {
    sameCompanyUsers();
    jest.spyOn(Chat, "findOne").mockResolvedValue(null);
    (sequelize.transaction as jest.Mock).mockImplementation(fn => fn({}));
    const create = jest
      .spyOn(Chat, "create")
      .mockResolvedValue(chatRecord({ id: 4, uuid: "new-uuid" }));
    const bulk = jest.spyOn(ChatUser, "bulkCreate").mockResolvedValue([]);
    const full = chatRecord({
      id: 4,
      uuid: "new-uuid",
      users: members(10, 11)
    });
    showFromUuid.mockResolvedValue(full);
    const res = response();

    await direct(request({ userId: 11, body: { userId: 10 } }), res);

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        companyId: COMPANY_A,
        ownerId: 11,
        directKey: "10-11"
      }),
      expect.anything()
    );
    expect(bulk).toHaveBeenCalledWith(
      [
        { chatId: 4, userId: 11, unreads: 0 },
        { chatId: 4, userId: 10, unreads: 0 }
      ],
      expect.anything()
    );
    expect(showFromUuid).toHaveBeenCalledWith("new-uuid");
    expect(res.status).toHaveBeenCalledWith(201);
    expect(io.to).toHaveBeenCalledWith("user-10");
    expect(io.to).toHaveBeenCalledWith("user-11");
    expect(io.emitted).toHaveBeenCalledWith(
      `company-${COMPANY_A}-chat-user-10`,
      { action: "create", record: full }
    );
    expectOnlyScopedEmits();
  });

  it("reuses the conversation created by a concurrent request", async () => {
    sameCompanyUsers();
    jest
      .spyOn(Chat, "findOne")
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(chatRecord({ id: 9, uuid: "winner" }));
    (sequelize.transaction as jest.Mock).mockRejectedValue(
      new UniqueConstraintError({})
    );
    showFromUuid.mockResolvedValue(chatRecord({ id: 9, uuid: "winner" }));

    const result = await FindOrCreateDirectChatService({
      companyId: COMPANY_A,
      userId: 10,
      targetUserId: 11
    });

    expect(result.created).toBe(false);
    expect(showFromUuid).toHaveBeenCalledWith("winner");
  });

  it("rejects a user from another company", async () => {
    sameCompanyUsers();
    const findChat = jest.spyOn(Chat, "findOne");

    await expect(
      direct(request({ body: { userId: 500 } }), response())
    ).rejects.toMatchObject({ statusCode: 404, message: "ERR_NO_USER_FOUND" });
    expect(User.findOne).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 500, companyId: COMPANY_A }
      })
    );
    expect(findChat).not.toHaveBeenCalled();
  });

  it("rejects a conversation with oneself", async () => {
    const findUser = jest.spyOn(User, "findOne");

    await expect(
      direct(request({ body: { userId: 10 } }), response())
    ).rejects.toMatchObject({ statusCode: 400 });
    expect(findUser).not.toHaveBeenCalled();
  });

  it("rejects an invalid user id", async () => {
    await expect(
      direct(request({ body: { userId: "abc" } }), response())
    ).rejects.toMatchObject({ statusCode: 400 });
  });
});
