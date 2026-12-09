import React from "react";
import { MemoryRouter } from "react-router-dom";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

import api from "../../services/api";
import TransferTicketModalCustom from "./index";
import ReDialog from "./ReDialog";

jest.mock("../../translate/i18n", () => ({
  i18n: {
    t: (key, opts) =>
      opts && Object.keys(opts).length
        ? `${key}:${Object.values(opts).join("|")}`
        : key
  }
}));
jest.mock("../../services/api", () => ({
  get: jest.fn(),
  put: jest.fn(),
  post: jest.fn()
}));
jest.mock("../../errors/toastError", () => jest.fn());
jest.mock("react-toastify", () => ({
  toast: { warn: jest.fn(), error: jest.fn() }
}));

const transferOptions = {
  currentWhatsappId: 1,
  isGroup: false,
  connections: [
    {
      id: 1,
      name: "Principal",
      status: "CONNECTED",
      queues: [
        { id: 10, name: "Comercial", color: "#123456" },
        { id: 11, name: "Suporte", color: "#654321" }
      ]
    }
  ]
};

beforeEach(() => {
  api.get.mockImplementation(url => {
    if (url.endsWith("/transfer-options"))
      return Promise.resolve({ data: transferOptions });
    if (url === "/users/")
      return Promise.resolve({
        data: {
          users: [{ id: 7, name: "Ana Ribeiro", queues: [{ id: 10 }] }]
        }
      });
    return Promise.resolve({
      data: { queueId: 10, contact: { name: "Mariana Lopes" } }
    });
  });
  api.put.mockResolvedValue({ data: {} });
  api.post.mockResolvedValue({ data: {} });
});

afterEach(() => jest.clearAllMocks());

test("ReDialog mostra titulo, lead e fecha pelo X", () => {
  const onClose = jest.fn();
  render(
    <ReDialog open onClose={onClose} title="Titulo" lead="Lead">
      corpo
    </ReDialog>
  );
  expect(screen.getByRole("dialog", { name: "Titulo" })).toBeTruthy();
  expect(screen.getByText("Lead")).toBeTruthy();
  fireEvent.click(screen.getByLabelText("reF2C.common.close"));
  expect(onClose).toHaveBeenCalled();
});

test("transfere para uma pessoa com a fila atual e grava o recado", async () => {
  const onClose = jest.fn();
  render(
    <MemoryRouter>
      <TransferTicketModalCustom modalOpen onClose={onClose} ticketid={5} />
    </MemoryRouter>
  );
  const person = await screen.findByText("Ana Ribeiro");
  fireEvent.click(person);
  fireEvent.change(
    screen.getByPlaceholderText("reF2C.transfer.notePlaceholder"),
    { target: { value: "Falta enviar o PDF" } }
  );
  fireEvent.click(screen.getByText("reF2C.transfer.actionPerson:Ana"));
  await waitFor(() =>
    expect(api.put).toHaveBeenCalledWith("/tickets/5", {
      queueId: 10,
      whatsappId: 1,
      userId: 7
    })
  );
  await waitFor(() =>
    expect(api.post).toHaveBeenCalledWith("/ticket-notes", {
      note: "Falta enviar o PDF",
      ticketId: 5
    })
  );
  expect(onClose).toHaveBeenCalled();
});

test("transfere para uma fila como pendente e sem usuario", async () => {
  render(
    <MemoryRouter>
      <TransferTicketModalCustom modalOpen onClose={jest.fn()} ticketid={5} />
    </MemoryRouter>
  );
  await screen.findByText("Ana Ribeiro");
  fireEvent.click(screen.getByText("reF2C.transfer.toQueue"));
  fireEvent.click(await screen.findByText("Suporte"));
  fireEvent.click(screen.getByText("reF2C.transfer.actionQueue:Suporte"));
  await waitFor(() =>
    expect(api.put).toHaveBeenCalledWith("/tickets/5", {
      queueId: 11,
      whatsappId: 1,
      status: "pending",
      userId: null
    })
  );
});
