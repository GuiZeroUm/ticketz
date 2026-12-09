import {
  AllowNull,
  AutoIncrement,
  BelongsTo,
  Column,
  CreatedAt,
  DataType,
  Default,
  ForeignKey,
  Model,
  PrimaryKey,
  Table,
  UpdatedAt
} from "sequelize-typescript";
import Company from "./Company";
import User from "./User";

export type ApiKeyRole = "user" | "admin" | "superadmin";

@Table({ tableName: "ApiKeys" })
class ApiKey extends Model<ApiKey> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @AllowNull(false)
  @Column
  companyId: number;

  @BelongsTo(() => Company, { onDelete: "CASCADE" })
  company: Company;

  @ForeignKey(() => User)
  @AllowNull(false)
  @Column
  userId: number;

  @BelongsTo(() => User, { onDelete: "CASCADE" })
  user: User;

  @AllowNull(false)
  @Column(DataType.STRING)
  name: string;

  @AllowNull(false)
  @Default("user")
  @Column(DataType.STRING(16))
  role: ApiKeyRole;

  @AllowNull(false)
  @Column(DataType.STRING)
  tokenPrefix: string;

  @AllowNull(false)
  @Column(DataType.STRING)
  tokenHash: string;

  @Column(DataType.JSONB)
  scopes: string[] | null;

  @Column(DataType.JSONB)
  allowedWhatsappIds: number[] | null;

  @Column(DataType.DATE)
  expiresAt: Date | null;

  @Column(DataType.DATE)
  revokedAt: Date | null;

  @Column(DataType.DATE)
  lastUsedAt: Date | null;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default ApiKey;
