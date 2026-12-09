// Overlay merged by ./index.js. Textos da tela Filas (namespace "rebrand.filas").
// Mantenha as mesmas chaves em todos os idiomas.

const pt = {
  titulo: "Automação",
  lead: "Filas são os setores que atendem. A ordem abaixo é a ordem do menu que o cliente recebe.",
  nova: "Nova fila",
  subir: "Subir no menu",
  descer: "Descer no menu",
  editar: "Editar fila",
  semSaudacao: "Sem saudação definida",
  atendentes: "Atendentes: {{nomes}}",
  semAtendentes: "Sem atendentes",
  horario: {
    cheia: "{{h}}h",
    minuto: "{{h}}h{{m}}",
    faixa: "{{de}} às {{ate}}",
    varia: "Varia por dia",
    hoje: "Hoje: {{faixa}}",
    hojeFechado: "Hoje: fechada",
    sem: "Sem horário"
  },
  vazio: "Nenhuma fila criada ainda.",
  fallback: {
    titulo: "Se ninguém escolher uma opção",
    texto:
      "Depois de 2 tentativas, a conversa vai para a primeira fila do menu.",
    motivo: "Em breve: o sistema ainda não tem essa regra de tentativas.",
    rotulo: "Enviar para a primeira fila"
  },
  ausencia: {
    titulo: "Mensagem fora do horário",
    texto: "Enviada quando a fila escolhida está fechada.",
    botao: "Editar mensagem",
    semFila: "Crie uma fila primeiro.",
    fila: "Fila",
    mensagem: "Mensagem",
    avisoHorario:
      "Esta mensagem só é enviada quando os horários por fila estão ativados nas configurações.",
    avisoOficial:
      "Na API oficial, a mensagem automática só sai em resposta ao cliente, dentro da janela de 24 horas da Meta.",
    salvar: "Salvar mensagem"
  },
  previa: {
    titulo: "É assim que o cliente vê o menu",
    cliente: "Oi, boa tarde",
    semSaudacao: "A conexão padrão ainda não tem mensagem de saudação.",
    responda: "Responda com o número"
  },
  cancelar: "Cancelar",
  modal: {
    excluir: "Excluir fila",
    lead: "Um setor que atende. Ela entra no fim do menu do cliente.",
    ia: {
      titulo: "A IA responde primeiro",
      texto: "Ela passa para uma pessoa quando não souber.",
      motivo: "Em breve: o sistema ainda não tem essa opção por fila."
    }
  }
};

const pt_PT = {
  titulo: "Automação",
  lead: "As filas são os setores que atendem. A ordem abaixo é a ordem do menu que o cliente recebe.",
  nova: "Nova fila",
  subir: "Subir no menu",
  descer: "Descer no menu",
  editar: "Editar fila",
  semSaudacao: "Sem saudação definida",
  atendentes: "Atendentes: {{nomes}}",
  semAtendentes: "Sem atendentes",
  horario: {
    cheia: "{{h}}h",
    minuto: "{{h}}h{{m}}",
    faixa: "{{de}} às {{ate}}",
    varia: "Varia por dia",
    hoje: "Hoje: {{faixa}}",
    hojeFechado: "Hoje: fechada",
    sem: "Sem horário"
  },
  vazio: "Ainda não há filas criadas.",
  fallback: {
    titulo: "Se ninguém escolher uma opção",
    texto: "Após 2 tentativas, a conversa vai para a primeira fila do menu.",
    motivo: "Brevemente: o sistema ainda não tem esta regra de tentativas.",
    rotulo: "Enviar para a primeira fila"
  },
  ausencia: {
    titulo: "Mensagem fora do horário",
    texto: "Enviada quando a fila escolhida está fechada.",
    botao: "Editar mensagem",
    semFila: "Crie primeiro uma fila.",
    fila: "Fila",
    mensagem: "Mensagem",
    avisoHorario:
      "Esta mensagem só é enviada quando os horários por fila estão ativados nas definições.",
    avisoOficial:
      "Na API oficial, a mensagem automática só sai em resposta ao cliente, dentro da janela de 24 horas da Meta.",
    salvar: "Guardar mensagem"
  },
  previa: {
    titulo: "É assim que o cliente vê o menu",
    cliente: "Olá, boa tarde",
    semSaudacao: "A ligação predefinida ainda não tem mensagem de saudação.",
    responda: "Responda com o número"
  },
  cancelar: "Cancelar",
  modal: {
    excluir: "Eliminar fila",
    lead: "Um setor que atende. Entra no fim do menu do cliente.",
    ia: {
      titulo: "A IA responde primeiro",
      texto: "Passa para uma pessoa quando não souber.",
      motivo: "Brevemente: o sistema ainda não tem esta opção por fila."
    }
  }
};

