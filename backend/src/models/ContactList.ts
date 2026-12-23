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
import Company from "./Company";
import ContactListItem from "./ContactListItem";

// Regras que montam a lista. Todas precisam valer ao mesmo tempo; dentro de
// tagIds e memberStatuses basta uma.
export interface ContactListFilters {
  tagIds: number[];
  excludeTagIds: number[];
  plate: "with" | "without" | null;
  debt: "overdue" | "clear" | null;
  memberStatuses: string[];
  // Desmarcados a mao: continuam fora mesmo que atendam as regras.
  excludedContactIds: number[];
  // Escolhidos um a um. Quando presente, substitui as regras acima.
  contactIds: number[] | null;
}

@Table({ tableName: "ContactLists" })
class ContactList extends Model<ContactList> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @Column
  name: string;

  // Nulo na lista importada ou preenchida a mao.
  @Column(DataType.JSONB)
  filters: ContactListFilters | null;

  @Column({ defaultValue: false })
  autoUpdate: boolean;

  @Column
  refreshedAt: Date;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @BelongsTo(() => Company)
  company: Company;

  @HasMany(() => ContactListItem, {
    onUpdate: "CASCADE",
    onDelete: "CASCADE",
    hooks: true
  })
  contacts: ContactListItem[];
}

export default ContactList;
