// Limitador em memoria por janela fixa. Cada processo tem o seu contador;
// suficiente como trava anti-abuso por chave e por empresa. O relogio e
// injetavel para os testes.
export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

export class FixedWindowRateLimiter {
  private readonly hits = new Map<string, { count: number; resetAt: number }>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    private readonly now: () => number = Date.now
  ) {}

  hit(bucket: string): RateLimitResult {
    const current = this.now();
    const entry = this.hits.get(bucket);
    if (!entry || entry.resetAt <= current) {
      this.sweep(current);
      const resetAt = current + this.windowMs;
      this.hits.set(bucket, { count: 1, resetAt });
      return { allowed: true, remaining: this.limit - 1, resetAt };
    }
    entry.count += 1;
    return {
      allowed: entry.count <= this.limit,
      remaining: Math.max(0, this.limit - entry.count),
      resetAt: entry.resetAt
    };
  }

  reset(): void {
    this.hits.clear();
  }

  // Remove janelas vencidas para o mapa nao crescer sem limite.
  private sweep(current: number): void {
    if (this.hits.size < 1000) return;
    this.hits.forEach((value, key) => {
      if (value.resetAt <= current) this.hits.delete(key);
    });
  }
}

const envNumber = (name: string, fallback: number): number => {
  const value = Number(process.env[name]);
  return Number.isInteger(value) && value > 0 ? value : fallback;
};

export const apiKeyLimiter = new FixedWindowRateLimiter(
  envNumber("API_V1_RATE_LIMIT_PER_KEY", 120),
  60 * 1000
);

export const apiCompanyLimiter = new FixedWindowRateLimiter(
  envNumber("API_V1_RATE_LIMIT_PER_COMPANY", 600),
  60 * 1000
);

// Trava anti-ban de envio no modo nao oficial (Baileys): poucas mensagens
// por minuto por chave, alem do limite geral.
export const unofficialSendLimiter = new FixedWindowRateLimiter(
  envNumber("API_V1_UNOFFICIAL_SENDS_PER_MINUTE", 20),
  60 * 1000
);

// Agendamentos criados/alterados por minuto por chave no modo nao oficial.
export const unofficialScheduleLimiter = new FixedWindowRateLimiter(
  envNumber("API_V1_UNOFFICIAL_SCHEDULES_PER_MINUTE", 10),
  60 * 1000
);