const en = {
  titulo: "Automation",
  lead: "Queues are the teams that answer. The order below is the order of the menu the customer receives.",
  nova: "New queue",
  subir: "Move up in the menu",
  descer: "Move down in the menu",
  editar: "Edit queue",
  semSaudacao: "No greeting set",
  atendentes: "Agents: {{nomes}}",
  semAtendentes: "No agents",
  horario: {
    cheia: "{{hh}}:00",
    minuto: "{{hh}}:{{m}}",
    faixa: "{{de}} to {{ate}}",
    varia: "Varies by day",
    hoje: "Today: {{faixa}}",
    hojeFechado: "Today: closed",
    sem: "No hours"
  },
  vazio: "No queues created yet.",
  fallback: {
    titulo: "If nobody picks an option",
    texto:
      "After 2 tries, the conversation goes to the first queue in the menu.",
    motivo: "Coming soon: the system doesn't have this retry rule yet.",
    rotulo: "Send to the first queue"
  },
  ausencia: {
    titulo: "Out-of-hours message",
    texto: "Sent when the chosen queue is closed.",
    botao: "Edit message",
    semFila: "Create a queue first.",
    fila: "Queue",
    mensagem: "Message",
    avisoHorario:
      "This message is only sent when per-queue business hours are enabled in settings.",
    avisoOficial:
      "On the official API, the automatic message only goes out as a reply to the customer, inside Meta's 24-hour window.",
    salvar: "Save message"
  },
  previa: {
    titulo: "This is how the customer sees the menu",
    cliente: "Hi, good afternoon",
    semSaudacao: "The default connection has no greeting message yet.",
    responda: "Reply with the number"
  },
  cancelar: "Cancel",
  modal: {
    excluir: "Delete queue",
    lead: "A team that answers. It goes at the end of the customer's menu.",
    ia: {
      titulo: "AI answers first",
      texto: "It hands over to a person when it doesn't know.",
      motivo: "Coming soon: the system doesn't have this per-queue option yet."
    }
  }
};

const es = {
  titulo: "Automatización",
  lead: "Las colas son los equipos que atienden. El orden de abajo es el orden del menú que recibe el cliente.",
  nova: "Nueva cola",
  subir: "Subir en el menú",
  descer: "Bajar en el menú",
  editar: "Editar cola",
  semSaudacao: "Sin saludo definido",
  atendentes: "Agentes: {{nomes}}",
  semAtendentes: "Sin agentes",
  horario: {
    cheia: "{{hh}}:00",
    minuto: "{{hh}}:{{m}}",
    faixa: "{{de}} a {{ate}}",
    varia: "Varía por día",
    hoje: "Hoy: {{faixa}}",
    hojeFechado: "Hoy: cerrada",
    sem: "Sin horario"
  },
  vazio: "Aún no hay colas creadas.",
  fallback: {
    titulo: "Si nadie elige una opción",
    texto: "Tras 2 intentos, la conversación pasa a la primera cola del menú.",
    motivo: "Próximamente: el sistema aún no tiene esta regla de intentos.",
    rotulo: "Enviar a la primera cola"
  },
  ausencia: {
    titulo: "Mensaje fuera de horario",
    texto: "Se envía cuando la cola elegida está cerrada.",
    botao: "Editar mensaje",
    semFila: "Crea una cola primero.",
    fila: "Cola",
    mensagem: "Mensaje",
    avisoHorario:
      "Este mensaje solo se envía cuando los horarios por cola están activados en la configuración.",
    avisoOficial:
      "En la API oficial, el mensaje automático solo sale como respuesta al cliente, dentro de la ventana de 24 horas de Meta.",
    salvar: "Guardar mensaje"
  },
  previa: {
    titulo: "Así ve el cliente el menú",
    cliente: "Hola, buenas tardes",
    semSaudacao: "La conexión predeterminada aún no tiene mensaje de saludo.",
    responda: "Responde con el número"
  },
  cancelar: "Cancelar",
  modal: {
    excluir: "Eliminar cola",
    lead: "Un equipo que atiende. Entra al final del menú del cliente.",
    ia: {
      titulo: "La IA responde primero",
      texto: "Pasa a una persona cuando no sepa.",
      motivo: "Próximamente: el sistema aún no tiene esta opción por cola."
    }
  }
};

