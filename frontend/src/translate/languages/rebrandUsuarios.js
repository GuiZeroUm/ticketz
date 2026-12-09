// Overlay merged by ./index.js. Textos da tela Membros (rebrand #314, F5,
// namespace "rebrand.usuarios"). Mantenha as mesmas chaves em todos os idiomas.

const pt = {
  titulo: "Membros",
  resumo: "{{used}} de {{limit}} lugares do plano em uso.",
  resumoSemLimite: "{{used}} membros na equipe.",
  convidar: "Convidar membro",
  buscar: "Buscar por nome ou e-mail",
  papel: "Papel",
  filtroTodos: "Todos",
  filtroGestao: "Gestão",
  filtroAtendentes: "Atendentes",
  fila: "Fila",
  todasFilas: "Todas as filas",
  lugares: "Lugares do plano",
  lugaresDe: "{{used}} de {{limit}}",
  lugaresSemLimite:
    "O limite de lugares do plano não está disponível nesta tela.",
  pessoa: "Pessoa",
  filas: "Filas",
  ultimaAtividade: "Última atividade",
  ultimaAtividadeMotivo:
    "O sistema ainda não informa a última atividade de cada membro.",
  presencaMotivo: "O sistema ainda não informa quem está online agora.",
  editar: "Editar membro",
  maisAcoes: "Mais ações",
  editarPapel: "Editar papel e filas",
  excluir: "Excluir membro",
  enviarSenha: "Enviar link para trocar a senha",
  enviarSenhaMotivo:
    "Indisponível: o sistema ainda não envia convites nem links de senha por e-mail.",
  reenviarConvite: "Reenviar convite",
  desativar: "Desativar acesso",
  desativarMotivo:
    "Indisponível: o sistema ainda não permite desativar o acesso sem excluir o membro.",
  papeis: {
    admin: "Administrador",
    supervisor: "Supervisor",
    user: "Atendente"
  },
  carregarMais: "Carregar mais"
};

const pt_PT = {
  ...pt,
  resumo: "{{used}} de {{limit}} lugares do plano em utilização.",
  resumoSemLimite: "{{used}} membros na equipa.",
  buscar: "Pesquisar por nome ou e-mail",
  filtroGestao: "Gestão",
  todasFilas: "Todas as filas",
  lugaresSemLimite:
    "O limite de lugares do plano não está disponível neste ecrã.",
  ultimaAtividadeMotivo:
    "O sistema ainda não informa a última atividade de cada membro.",
  enviarSenha: "Enviar ligação para alterar a palavra-passe",
  enviarSenhaMotivo:
    "Indisponível: o sistema ainda não envia convites nem ligações de palavra-passe por e-mail.",
  desativarMotivo:
    "Indisponível: o sistema ainda não permite desativar o acesso sem eliminar o membro.",
  excluir: "Eliminar membro",
  carregarMais: "Carregar mais"
};

const en = {
  titulo: "Members",
  resumo: "{{used}} of {{limit}} plan seats in use.",
  resumoSemLimite: "{{used}} members on the team.",
  convidar: "Invite member",
  buscar: "Search by name or email",
  papel: "Role",
  filtroTodos: "All",
  filtroGestao: "Management",
  filtroAtendentes: "Agents",
  fila: "Queue",
  todasFilas: "All queues",
  lugares: "Plan seats",
  lugaresDe: "{{used}} of {{limit}}",
  lugaresSemLimite: "The plan seat limit is not available on this screen.",
  pessoa: "Person",
  filas: "Queues",
  ultimaAtividade: "Last activity",
  ultimaAtividadeMotivo:
    "The system does not report each member's last activity yet.",
  presencaMotivo: "The system does not report who is online yet.",
  editar: "Edit member",
  maisAcoes: "More actions",
  editarPapel: "Edit role and queues",
  excluir: "Delete member",
  enviarSenha: "Send password reset link",
  enviarSenhaMotivo:
    "Unavailable: the system does not send invitations or password links by email yet.",
  reenviarConvite: "Resend invitation",
  desativar: "Disable access",
  desativarMotivo:
    "Unavailable: the system cannot disable access without deleting the member yet.",
  papeis: { admin: "Administrator", supervisor: "Supervisor", user: "Agent" },
  carregarMais: "Load more"
};

