// Overlay merged by ./index.js. Textos de Plano e faturas (rebrand #314, F5, namespace "rebrand.financeiro").
// Mantenha as mesmas chaves em todos os idiomas.

const pt = {
  titulo: "Plano e faturas",
  leadEmDia: "Sua assinatura está em dia. A próxima cobrança é em {{data}}.",
  leadVencida:
    "Há faturas vencidas na sua assinatura. Pague para manter o acesso.",
  leadSem: "Acompanhe seu plano, o uso e as faturas.",
  planoAtual: "Plano atual",
  renova: "Renova todo dia {{dia}}",
  semPlano: "Plano não identificado",
  porMes: "por mês",
  formaPagamento: "Forma de pagamento",
  trocar: "Trocar",
  formaIndisponivel:
    "O sistema ainda não guarda a forma de pagamento: ela é escolhida em cada fatura, ao pagar.",
  mudarPlano: "Mudar de plano",
  cancelar: "Cancelar assinatura",
  cancelarIndisponivel:
    "O cancelamento ainda não está disponível pelo sistema. Fale com o suporte.",
  uso: "Uso do plano",
  membros: "Membros",
  canais: "Canais do WhatsApp",
  msgCampanha: "Mensagens de campanha no mês",
  respostasIA: "Respostas da IA no mês",
  usoDe: "{{usado}} de {{limite}}",
  usoIndisponivel:
    "Não foi possível ler o uso agora ou o plano não define limite para este item.",
  usoSemLimite:
    "O plano não tem limite para este item e o sistema ainda não mede o consumo.",
  notaLimite:
    "Canais do WhatsApp no limite. Para conectar mais um número, mude de plano.",
  faturas: "Faturas",
  dadosFiscais: "Dados fiscais",
  colReferencia: "Referência",
  colDetalhe: "Detalhes",
  colVencimento: "Vencimento",
  colValor: "Valor",
  colSituacao: "Situação",
  colNota: "Nota fiscal",
  situacao: {
    paga: "Paga",
    aberta: "Em aberto",
    vencida: "Vencida"
  },
  nota: {
    numero: "Nº {{numero}}",
    emitida: "Nota emitida",
    emissao: "Nota em emissão",
    emissaoDica:
      "A prefeitura está processando a nota. Ela aparece aqui assim que for emitida.",
    faltam: "Faltam dados fiscais",
    saiDepois: "Sai depois do pagamento",
    baixarPdf: "Baixar PDF",
    baixarXml: "Baixar XML"
  },
  fechar: "Fechar menu",
  pagar: "Pagar",
  recibo: "Recibo",
  reciboIndisponivel:
    "O recibo em PDF ainda não está disponível no sistema. A nota fiscal serve de comprovante.",
  vazio: "Nenhuma fatura por aqui ainda.",
  carregando: "Carregando faturas...",
  verMais: "Ver mais faturas"
};

const pt_PT = {
  titulo: "Plano e faturas",
  leadEmDia: "A sua subscrição está em dia. A próxima cobrança é em {{data}}.",
  leadVencida:
    "Há faturas vencidas na sua subscrição. Pague para manter o acesso.",
  leadSem: "Acompanhe o seu plano, a utilização e as faturas.",
  planoAtual: "Plano atual",
  renova: "Renova todos os dias {{dia}}",
  semPlano: "Plano não identificado",
  porMes: "por mês",
  formaPagamento: "Forma de pagamento",
  trocar: "Trocar",
  formaIndisponivel:
    "O sistema ainda não guarda a forma de pagamento: é escolhida em cada fatura, ao pagar.",
  mudarPlano: "Mudar de plano",
  cancelar: "Cancelar subscrição",
  cancelarIndisponivel:
    "O cancelamento ainda não está disponível no sistema. Fale com o suporte.",
  uso: "Utilização do plano",
  membros: "Membros",
  canais: "Canais do WhatsApp",
  msgCampanha: "Mensagens de campanha no mês",
  respostasIA: "Respostas da IA no mês",
  usoDe: "{{usado}} de {{limite}}",
  usoIndisponivel:
    "Não foi possível ler a utilização agora ou o plano não define limite para este item.",
  usoSemLimite:
    "O plano não tem limite para este item e o sistema ainda não mede o consumo.",
  notaLimite:
    "Canais do WhatsApp no limite. Para ligar mais um número, mude de plano.",
  faturas: "Faturas",
  dadosFiscais: "Dados fiscais",
  colReferencia: "Referência",
  colDetalhe: "Detalhes",
  colVencimento: "Vencimento",
  colValor: "Valor",
  colSituacao: "Situação",
  colNota: "Nota fiscal",
  situacao: {
    paga: "Paga",
    aberta: "Em aberto",
    vencida: "Vencida"
  },
  nota: {
    numero: "N.º {{numero}}",
    emitida: "Nota emitida",
    emissao: "Nota em emissão",
    emissaoDica:
      "A prefeitura está a processar a nota. Aparece aqui assim que for emitida.",
    faltam: "Faltam dados fiscais",
    saiDepois: "Sai depois do pagamento",
    baixarPdf: "Transferir PDF",
    baixarXml: "Transferir XML"
  },
  fechar: "Fechar menu",
  pagar: "Pagar",
  recibo: "Recibo",
  reciboIndisponivel:
    "O recibo em PDF ainda não está disponível no sistema. A nota fiscal serve de comprovativo.",
  vazio: "Ainda não há faturas.",
  carregando: "A carregar faturas...",
  verMais: "Ver mais faturas"
};

