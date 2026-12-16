import {
  Table,
  Column,
  CreatedAt,
  UpdatedAt,
  Model,
  PrimaryKey,
  AutoIncrement,
  ForeignKey
} from "sequelize-typescript";
import Company from "./Company";

// Numero que pediu para nao receber campanhas. Escopado por empresa; o envio
// oficial consulta esta tabela antes de cada mensagem e nunca reenvia.
@Table({ tableName: "CampaignOptOuts" })
class CampaignOptOut extends Model<CampaignOptOut> {
  @PrimaryKey
  @AutoIncrement
  @Column
  id: number;

  @ForeignKey(() => Company)
  @Column
  companyId: number;

  @Column
  number: string;

  @Column
  source: string;

  @CreatedAt
  createdAt: Date;

  @UpdatedAt
  updatedAt: Date;
}

export default CampaignOptOut;