const es = {
  titulo: "Miembros",
  resumo: "{{used}} de {{limit}} lugares del plan en uso.",
  resumoSemLimite: "{{used}} miembros en el equipo.",
  convidar: "Invitar miembro",
  buscar: "Buscar por nombre o correo",
  papel: "Rol",
  filtroTodos: "Todos",
  filtroGestao: "Gestión",
  filtroAtendentes: "Agentes",
  fila: "Cola",
  todasFilas: "Todas las colas",
  lugares: "Lugares del plan",
  lugaresDe: "{{used}} de {{limit}}",
  lugaresSemLimite:
    "El límite de lugares del plan no está disponible en esta pantalla.",
  pessoa: "Persona",
  filas: "Colas",
  ultimaAtividade: "Última actividad",
  ultimaAtividadeMotivo:
    "El sistema aún no informa la última actividad de cada miembro.",
  presencaMotivo: "El sistema aún no informa quién está en línea.",
  editar: "Editar miembro",
  maisAcoes: "Más acciones",
  editarPapel: "Editar rol y colas",
  excluir: "Eliminar miembro",
  enviarSenha: "Enviar enlace para cambiar la contraseña",
  enviarSenhaMotivo:
    "No disponible: el sistema aún no envía invitaciones ni enlaces de contraseña por correo.",
  reenviarConvite: "Reenviar invitación",
  desativar: "Desactivar acceso",
  desativarMotivo:
    "No disponible: el sistema aún no permite desactivar el acceso sin eliminar al miembro.",
  papeis: { admin: "Administrador", supervisor: "Supervisor", user: "Agente" },
  carregarMais: "Cargar más"
};

const fr = {
  titulo: "Membres",
  resumo: "{{used}} sur {{limit}} places du forfait utilisées.",
  resumoSemLimite: "{{used}} membres dans l'équipe.",
  convidar: "Inviter un membre",
  buscar: "Rechercher par nom ou e-mail",
  papel: "Rôle",
  filtroTodos: "Tous",
  filtroGestao: "Gestion",
  filtroAtendentes: "Agents",
  fila: "File",
  todasFilas: "Toutes les files",
  lugares: "Places du forfait",
  lugaresDe: "{{used}} sur {{limit}}",
  lugaresSemLimite:
    "La limite de places du forfait n'est pas disponible sur cet écran.",
  pessoa: "Personne",
  filas: "Files",
  ultimaAtividade: "Dernière activité",
  ultimaAtividadeMotivo:
    "Le système n'indique pas encore la dernière activité de chaque membre.",
  presencaMotivo: "Le système n'indique pas encore qui est en ligne.",
  editar: "Modifier le membre",
  maisAcoes: "Plus d'actions",
  editarPapel: "Modifier le rôle et les files",
  excluir: "Supprimer le membre",
  enviarSenha: "Envoyer un lien pour changer le mot de passe",
  enviarSenhaMotivo:
    "Indisponible : le système n'envoie pas encore d'invitations ni de liens de mot de passe par e-mail.",
  reenviarConvite: "Renvoyer l'invitation",
  desativar: "Désactiver l'accès",
  desativarMotivo:
    "Indisponible : le système ne permet pas encore de désactiver l'accès sans supprimer le membre.",
  papeis: { admin: "Administrateur", supervisor: "Superviseur", user: "Agent" },
  carregarMais: "Charger plus"
};

const de = {
  titulo: "Mitglieder",
  resumo: "{{used}} von {{limit}} Tarifplätzen belegt.",
  resumoSemLimite: "{{used}} Mitglieder im Team.",
  convidar: "Mitglied einladen",
  buscar: "Nach Name oder E-Mail suchen",
  papel: "Rolle",
  filtroTodos: "Alle",
  filtroGestao: "Leitung",
  filtroAtendentes: "Agenten",
  fila: "Warteschlange",
  todasFilas: "Alle Warteschlangen",
  lugares: "Tarifplätze",
  lugaresDe: "{{used}} von {{limit}}",
  lugaresSemLimite:
    "Das Platzlimit des Tarifs ist auf diesem Bildschirm nicht verfügbar.",
  pessoa: "Person",
  filas: "Warteschlangen",
  ultimaAtividade: "Letzte Aktivität",
  ultimaAtividadeMotivo:
    "Das System meldet noch nicht die letzte Aktivität jedes Mitglieds.",
  presencaMotivo: "Das System meldet noch nicht, wer online ist.",
  editar: "Mitglied bearbeiten",
  maisAcoes: "Weitere Aktionen",
  editarPapel: "Rolle und Warteschlangen bearbeiten",
  excluir: "Mitglied löschen",
  enviarSenha: "Link zum Ändern des Passworts senden",
  enviarSenhaMotivo:
    "Nicht verfügbar: Das System sendet noch keine Einladungen oder Passwort-Links per E-Mail.",
  reenviarConvite: "Einladung erneut senden",
  desativar: "Zugang deaktivieren",
  desativarMotivo:
    "Nicht verfügbar: Das System kann den Zugang noch nicht deaktivieren, ohne das Mitglied zu löschen.",
  papeis: { admin: "Administrator", supervisor: "Supervisor", user: "Agent" },
  carregarMais: "Mehr laden"
};

