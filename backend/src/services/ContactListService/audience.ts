import { Op, QueryTypes, Transaction } from "sequelize";
import sequelize from "../../database";
import AppError from "../../errors/AppError";
import CampaignOptOut from "../../models/CampaignOptOut";
import { ContactListFilters } from "../../models/ContactList";
import Tag from "../../models/Tag";
import { SGA_FIELD_SOURCE } from "../SgaServices/contactFields";
import { phoneKey } from "../SgaServices/normalize";
import { loadSga, sgaEnabled } from "../SgaServices/service";

export interface AudienceContact {
  id: number;
  name: string;
  number: string;
  email: string;
}

const MAX_IDS = 50000;

const ids = (value: unknown): number[] =>
  Array.isArray(value)
    ? [...new Set(value.map(Number))]
        .filter(id => Number.isInteger(id) && id > 0)
        .slice(0, MAX_IDS)
    : [];

const oneOf = <T extends string>(value: unknown, options: T[]): T | null =>
  options.includes(value as T) ? (value as T) : null;

export const normalizeFilters = (input: unknown): ContactListFilters => {
  const value = (
    input && typeof input === "object" ? input : {}
  ) as Partial<ContactListFilters>;

  return {
    tagIds: ids(value.tagIds),
    excludeTagIds: ids(value.excludeTagIds),
    plate: oneOf(value.plate, ["with", "without"]),
    debt: oneOf(value.debt, ["overdue", "clear"]),
    memberStatuses: Array.isArray(value.memberStatuses)
      ? value.memberStatuses.map(String).slice(0, 50)
      : [],
    excludedContactIds: ids(value.excludedContactIds),
    contactIds: Array.isArray(value.contactIds) ? ids(value.contactIds) : null
  };
};

// A etiqueta vale no contato ou em qualquer atendimento dele: a cobranca, por
// exemplo, etiqueta o atendimento.
const TAGGED = (param: string) => `(
  EXISTS (SELECT 1 FROM "ContactTags" ct JOIN "Tags" t ON t.id = ct."tagId"
           WHERE ct."contactId" = c.id AND t."companyId" = :companyId
             AND ct."tagId" IN (:${param}))
  OR EXISTS (SELECT 1 FROM "Tickets" tk
               JOIN "TicketTags" tt ON tt."ticketId" = tk.id
               JOIN "Tags" t ON t.id = tt."tagId"
              WHERE tk."contactId" = c.id AND tk."companyId" = :companyId
                AND t."companyId" = :companyId AND tt."tagId" IN (:${param}))
)`;

const HAS_PLATE = `EXISTS (
  SELECT 1 FROM "ContactCustomFields" f
   WHERE f."contactId" = c.id AND f.name ~* '^placa( [0-9]+)?$'
     AND btrim(f.value) <> '')`;

// Campo publicado pela sincronizacao da Hinova: "Não" ou "Sim — R$ ...".
const DEBT_FIELD = (operator: string) => `EXISTS (
  SELECT 1 FROM "ContactCustomFields" f
   WHERE f."contactId" = c.id AND f."managedBy" = :sgaSource
     AND f.name = 'Com boletos vencidos' AND f.value ${operator} 'Sim%')`;

const memberContactIds = async (
  companyId: number,
  statuses: string[]
): Promise<Set<number>> => {
  if (!(await sgaEnabled(companyId))) {
    throw new AppError("ERR_CONTACTLIST_FILTER_UNAVAILABLE", 400);
  }
  const { members } = await loadSga(companyId);
  return new Set(
    members
      .filter(member => statuses.includes(member.status))
      .map(member => member.contact?.id)
      .filter((id): id is number => !!id)
  );
};