const en = {
  titulo: "Plan and invoices",
  leadEmDia: "Your subscription is up to date. The next charge is on {{data}}.",
  leadVencida: "You have overdue invoices. Pay them to keep your access.",
  leadSem: "Follow your plan, usage and invoices.",
  planoAtual: "Current plan",
  renova: "Renews on day {{dia}} every month",
  semPlano: "Plan not identified",
  porMes: "per month",
  formaPagamento: "Payment method",
  trocar: "Change",
  formaIndisponivel:
    "The system does not store a payment method yet: you choose it on each invoice when paying.",
  mudarPlano: "Change plan",
  cancelar: "Cancel subscription",
  cancelarIndisponivel:
    "Cancellation is not available in the system yet. Contact support.",
  uso: "Plan usage",
  membros: "Members",
  canais: "WhatsApp channels",
  msgCampanha: "Campaign messages this month",
  respostasIA: "AI replies this month",
  usoDe: "{{usado}} of {{limite}}",
  usoIndisponivel:
    "Usage could not be read now, or the plan sets no limit for this item.",
  usoSemLimite:
    "The plan has no limit for this item and the system does not measure consumption yet.",
  notaLimite:
    "WhatsApp channels at the limit. To connect another number, change plan.",
  faturas: "Invoices",
  dadosFiscais: "Tax details",
  colReferencia: "Reference",
  colDetalhe: "Details",
  colVencimento: "Due date",
  colValor: "Amount",
  colSituacao: "Status",
  colNota: "Tax invoice",
  situacao: {
    paga: "Paid",
    aberta: "Open",
    vencida: "Overdue"
  },
  nota: {
    numero: "No. {{numero}}",
    emitida: "Invoice issued",
    emissao: "Issuing invoice",
    emissaoDica:
      "The city hall is processing the invoice. It appears here as soon as it is issued.",
    faltam: "Tax details missing",
    saiDepois: "Issued after payment",
    baixarPdf: "Download PDF",
    baixarXml: "Download XML"
  },
  fechar: "Close menu",
  pagar: "Pay",
  recibo: "Receipt",
  reciboIndisponivel:
    "The PDF receipt is not available in the system yet. The tax invoice serves as proof.",
  vazio: "No invoices here yet.",
  carregando: "Loading invoices...",
  verMais: "Show more invoices"
};

