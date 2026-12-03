import {
  canAccessScreen,
  defaultUserScreens,
  screenIds,
  validateVisibleScreens
} from "../../helpers/screenAccess";
import AppError from "../../errors/AppError";

describe("screenAccess api-keys", () => {
  it("inclui api-keys como tela valida, fora do padrao de usuarios comuns", () => {
    expect(screenIds).toContain("api-keys");
    expect(defaultUserScreens).not.toContain("api-keys");
  });

  it("aceita api-keys em visibleScreens", () => {
    expect(
      validateVisibleScreens(["settings", "api-keys", "api-keys"])
    ).toEqual(["settings", "api-keys"]);
  });

  it("continua rejeitando telas desconhecidas com ERR_INVALID_VISIBLE_SCREENS", () => {
    expect.assertions(2);
    try {
      validateVisibleScreens(["api-keys", "inexistente"]);
    } catch (err) {
      expect(err).toBeInstanceOf(AppError);
      expect((err as AppError).message).toBe("ERR_INVALID_VISIBLE_SCREENS");
    }
  });

  it("canAccessScreen respeita visibleScreens e o padrao do admin", () => {
    expect(
      canAccessScreen(
        { profile: "user", visibleScreens: ["api-keys"] },
        "api-keys"
      )
    ).toBe(true);
    expect(
      canAccessScreen(
        { profile: "admin", visibleScreens: ["settings"] },
        "api-keys"
      )
    ).toBe(false);
    expect(
      canAccessScreen({ profile: "admin", visibleScreens: null }, "api-keys")
    ).toBe(true);
    expect(
      canAccessScreen({ profile: "user", visibleScreens: null }, "api-keys")
    ).toBe(false);
  });
});
