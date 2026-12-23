import {
  Table,
  Column,
  DataType,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  ForeignKey,
  BelongsTo,
  HasMany
} from "sequelize-typescript";
import CampaignShipping from "./CampaignShipping";
import Company from "./Company";
import ContactList from "./ContactList";
import Whatsapp from "./Whatsapp";

// Uma entrada por variavel {{n}} do corpo, na ordem: valor fixo ou campo do
// contato da lista.
export interface TemplateParam {
  source: "fixed" | "name" | "number" | "email";
  value?: string;
}

@Table({ tableName: "Campaigns" })
class Campaign extends Model<Campaign> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: string;

  @Column({ defaultValue: "" })
  message1: string;

  @Column({ defaultValue: "" })
  message2: string;

  @Column({ defaultValue: "" })
  message3: string;

  @Column({ defaultValue: "" })
  message4: string;

  @Column({ defaultValue: "" })
  message5: string;

  @Column({ defaultValue: "" })
  confirmationMessage1: string;

  @Column({ defaultValue: "" })
  confirmationMessage2: string;

  @Column({ defaultValue: "" })
  confirmationMessage3: string;

  @Column({ defaultValue: "" })
  confirmationMessage4: string;

  @Column({ defaultValue: "" })
  confirmationMessage5: string;

  @Column({ defaultValue: "INATIVA" })
  // INATIVA, PROGRAMADA, EM_ANDAMENTO, CANCELADA, FINALIZADA e, so para campanha
  // escrita na tela (composed), EM_APROVACAO e REPROVADA pela Meta.
  status: string;

  @Column
  confirmation: boolean;

  @Column
  mediaPath: string;

  // Cloud API oficial: a campanha envia um template aprovado (nome + idioma),
  // com as variaveis mapeadas em templateParams e o tipo de cabecalho de midia
  // (o arquivo e o mediaPath). Nulos nas campanhas Baileys.
  @Column
  templateName: string;

  @Column
  templateLanguage: string;

  @Column(DataType.JSONB)
  templateParams: TemplateParam[];

  @Column
  templateHeaderType: string;

  // Motivo da parada automatica (qualidade RED, template pausado, taxa de
  // falha...). Nulo enquanto a campanha nao foi interrompida pelo sistema.
  @Column
  haltReason: string;

  // Escrita na tela: message1 e a midia viram um template proprio, submetido a
  // Meta. Falso quando a campanha usa um template ja aprovado (ou e Baileys).
  @Column({ defaultValue: false })
  composed: boolean;

  @Column({ defaultValue: true })
  optOutButton: boolean;

  // Distribui os envios por igual ao longo destes minutos. Nulo = ritmo padrao.
  @Column
  sendWindowMinutes: number;

  @Column
  approvalStatus: string; // PENDING, APPROVED, REJECTED

  @Column
  approvalTemplateId: string;

  @Column(DataType.TEXT)
  approvalReason: string;

  @Column
  approvalRequestedBy: number;

  @Column
  approvalRequestedAt: Date;

  @Column
  approvalResolvedAt: Date;

  @Column
  mediaName: string;

  @Column
  scheduledAt: Date;

  @Column
  completedAt: Date;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @BelongsTo(() => Company)
  company: Company;

  @ForeignKey(() => ContactList)
  @Column
  contactListId: number;

  @BelongsTo(() => ContactList)
  contactList: ContactList;

  @ForeignKey(() => Whatsapp)
  @Column
  whatsappId: number;

  @BelongsTo(() => Whatsapp)
  whatsapp: Whatsapp;

  @HasMany(() => CampaignShipping)
  shipping: CampaignShipping[];
}

export default Campaign;