const fr = {
  titulo: "Automatisation",
  lead: "Les files sont les équipes qui répondent. L'ordre ci-dessous est l'ordre du menu que reçoit le client.",
  nova: "Nouvelle file",
  subir: "Monter dans le menu",
  descer: "Descendre dans le menu",
  editar: "Modifier la file",
  semSaudacao: "Aucun message d'accueil défini",
  atendentes: "Agents : {{nomes}}",
  semAtendentes: "Aucun agent",
  horario: {
    cheia: "{{h}}h",
    minuto: "{{h}}h{{m}}",
    faixa: "{{de}} à {{ate}}",
    varia: "Varie selon le jour",
    hoje: "Aujourd'hui : {{faixa}}",
    hojeFechado: "Aujourd'hui : fermée",
    sem: "Sans horaires"
  },
  vazio: "Aucune file créée pour l'instant.",
  fallback: {
    titulo: "Si personne ne choisit d'option",
    texto: "Après 2 essais, la conversation va à la première file du menu.",
    motivo: "Bientôt : le système n'a pas encore cette règle d'essais.",
    rotulo: "Envoyer vers la première file"
  },
  ausencia: {
    titulo: "Message hors horaires",
    texto: "Envoyé quand la file choisie est fermée.",
    botao: "Modifier le message",
    semFila: "Créez d'abord une file.",
    fila: "File",
    mensagem: "Message",
    avisoHorario:
      "Ce message n'est envoyé que si les horaires par file sont activés dans les paramètres.",
    avisoOficial:
      "Avec l'API officielle, le message automatique ne part qu'en réponse au client, dans la fenêtre de 24 heures de Meta.",
    salvar: "Enregistrer le message"
  },
  previa: {
    titulo: "Voici comment le client voit le menu",
    cliente: "Bonjour",
    semSaudacao: "La connexion par défaut n'a pas encore de message d'accueil.",
    responda: "Répondez avec le numéro"
  },
  cancelar: "Annuler",
  modal: {
    excluir: "Supprimer la file",
    lead: "Une équipe qui répond. Elle arrive à la fin du menu du client.",
    ia: {
      titulo: "L'IA répond d'abord",
      texto: "Elle passe la main à une personne quand elle ne sait pas.",
      motivo: "Bientôt : le système n'a pas encore cette option par file."
    }
  }
};

const de = {
  titulo: "Automatisierung",
  lead: "Warteschlangen sind die Teams, die antworten. Die Reihenfolge unten ist die Reihenfolge des Menüs, das der Kunde erhält.",
  nova: "Neue Warteschlange",
  subir: "Im Menü nach oben",
  descer: "Im Menü nach unten",
  editar: "Warteschlange bearbeiten",
  semSaudacao: "Keine Begrüßung festgelegt",
  atendentes: "Agenten: {{nomes}}",
  semAtendentes: "Keine Agenten",
  horario: {
    cheia: "{{hh}}:00",
    minuto: "{{hh}}:{{m}}",
    faixa: "{{de}} bis {{ate}}",
    varia: "Je nach Tag verschieden",
    hoje: "Heute: {{faixa}}",
    hojeFechado: "Heute: geschlossen",
    sem: "Keine Zeiten"
  },
  vazio: "Noch keine Warteschlangen angelegt.",
  fallback: {
    titulo: "Wenn niemand eine Option wählt",
    texto:
      "Nach 2 Versuchen geht die Unterhaltung an die erste Warteschlange im Menü.",
    motivo: "Demnächst: Das System hat diese Versuchsregel noch nicht.",
    rotulo: "An die erste Warteschlange senden"
  },
  ausencia: {
    titulo: "Nachricht außerhalb der Zeiten",
    texto: "Wird gesendet, wenn die gewählte Warteschlange geschlossen ist.",
    botao: "Nachricht bearbeiten",
    semFila: "Legen Sie zuerst eine Warteschlange an.",
    fila: "Warteschlange",
    mensagem: "Nachricht",
    avisoHorario:
      "Diese Nachricht wird nur gesendet, wenn die Zeiten pro Warteschlange in den Einstellungen aktiviert sind.",
    avisoOficial:
      "Bei der offiziellen API geht die automatische Nachricht nur als Antwort auf den Kunden raus, innerhalb des 24-Stunden-Fensters von Meta.",
    salvar: "Nachricht speichern"
  },
  previa: {
    titulo: "So sieht der Kunde das Menü",
    cliente: "Hallo, guten Tag",
    semSaudacao: "Die Standardverbindung hat noch keine Begrüßungsnachricht.",
    responda: "Antworten Sie mit der Nummer"
  },
  cancelar: "Abbrechen",
  modal: {
    excluir: "Warteschlange löschen",
    lead: "Ein Team, das antwortet. Es kommt ans Ende des Kundenmenüs.",
    ia: {
      titulo: "KI antwortet zuerst",
      texto: "Sie übergibt an eine Person, wenn sie es nicht weiß.",
      motivo:
        "Demnächst: Das System hat diese Option pro Warteschlange noch nicht."
    }
  }
};