const it = {
  titulo: "Membri",
  resumo: "{{used}} di {{limit}} posti del piano in uso.",
  resumoSemLimite: "{{used}} membri nel team.",
  convidar: "Invita membro",
  buscar: "Cerca per nome o e-mail",
  papel: "Ruolo",
  filtroTodos: "Tutti",
  filtroGestao: "Gestione",
  filtroAtendentes: "Operatori",
  fila: "Coda",
  todasFilas: "Tutte le code",
  lugares: "Posti del piano",
  lugaresDe: "{{used}} di {{limit}}",
  lugaresSemLimite:
    "Il limite di posti del piano non è disponibile in questa schermata.",
  pessoa: "Persona",
  filas: "Code",
  ultimaAtividade: "Ultima attività",
  ultimaAtividadeMotivo:
    "Il sistema non indica ancora l'ultima attività di ogni membro.",
  presencaMotivo: "Il sistema non indica ancora chi è online.",
  editar: "Modifica membro",
  maisAcoes: "Altre azioni",
  editarPapel: "Modifica ruolo e code",
  excluir: "Elimina membro",
  enviarSenha: "Invia link per cambiare la password",
  enviarSenhaMotivo:
    "Non disponibile: il sistema non invia ancora inviti né link per la password via e-mail.",
  reenviarConvite: "Reinvia invito",
  desativar: "Disattiva accesso",
  desativarMotivo:
    "Non disponibile: il sistema non può ancora disattivare l'accesso senza eliminare il membro.",
  papeis: {
    admin: "Amministratore",
    supervisor: "Supervisore",
    user: "Operatore"
  },
  carregarMais: "Carica altri"
};

const id = {
  titulo: "Anggota",
  resumo: "{{used}} dari {{limit}} kursi paket terpakai.",
  resumoSemLimite: "{{used}} anggota di tim.",
  convidar: "Undang anggota",
  buscar: "Cari berdasarkan nama atau email",
  papel: "Peran",
  filtroTodos: "Semua",
  filtroGestao: "Manajemen",
  filtroAtendentes: "Agen",
  fila: "Antrean",
  todasFilas: "Semua antrean",
  lugares: "Kursi paket",
  lugaresDe: "{{used}} dari {{limit}}",
  lugaresSemLimite: "Batas kursi paket tidak tersedia di layar ini.",
  pessoa: "Orang",
  filas: "Antrean",
  ultimaAtividade: "Aktivitas terakhir",
  ultimaAtividadeMotivo:
    "Sistem belum melaporkan aktivitas terakhir setiap anggota.",
  presencaMotivo: "Sistem belum melaporkan siapa yang sedang online.",
  editar: "Edit anggota",
  maisAcoes: "Tindakan lain",
  editarPapel: "Edit peran dan antrean",
  excluir: "Hapus anggota",
  enviarSenha: "Kirim tautan ganti kata sandi",
  enviarSenhaMotivo:
    "Tidak tersedia: sistem belum mengirim undangan atau tautan kata sandi lewat email.",
  reenviarConvite: "Kirim ulang undangan",
  desativar: "Nonaktifkan akses",
  desativarMotivo:
    "Tidak tersedia: sistem belum bisa menonaktifkan akses tanpa menghapus anggota.",
  papeis: { admin: "Administrator", supervisor: "Supervisor", user: "Agen" },
  carregarMais: "Muat lebih banyak"
};

export const rebrandUsuariosMessages = Object.fromEntries(
  Object.entries({ pt, pt_PT, en, es, fr, de, it, id }).map(
    ([language, values]) => [language, { rebrand: { usuarios: values } }]
  )
);
