import { mensagemPedidoAtendimento, outroAtendente } from "./pedidoAtendimento";
import { i18n } from "../translate/i18n";

jest.mock("../translate/i18n", () => ({ i18n: { t: jest.fn() } }));

test("references the ticket only by #id", () => {
  i18n.t.mockImplementation(
    (_key, { id }) => `Olá, eu tô vendo o atendimento #${id}, posso puxar?`
  );
  expect(mensagemPedidoAtendimento({ id: 42, uuid: "abc" })).toBe(
    "Olá, eu tô vendo o atendimento #42, posso puxar?"
  );
});

test("never includes a URL even if a translation contains one", () => {
  i18n.t.mockImplementation(
    (_key, { id }) => `Veja #${id} https://app.example/tickets/abc www.x.y`
  );
  const mensagem = mensagemPedidoAtendimento({ id: 7 });
  expect(mensagem).toBe("Veja #7");
  expect(mensagem).not.toMatch(/https?:|www\./);
});

test("detects a ticket owned by another agent", () => {
  expect(outroAtendente({ user: { id: 5, name: "Ana" } }, { id: 1 })).toEqual({
    id: 5,
    name: "Ana"
  });
  expect(outroAtendente({ userId: 1 }, { id: 1 })).toBeNull();
  expect(outroAtendente({ userId: null }, { id: 1 })).toBeNull();
});