const it = {
  titulo: "Automazione",
  lead: "Le code sono i reparti che rispondono. L'ordine qui sotto è l'ordine del menu che riceve il cliente.",
  nova: "Nuova coda",
  subir: "Su nel menu",
  descer: "Giù nel menu",
  editar: "Modifica coda",
  semSaudacao: "Nessun saluto impostato",
  atendentes: "Operatori: {{nomes}}",
  semAtendentes: "Nessun operatore",
  horario: {
    cheia: "{{hh}}:00",
    minuto: "{{hh}}:{{m}}",
    faixa: "{{de}} - {{ate}}",
    varia: "Varia per giorno",
    hoje: "Oggi: {{faixa}}",
    hojeFechado: "Oggi: chiusa",
    sem: "Nessun orario"
  },
  vazio: "Nessuna coda creata finora.",
  fallback: {
    titulo: "Se nessuno sceglie un'opzione",
    texto: "Dopo 2 tentativi, la conversazione va alla prima coda del menu.",
    motivo: "Presto: il sistema non ha ancora questa regola sui tentativi.",
    rotulo: "Invia alla prima coda"
  },
  ausencia: {
    titulo: "Messaggio fuori orario",
    texto: "Inviato quando la coda scelta è chiusa.",
    botao: "Modifica messaggio",
    semFila: "Crea prima una coda.",
    fila: "Coda",
    mensagem: "Messaggio",
    avisoHorario:
      "Questo messaggio viene inviato solo se gli orari per coda sono attivi nelle impostazioni.",
    avisoOficial:
      "Con l'API ufficiale, il messaggio automatico parte solo in risposta al cliente, entro la finestra di 24 ore di Meta.",
    salvar: "Salva messaggio"
  },
  previa: {
    titulo: "Così il cliente vede il menu",
    cliente: "Ciao, buon pomeriggio",
    semSaudacao:
      "La connessione predefinita non ha ancora un messaggio di saluto.",
    responda: "Rispondi con il numero"
  },
  cancelar: "Annulla",
  modal: {
    excluir: "Elimina coda",
    lead: "Un reparto che risponde. Va in fondo al menu del cliente.",
    ia: {
      titulo: "L'IA risponde per prima",
      texto: "Passa a una persona quando non sa.",
      motivo: "Presto: il sistema non ha ancora questa opzione per coda."
    }
  }
};