const es = {
  titulo: "Plan y facturas",
  leadEmDia: "Tu suscripción está al día. El próximo cobro es el {{data}}.",
  leadVencida: "Tienes facturas vencidas. Págalas para mantener el acceso.",
  leadSem: "Sigue tu plan, el uso y las facturas.",
  planoAtual: "Plan actual",
  renova: "Se renueva el día {{dia}}",
  semPlano: "Plan no identificado",
  porMes: "al mes",
  formaPagamento: "Forma de pago",
  trocar: "Cambiar",
  formaIndisponivel:
    "El sistema aún no guarda la forma de pago: se elige en cada factura al pagar.",
  mudarPlano: "Cambiar de plan",
  cancelar: "Cancelar suscripción",
  cancelarIndisponivel:
    "La cancelación aún no está disponible en el sistema. Habla con soporte.",
  uso: "Uso del plan",
  membros: "Miembros",
  canais: "Canales de WhatsApp",
  msgCampanha: "Mensajes de campaña al mes",
  respostasIA: "Respuestas de la IA al mes",
  usoDe: "{{usado}} de {{limite}}",
  usoIndisponivel:
    "No se pudo leer el uso ahora o el plan no define límite para este ítem.",
  usoSemLimite:
    "El plan no tiene límite para este ítem y el sistema aún no mide el consumo.",
  notaLimite:
    "Canales de WhatsApp al límite. Para conectar otro número, cambia de plan.",
  faturas: "Facturas",
  dadosFiscais: "Datos fiscales",
  colReferencia: "Referencia",
  colDetalhe: "Detalles",
  colVencimento: "Vencimiento",
  colValor: "Valor",
  colSituacao: "Estado",
  colNota: "Factura fiscal",
  situacao: {
    paga: "Pagada",
    aberta: "Abierta",
    vencida: "Vencida"
  },
  nota: {
    numero: "N.º {{numero}}",
    emitida: "Nota emitida",
    emissao: "Nota en emisión",
    emissaoDica:
      "El ayuntamiento está procesando la nota. Aparece aquí en cuanto se emita.",
    faltam: "Faltan datos fiscales",
    saiDepois: "Sale tras el pago",
    baixarPdf: "Descargar PDF",
    baixarXml: "Descargar XML"
  },
  fechar: "Cerrar menú",
  pagar: "Pagar",
  recibo: "Recibo",
  reciboIndisponivel:
    "El recibo en PDF aún no está disponible. La factura fiscal sirve de comprobante.",
  vazio: "Aún no hay facturas.",
  carregando: "Cargando facturas...",
  verMais: "Ver más facturas"
};

const fr = {
  titulo: "Forfait et factures",
  leadEmDia:
    "Votre abonnement est à jour. Le prochain prélèvement a lieu le {{data}}.",
  leadVencida:
    "Vous avez des factures en retard. Réglez-les pour garder l'accès.",
  leadSem: "Suivez votre forfait, l'usage et les factures.",
  planoAtual: "Forfait actuel",
  renova: "Renouvelé le {{dia}} de chaque mois",
  semPlano: "Forfait non identifié",
  porMes: "par mois",
  formaPagamento: "Moyen de paiement",
  trocar: "Changer",
  formaIndisponivel:
    "Le système ne mémorise pas encore le moyen de paiement : il se choisit à chaque facture.",
  mudarPlano: "Changer de forfait",
  cancelar: "Résilier l'abonnement",
  cancelarIndisponivel:
    "La résiliation n'est pas encore disponible dans le système. Contactez le support.",
  uso: "Utilisation du forfait",
  membros: "Membres",
  canais: "Canaux WhatsApp",
  msgCampanha: "Messages de campagne ce mois-ci",
  respostasIA: "Réponses de l'IA ce mois-ci",
  usoDe: "{{usado}} sur {{limite}}",
  usoIndisponivel:
    "L'usage n'a pas pu être lu ou le forfait ne fixe pas de limite pour cet élément.",
  usoSemLimite:
    "Le forfait n'a pas de limite pour cet élément et le système ne mesure pas encore la consommation.",
  notaLimite:
    "Canaux WhatsApp à la limite. Pour connecter un autre numéro, changez de forfait.",
  faturas: "Factures",
  dadosFiscais: "Données fiscales",
  colReferencia: "Référence",
  colDetalhe: "Détails",
  colVencimento: "Échéance",
  colValor: "Montant",
  colSituacao: "Statut",
  colNota: "Facture fiscale",
  situacao: {
    paga: "Payée",
    aberta: "Ouverte",
    vencida: "En retard"
  },
  nota: {
    numero: "N° {{numero}}",
    emitida: "Facture émise",
    emissao: "Facture en émission",
    emissaoDica:
      "La mairie traite la facture. Elle apparaît ici dès son émission.",
    faltam: "Données fiscales manquantes",
    saiDepois: "Émise après le paiement",
    baixarPdf: "Télécharger le PDF",
    baixarXml: "Télécharger le XML"
  },
  fechar: "Fermer le menu",
  pagar: "Payer",
  recibo: "Reçu",
  reciboIndisponivel:
    "Le reçu PDF n'est pas encore disponible. La facture fiscale sert de justificatif.",
  vazio: "Aucune facture pour l'instant.",
  carregando: "Chargement des factures...",
  verMais: "Voir plus de factures"
};

