import React from "react";
import { act, render } from "@testing-library/react";
import useChatUnreads from "./useChatUnreads";
import { AuthContext } from "../context/Auth/AuthContext";
import { SocketContext } from "../context/Socket/SocketContext";
import api from "../services/api";

jest.mock("../services/api", () => ({ get: jest.fn() }));
jest.mock("../context/Auth/AuthContext", () => ({
  AuthContext: require("react").createContext({})
}));
jest.mock("../context/Socket/SocketContext", () => ({
  SocketContext: require("react").createContext({})
}));

let total;
let handlers;
const Probe = () => {
  total = useChatUnreads();
  return null;
};
const chat = (id, unreads) => ({
  id,
  users: [
    { userId: 1, unreads },
    { userId: 2, unreads: 9 }
  ]
});

const setup = async () => {
  // eslint-disable-next-line testing-library/no-unnecessary-act
  await act(async () =>
    render(
      <AuthContext.Provider value={{ user: { id: 1, companyId: 3 } }}>
        <SocketContext.Provider
          value={{
            GetSocket: () => ({
              on: (event, callback) => {
                handlers[event] = callback;
              },
              disconnect: jest.fn()
            })
          }}
        >
          <Probe />
        </SocketContext.Provider>
      </AuthContext.Provider>
    )
  );
};

beforeEach(() => {
  handlers = {};
  api.get.mockReset();
});

test("sums the logged user's unreads across every page of chats", async () => {
  api.get.mockImplementation((_url, { params }) =>
    Promise.resolve({
      data:
        params.pageNumber === 1
          ? { records: [chat(1, 2), chat(2, 0)], hasMore: true }
          : { records: [chat(3, 4)], hasMore: false }
    })
  );
  await setup();
  expect(total).toBe(6);
});

test("follows socket updates and deletions", async () => {
  api.get.mockResolvedValue({
    data: { records: [chat(1, 2)], hasMore: false }
  });
  await setup();
  // eslint-disable-next-line testing-library/no-unnecessary-act
  await act(async () =>
    handlers["company-3-chat"]({ action: "new-message", chat: chat(1, 3) })
  );
  expect(total).toBe(3);
  // eslint-disable-next-line testing-library/no-unnecessary-act
  await act(async () =>
    handlers["company-3-chat-user-1"]({ action: "create", record: chat(5, 1) })
  );
  expect(total).toBe(4);
  // eslint-disable-next-line testing-library/no-unnecessary-act
  await act(async () =>
    handlers["company-3-chat"]({ action: "delete", id: 1 })
  );
  expect(total).toBe(1);
});
