// Limiares da tela Início (ReMain). Ponto único para ajustar.
//
// Valores padrão aprovados (fixos para todas as empresas). Configuração por
// empresa fica para uma fase futura. Para mudar, troque o valor aqui;
// null desliga o limiar (comportamento neutro).

// Espera atrasada: a partir de quantos minutos esperando a etiqueta de espera
// fica laranja (`r-badge warn`) na lista "Esperando resposta".
// null = nenhuma etiqueta fica laranja.
export const ESPERA_ATRASADA_MIN = 8;

// Medidor de carga em "Equipe agora": quantas conversas abertas enchem o
// medidor (100%). null = usa a maior carga da equipe naquele momento (escala
// relativa).
export const CARGA_ESCALA_CONVERSAS = 8;

// Faixa de horas sempre exibida em "Conversas por hora" (a do design: 8h–19h).
// Horas com dados fora da faixa também aparecem, nunca são escondidas.
export const HORAS_FAIXA_INICIO = 8;
export const HORAS_FAIXA_FIM = 19;

// Quantas linhas cada lista do Início mostra (o design mostra 5).
export const LINHAS_ESPERANDO = 5;
export const LINHAS_EQUIPE = 5;