const id = {
  titulo: "Otomatisasi",
  lead: "Antrean adalah tim yang melayani. Urutan di bawah adalah urutan menu yang diterima pelanggan.",
  nova: "Antrean baru",
  subir: "Naikkan di menu",
  descer: "Turunkan di menu",
  editar: "Ubah antrean",
  semSaudacao: "Belum ada salam",
  atendentes: "Agen: {{nomes}}",
  semAtendentes: "Tanpa agen",
  horario: {
    cheia: "{{hh}}:00",
    minuto: "{{hh}}:{{m}}",
    faixa: "{{de}} sampai {{ate}}",
    varia: "Berbeda tiap hari",
    hoje: "Hari ini: {{faixa}}",
    hojeFechado: "Hari ini: tutup",
    sem: "Tanpa jam"
  },
  vazio: "Belum ada antrean.",
  fallback: {
    titulo: "Jika tidak ada yang memilih opsi",
    texto: "Setelah 2 percobaan, percakapan masuk ke antrean pertama di menu.",
    motivo: "Segera hadir: sistem belum punya aturan percobaan ini.",
    rotulo: "Kirim ke antrean pertama"
  },
  ausencia: {
    titulo: "Pesan di luar jam",
    texto: "Dikirim saat antrean yang dipilih sedang tutup.",
    botao: "Ubah pesan",
    semFila: "Buat antrean dulu.",
    fila: "Antrean",
    mensagem: "Pesan",
    avisoHorario:
      "Pesan ini hanya dikirim jika jam per antrean diaktifkan di pengaturan.",
    avisoOficial:
      "Pada API resmi, pesan otomatis hanya keluar sebagai balasan ke pelanggan, dalam jendela 24 jam Meta.",
    salvar: "Simpan pesan"
  },
  previa: {
    titulo: "Beginilah pelanggan melihat menu",
    cliente: "Halo, selamat sore",
    semSaudacao: "Koneksi bawaan belum punya pesan salam.",
    responda: "Balas dengan nomor"
  },
  cancelar: "Batal",
  modal: {
    excluir: "Hapus antrean",
    lead: "Tim yang melayani. Masuk di akhir menu pelanggan.",
    ia: {
      titulo: "AI menjawab lebih dulu",
      texto: "Diteruskan ke orang jika AI tidak tahu.",
      motivo: "Segera hadir: sistem belum punya opsi ini per antrean."
    }
  }
};

// Chaves da F3-B (janela de fila e mensagem fora do horário no r-dialog).
const extras = {
  pt: {
    modal: { criar: "Criar fila", salvar: "Salvar fila" },
    ausencia: {
      guardar: "Guardar a conversa na fila",
      guardarDica: "Ela aparece para a equipe quando o expediente começar.",
      salva: "Mensagem salva."
    }
  },
  pt_PT: {
    modal: { criar: "Criar fila", salvar: "Guardar fila" },
    ausencia: {
      guardar: "Guardar a conversa na fila",
      guardarDica: "Aparece à equipa quando o expediente começar.",
      salva: "Mensagem guardada."
    }
  },
  en: {
    modal: { criar: "Create queue", salvar: "Save queue" },
    ausencia: {
      guardar: "Keep the conversation in the queue",
      guardarDica: "It shows up for the team when business hours start.",
      salva: "Message saved."
    }
  },
  es: {
    modal: { criar: "Crear cola", salvar: "Guardar cola" },
    ausencia: {
      guardar: "Guardar la conversación en la cola",
      guardarDica: "Aparece para el equipo cuando empiece el horario.",
      salva: "Mensaje guardado."
    }
  },
  fr: {
    modal: { criar: "Créer la file", salvar: "Enregistrer la file" },
    ausencia: {
      guardar: "Garder la conversation dans la file",
      guardarDica: "Elle apparaît pour l'équipe à l'ouverture.",
      salva: "Message enregistré."
    }
  },
  de: {
    modal: {
      criar: "Warteschlange erstellen",
      salvar: "Warteschlange speichern"
    },
    ausencia: {
      guardar: "Unterhaltung in der Warteschlange behalten",
      guardarDica:
        "Sie erscheint für das Team, sobald die Arbeitszeit beginnt.",
      salva: "Nachricht gespeichert."
    }
  },
  it: {
    modal: { criar: "Crea coda", salvar: "Salva coda" },
    ausencia: {
      guardar: "Tieni la conversazione nella coda",
      guardarDica: "Compare al team quando inizia l'orario di lavoro.",
      salva: "Messaggio salvato."
    }
  },
  id: {
    modal: { criar: "Buat antrean", salvar: "Simpan antrean" },
    ausencia: {
      guardar: "Simpan percakapan di antrean",
      guardarDica: "Muncul untuk tim saat jam kerja dimulai.",
      salva: "Pesan disimpan."
    }
  }
};

const juntar = (base, extra) => {
  const r = { ...base };
  Object.entries(extra || {}).forEach(([k, v]) => {
    r[k] =
      v && typeof v === "object" && !Array.isArray(v)
        ? juntar(r[k] || {}, v)
        : v;
  });
  return r;
};

export const rebrandFilasMessages = Object.fromEntries(
  Object.entries({ pt, pt_PT, en, es, fr, de, it, id }).map(
    ([language, values]) => [
      language,
      { rebrand: { filas: juntar(values, extras[language]) } }
    ]
  )
);