const de = {
  titulo: "Tarif und Rechnungen",
  leadEmDia: "Dein Abo ist aktuell. Die nächste Abbuchung erfolgt am {{data}}.",
  leadVencida:
    "Du hast überfällige Rechnungen. Zahle sie, um den Zugang zu behalten.",
  leadSem: "Behalte Tarif, Nutzung und Rechnungen im Blick.",
  planoAtual: "Aktueller Tarif",
  renova: "Verlängert sich am {{dia}}. jedes Monats",
  semPlano: "Tarif nicht erkannt",
  porMes: "pro Monat",
  formaPagamento: "Zahlungsart",
  trocar: "Ändern",
  formaIndisponivel:
    "Die Zahlungsart wird noch nicht gespeichert: Du wählst sie bei jeder Rechnung.",
  mudarPlano: "Tarif wechseln",
  cancelar: "Abo kündigen",
  cancelarIndisponivel:
    "Die Kündigung ist im System noch nicht verfügbar. Wende dich an den Support.",
  uso: "Tarifnutzung",
  membros: "Mitglieder",
  canais: "WhatsApp-Kanäle",
  msgCampanha: "Kampagnennachrichten im Monat",
  respostasIA: "KI-Antworten im Monat",
  usoDe: "{{usado}} von {{limite}}",
  usoIndisponivel:
    "Die Nutzung konnte nicht gelesen werden oder der Tarif legt hier kein Limit fest.",
  usoSemLimite:
    "Der Tarif hat hier kein Limit und das System misst den Verbrauch noch nicht.",
  notaLimite:
    "WhatsApp-Kanäle am Limit. Für eine weitere Nummer wechsle den Tarif.",
  faturas: "Rechnungen",
  dadosFiscais: "Steuerdaten",
  colReferencia: "Referenz",
  colDetalhe: "Details",
  colVencimento: "Fällig am",
  colValor: "Betrag",
  colSituacao: "Status",
  colNota: "Steuerbeleg",
  situacao: {
    paga: "Bezahlt",
    aberta: "Offen",
    vencida: "Überfällig"
  },
  nota: {
    numero: "Nr. {{numero}}",
    emitida: "Beleg ausgestellt",
    emissao: "Beleg wird erstellt",
    emissaoDica:
      "Die Behörde verarbeitet den Beleg. Er erscheint hier, sobald er ausgestellt ist.",
    faltam: "Steuerdaten fehlen",
    saiDepois: "Folgt nach der Zahlung",
    baixarPdf: "PDF herunterladen",
    baixarXml: "XML herunterladen"
  },
  fechar: "Menü schließen",
  pagar: "Bezahlen",
  recibo: "Quittung",
  reciboIndisponivel:
    "Die PDF-Quittung ist noch nicht verfügbar. Der Steuerbeleg dient als Nachweis.",
  vazio: "Noch keine Rechnungen.",
  carregando: "Rechnungen werden geladen...",
  verMais: "Mehr Rechnungen anzeigen"
};

const it = {
  titulo: "Piano e fatture",
  leadEmDia:
    "Il tuo abbonamento è in regola. Il prossimo addebito è il {{data}}.",
  leadVencida: "Hai fatture scadute. Pagale per mantenere l'accesso.",
  leadSem: "Tieni d'occhio piano, utilizzo e fatture.",
  planoAtual: "Piano attuale",
  renova: "Si rinnova il giorno {{dia}}",
  semPlano: "Piano non identificato",
  porMes: "al mese",
  formaPagamento: "Metodo di pagamento",
  trocar: "Cambia",
  formaIndisponivel:
    "Il sistema non salva ancora il metodo di pagamento: lo scegli a ogni fattura.",
  mudarPlano: "Cambia piano",
  cancelar: "Annulla abbonamento",
  cancelarIndisponivel:
    "L'annullamento non è ancora disponibile nel sistema. Contatta il supporto.",
  uso: "Utilizzo del piano",
  membros: "Membri",
  canais: "Canali WhatsApp",
  msgCampanha: "Messaggi di campagna nel mese",
  respostasIA: "Risposte dell'IA nel mese",
  usoDe: "{{usado}} di {{limite}}",
  usoIndisponivel:
    "Impossibile leggere l'utilizzo o il piano non prevede un limite per questa voce.",
  usoSemLimite:
    "Il piano non ha limite per questa voce e il sistema non misura ancora il consumo.",
  notaLimite:
    "Canali WhatsApp al limite. Per collegare un altro numero, cambia piano.",
  faturas: "Fatture",
  dadosFiscais: "Dati fiscali",
  colReferencia: "Riferimento",
  colDetalhe: "Dettagli",
  colVencimento: "Scadenza",
  colValor: "Importo",
  colSituacao: "Stato",
  colNota: "Nota fiscale",
  situacao: {
    paga: "Pagata",
    aberta: "Aperta",
    vencida: "Scaduta"
  },
  nota: {
    numero: "N. {{numero}}",
    emitida: "Nota emessa",
    emissao: "Nota in emissione",
    emissaoDica: "Il comune sta elaborando la nota. Appare qui appena emessa.",
    faltam: "Mancano dati fiscali",
    saiDepois: "Esce dopo il pagamento",
    baixarPdf: "Scarica PDF",
    baixarXml: "Scarica XML"
  },
  fechar: "Chiudi menu",
  pagar: "Paga",
  recibo: "Ricevuta",
  reciboIndisponivel:
    "La ricevuta PDF non è ancora disponibile. La nota fiscale funge da prova.",
  vazio: "Ancora nessuna fattura.",
  carregando: "Caricamento fatture...",
  verMais: "Mostra altre fatture"
};