// Contatos que atendem aos filtros. Ficam sempre de fora grupos, numeros que
// nao recebem mensagem e quem pediu para nao receber campanhas; o mesmo celular
// com e sem o nono digito conta uma vez so.
export const findAudience = async (
  companyId: number,
  filters: ContactListFilters,
  transaction?: Transaction
): Promise<AudienceContact[]> => {
  const where = [
    'c."companyId" = :companyId',
    'c."isGroup" = false',
    "c.channel = 'whatsapp'",
    "c.number ~ '^[0-9]{10,15}$'"
  ];
  const replacements: Record<string, unknown> = {
    companyId,
    sgaSource: SGA_FIELD_SOURCE
  };
  // `rules` diz quem entra; `blocks`, quem nao pode entrar. Ficam separados
  // porque a mesma pessoa pode ter dois cadastros (com e sem o nono digito): um
  // deles sem placa nao faz dela "sem placa".
  const rules: string[] = [];
  const blocks: string[] = [];
  let members: Set<number> | null = null;

  if (filters.contactIds) {
    if (!filters.contactIds.length) return [];
    rules.push("c.id IN (:contactIds)");
    replacements.contactIds = filters.contactIds;
  } else {
    if (filters.tagIds.length) {
      rules.push(TAGGED("tagIds"));
      replacements.tagIds = filters.tagIds;
    }
    if (filters.excludeTagIds.length) {
      blocks.push(TAGGED("excludeTagIds"));
      replacements.excludeTagIds = filters.excludeTagIds;
    }
    if (filters.plate) {
      (filters.plate === "with" ? rules : blocks).push(HAS_PLATE);
    }
    if (filters.debt === "overdue") rules.push(DEBT_FIELD("LIKE"));
    if (filters.debt === "clear") {
      rules.push(DEBT_FIELD("NOT LIKE"));
      blocks.push(DEBT_FIELD("LIKE"));
    }
    if (filters.memberStatuses.length) {
      members = await memberContactIds(companyId, filters.memberStatuses);
    }
  }

  const rows = await sequelize.query<
    AudienceContact & { included: boolean; blocked: boolean }
  >(
    `SELECT c.id, c.name, c.number, COALESCE(c.email, '') AS email,
            (${rules.join(" AND ") || "true"}) AS included,
            (${blocks.join(" OR ") || "false"}) AS blocked
       FROM "Contacts" c
      WHERE ${where.join(" AND ")}
      ORDER BY c.id`,
    { replacements, type: QueryTypes.SELECT, transaction }
  );

  const optOuts = new Set(
    (
      await CampaignOptOut.findAll({
        where: { companyId },
        attributes: ["number"],
        transaction
      })
    ).map(item => item.number)
  );
  const keyOf = (row: AudienceContact) => phoneKey(row.number) || row.number;
  const blocked = new Set(rows.filter(row => row.blocked).map(keyOf));
  const seen = new Set<string>();

  return rows
    .filter(row => {
      if (!row.included || (members && !members.has(row.id))) return false;
      const key = keyOf(row);
      if (blocked.has(key) || optOuts.has(key) || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .map(({ id, name, number, email }) => ({ id, name, number, email }))
    .sort((a, b) => String(a.name).localeCompare(String(b.name), "pt-BR"));
};

export const withoutExcluded = (
  contacts: AudienceContact[],
  filters: ContactListFilters
): AudienceContact[] => {
  const excluded = new Set(filters.excludedContactIds);
  return contacts.filter(contact => !excluded.has(contact.id));
};

export interface AudiencePreview {
  total: number;
  // Quantos dos encontrados estao desmarcados.
  excluded: number;
  rows: AudienceContact[];
  hasMore: boolean;
}

export const previewAudience = async (
  companyId: number,
  input: unknown,
  { search = "", pageNumber = 1, limit = 50 } = {}
): Promise<AudiencePreview> => {
  const filters = normalizeFilters(input);
  // Escolha um a um: a tela mostra todos, com os escolhidos marcados.
  const contacts = await findAudience(companyId, {
    ...filters,
    contactIds: null
  });
  const term = search.trim().toLowerCase();
  const digits = term.replace(/\D/g, "");
  const found = term
    ? contacts.filter(
        contact =>
          String(contact.name).toLowerCase().includes(term) ||
          (digits.length > 2 && contact.number.includes(digits))
      )
    : contacts;
  const offset = limit * (Math.max(Number(pageNumber) || 1, 1) - 1);
  const rows = found.slice(offset, offset + limit);

  return {
    total: contacts.length,
    excluded: contacts.length - withoutExcluded(contacts, filters).length,
    rows,
    hasMore: found.length > offset + rows.length
  };
};

export interface AudienceOptions {
  tags: { id: number; name: string; color: string }[];
  plate: boolean;
  debt: boolean;
  memberStatuses: string[];
}

// So oferece o filtro que tem dado por tras nesta empresa.
export const audienceOptions = async (
  companyId: number
): Promise<AudienceOptions> => {
  const [tags, [fields], sga] = await Promise.all([
    Tag.findAll({
      where: { companyId, name: { [Op.ne]: null } },
      attributes: ["id", "name", "color"],
      order: [["name", "ASC"]]
    }),
    sequelize.query<{ plate: boolean; debt: boolean }>(
      `SELECT
         COALESCE(bool_or(f.name ~* '^placa( [0-9]+)?$'), false) AS plate,
         COALESCE(bool_or(f.name = 'Com boletos vencidos'
           AND f."managedBy" = :sgaSource), false) AS debt
       FROM "ContactCustomFields" f
       JOIN "Contacts" c ON c.id = f."contactId"
      WHERE c."companyId" = :companyId`,
      {
        replacements: { companyId, sgaSource: SGA_FIELD_SOURCE },
        type: QueryTypes.SELECT
      }
    ),
    sgaEnabled(companyId)
  ]);

  let memberStatuses: string[] = [];
  if (sga) {
    // Sem sincronizacao ainda: os demais filtros continuam disponiveis.
    const data = await loadSga(companyId).catch(() => null);
    memberStatuses = [
      ...new Set<string>((data?.members || []).map(member => member.status))
    ]
      .filter(Boolean)
      .sort();
  }

  return {
    tags: tags.map(({ id, name, color }) => ({ id, name, color })),
    plate: fields.plate,
    debt: fields.debt,
    memberStatuses
  };
};
