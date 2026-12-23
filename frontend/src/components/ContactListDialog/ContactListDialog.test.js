import React from "react";
import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import ContactListDialog from ".";
import api from "../../services/api";

jest.mock("../../translate/i18n", () => ({
  i18n: { t: (key, opts) => (opts ? `${key}:${JSON.stringify(opts)}` : key) }
}));
jest.mock("../../services/api", () => ({
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn()
}));
jest.mock("../../errors/toastError", () => jest.fn());
jest.mock("react-toastify", () => ({ toast: { success: jest.fn() } }));

const rows = [
  { id: 1, name: "Ana", number: "551" },
  { id: 2, name: "Bia", number: "552" },
  { id: 3, name: "Caio", number: "553" }
];
const count = () => screen.getByTestId("contact-list-count").textContent;
const saved = method =>
  method.mock.calls.find(([url]) => url !== "/contact-lists/preview")[1];

const open = async (list, preview = {}) => {
  api.get.mockImplementation(url =>
    Promise.resolve({
      data:
        url === "/contact-lists/filter-options"
          ? {
              tags: [{ id: 30, name: "Cobrança" }],
              plate: true,
              debt: true,
              memberStatuses: []
            }
          : list
    })
  );
  api.post.mockResolvedValue({
    data: { total: 3, excluded: 0, rows, hasMore: false, ...preview }
  });
  api.put.mockResolvedValue({ data: {} });
  const onClose = jest.fn();
  render(<ContactListDialog open onClose={onClose} contactListId={list?.id} />);
  await screen.findByText("Ana");
  return onClose;
};

const nameField = () => screen.getByLabelText("contactLists.dialog.name");
const save = label =>
  fireEvent.click(screen.getByText(`contactLists.dialog.${label}`));

beforeEach(() => jest.clearAllMocks());

it("cria com todos, sempre atualizada, menos os desmarcados", async () => {
  const onClose = await open();
  expect(count()).toContain('"selected":3');
  fireEvent.click(screen.getByText("Bia"));
  expect(count()).toContain('"selected":2');

  fireEvent.change(nameField(), { target: { value: "Clientes" } });
  save("okAdd");
  await waitFor(() => expect(onClose).toHaveBeenCalled());
  expect(saved(api.post)).toMatchObject({
    name: "Clientes",
    autoUpdate: true,
    filters: { excludedContactIds: [2], contactIds: null }
  });
});

it("desmarcar todos passa a escolher um a um", async () => {
  const onClose = await open();
  fireEvent.click(screen.getByLabelText("contactLists.filters.selectAll"));
  expect(count()).toContain('"selected":0');
  fireEvent.click(screen.getByText("Caio"));
  fireEvent.change(nameField(), { target: { value: "Escolhidos" } });
  save("okAdd");
  await waitFor(() => expect(onClose).toHaveBeenCalled());
  expect(saved(api.post)).toMatchObject({
    autoUpdate: false,
    filters: { contactIds: [3], excludedContactIds: [] }
  });
});

it("reabre com os filtros e desmarcados salvos", async () => {
  await open(
    {
      id: 5,
      name: "Todos",
      autoUpdate: true,
      filters: { tagIds: [30], excludedContactIds: [1], contactIds: null }
    },
    { excluded: 1 }
  );
  expect(count()).toContain('"selected":2');
  expect(screen.getByLabelText("Ana")).not.toBeChecked();
  const [, body] = api.post.mock.calls[0];
  expect(body.filters.tagIds).toEqual([30]);
});

it("lista importada so troca o nome", async () => {
  api.get.mockResolvedValue({
    data: { id: 3, name: "Planilha", filters: null }
  });
  api.put.mockResolvedValue({ data: {} });
  const onClose = jest.fn();
  render(<ContactListDialog open onClose={onClose} contactListId={3} />);
  await waitFor(() => expect(nameField()).toHaveValue("Planilha"));
  save("okEdit");
  await waitFor(() => expect(onClose).toHaveBeenCalled());
  expect(api.put).toHaveBeenCalledWith("/contact-lists/3", {
    name: "Planilha"
  });
});