const id = {
  titulo: "Paket dan tagihan",
  leadEmDia: "Langganan Anda aman. Tagihan berikutnya pada {{data}}.",
  leadVencida: "Ada tagihan jatuh tempo. Bayar agar akses tetap aktif.",
  leadSem: "Pantau paket, penggunaan, dan tagihan Anda.",
  planoAtual: "Paket saat ini",
  renova: "Diperpanjang tiap tanggal {{dia}}",
  semPlano: "Paket tidak dikenali",
  porMes: "per bulan",
  formaPagamento: "Metode pembayaran",
  trocar: "Ganti",
  formaIndisponivel:
    "Sistem belum menyimpan metode pembayaran: dipilih pada setiap tagihan.",
  mudarPlano: "Ganti paket",
  cancelar: "Batalkan langganan",
  cancelarIndisponivel:
    "Pembatalan belum tersedia di sistem. Hubungi dukungan.",
  uso: "Penggunaan paket",
  membros: "Anggota",
  canais: "Kanal WhatsApp",
  msgCampanha: "Pesan kampanye bulan ini",
  respostasIA: "Balasan AI bulan ini",
  usoDe: "{{usado}} dari {{limite}}",
  usoIndisponivel:
    "Penggunaan tidak dapat dibaca atau paket tidak menetapkan batas untuk item ini.",
  usoSemLimite:
    "Paket tidak memiliki batas untuk item ini dan sistem belum mengukur pemakaian.",
  notaLimite:
    "Kanal WhatsApp sudah penuh. Untuk menghubungkan nomor lain, ganti paket.",
  faturas: "Tagihan",
  dadosFiscais: "Data pajak",
  colReferencia: "Referensi",
  colDetalhe: "Rincian",
  colVencimento: "Jatuh tempo",
  colValor: "Jumlah",
  colSituacao: "Status",
  colNota: "Faktur pajak",
  situacao: {
    paga: "Lunas",
    aberta: "Terbuka",
    vencida: "Jatuh tempo"
  },
  nota: {
    numero: "No. {{numero}}",
    emitida: "Faktur terbit",
    emissao: "Faktur diproses",
    emissaoDica:
      "Pemerintah kota sedang memproses faktur. Akan muncul di sini setelah terbit.",
    faltam: "Data pajak belum lengkap",
    saiDepois: "Terbit setelah pembayaran",
    baixarPdf: "Unduh PDF",
    baixarXml: "Unduh XML"
  },
  fechar: "Tutup menu",
  pagar: "Bayar",
  recibo: "Kwitansi",
  reciboIndisponivel:
    "Kwitansi PDF belum tersedia di sistem. Faktur pajak dapat dijadikan bukti.",
  vazio: "Belum ada tagihan.",
  carregando: "Memuat tagihan...",
  verMais: "Lihat tagihan lainnya"
};

export const rebrandFinanceiroMessages = Object.fromEntries(
  Object.entries({ pt, pt_PT, en, es, fr, de, it, id }).map(
    ([language, values]) => [language, { rebrand: { financeiro: values } }]
  )
);
