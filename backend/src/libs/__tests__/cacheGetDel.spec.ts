const getdel = jest.fn();
const evalMock = jest.fn();

jest.mock("ioredis", () =>
  jest.fn().mockImplementation(() => ({ getdel, eval: evalMock }))
);
jest.mock("../../config/redis", () => ({ REDIS_URI_CONNECTION: "redis://x" }));

import { getDel } from "../cache";

describe("cache.getDel", () => {
  beforeEach(() => jest.clearAllMocks());

  it("usa GETDEL quando disponivel", async () => {
    getdel.mockResolvedValue("valor");
    await expect(getDel("k")).resolves.toBe("valor");
    expect(getdel).toHaveBeenCalledWith("k");
    expect(evalMock).not.toHaveBeenCalled();
  });

  it("cai para script Lua GET+DEL quando GETDEL nao existe", async () => {
    getdel.mockRejectedValue(new Error("ERR unknown command 'getdel'"));
    evalMock.mockResolvedValue("valor");
    await expect(getDel("k")).resolves.toBe("valor");
    const [script, numKeys, key] = evalMock.mock.calls[0];
    expect(script).toBe(
      "local v = redis.call('GET', KEYS[1]); if v then redis.call('DEL', KEYS[1]) end; return v"
    );
    expect(numKeys).toBe(1);
    expect(key).toBe("k");
  });

  it("propaga outros erros do Redis", async () => {
    getdel.mockRejectedValue(new Error("connection lost"));
    await expect(getDel("k")).rejects.toThrow("connection lost");
    expect(evalMock).not.toHaveBeenCalled();
  });
});
