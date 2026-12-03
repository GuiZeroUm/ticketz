declare namespace Express {
  export interface Request {
    user: { id: string; profile: string; isSuper: boolean; companyId: number };
    companyId: number | undefined;
    partner?: { id: number; name: string; email: string };
    platform?: { ok: true };
    apiKey?: {
      id: number;
      name: string;
      role: "user" | "admin" | "superadmin";
      effectiveRole: "user" | "admin" | "superadmin";
      userId: number;
      companyId: number;
      scopes: string[] | null;
      allowedWhatsappIds: number[] | null;
    };
    mcpAuth?: {
      grantId: string;
      userId: number;
      companyId: number;
      clientId: string;
      scopes: string[];
      expiresAt: number;
    };
  }
}
