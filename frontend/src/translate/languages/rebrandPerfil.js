// Overlay merged by ./index.js. Textos da janela Meu perfil (rebrand #314, F5,
// namespace "rebrand.perfil"). Mantenha as mesmas chaves em todos os idiomas.

const pt = {
  titulo: "Meu perfil",
  lead: "Como a equipe e os clientes veem você.",
  fechar: "Fechar",
  trocarFoto: "Trocar foto",
  removerFoto: "Remover foto",
  papeis: {
    admin: "Administrador",
    supervisor: "Supervisor",
    user: "Atendente"
  },
  desdeMotivo:
    "O sistema ainda não informa desde quando você faz parte da equipe.",
  nome: "Nome",
  email: "E-mail",
  senha: "Senha",
  senhaDica: "Defina uma nova senha quando quiser.",
  trocarSenha: "Trocar senha",
  senhaLead: "Escolha uma senha nova para a sua conta.",
  senhaAtual: "Senha atual",
  senhaAtualMotivo:
    "Indisponível: o sistema ainda não confere a senha atual nem encerra as sessões nos outros aparelhos.",
  senhaNova: "Nova senha",
  senhaNovaDica: "Pelo menos 8 caracteres, com letras e números.",
  senhaRepita: "Repita a nova senha",
  senhaSalvar: "Salvar nova senha",
  senhaInvalida:
    "A senha precisa ter pelo menos 8 caracteres, com letras e números.",
  senhaDiferente: "As senhas não são iguais.",
  aparencia: "Aparência",
  claro: "Claro",
  escuro: "Escuro",
  som: "Som quando chegar mensagem",
  somNota: "Vale a partir da próxima vez que a página for aberta.",
  navegador: "Aviso no navegador",
  navegadorMotivo: "Este navegador não permite avisos.",
  navegadorNegado: "Os avisos estão bloqueados neste navegador.",
  ausente: "Ficar ausente depois de 10 minutos parado",
  ausenteMotivo:
    "Indisponível: o sistema ainda não tem status de ausência automática.",
  sair: "Sair da conta",
  cancelar: "Cancelar",
  salvar: "Salvar",
  salvando: "Salvando..."
};

const pt_PT = {
  ...pt,
  senha: "Palavra-passe",
  senhaDica: "Defina uma nova palavra-passe quando quiser.",
  trocarSenha: "Alterar palavra-passe",
  senhaLead: "Escolha uma nova palavra-passe para a sua conta.",
  senhaAtual: "Palavra-passe atual",
  senhaAtualMotivo:
    "Indisponível: o sistema ainda não confere a palavra-passe atual nem termina as sessões nos outros dispositivos.",
  senhaNova: "Nova palavra-passe",
  senhaNovaDica: "Pelo menos 8 caracteres, com letras e números.",
  senhaRepita: "Repita a nova palavra-passe",
  senhaSalvar: "Guardar nova palavra-passe",
  senhaInvalida:
    "A palavra-passe tem de ter pelo menos 8 caracteres, com letras e números.",
  senhaDiferente: "As palavras-passe não são iguais.",
  trocarFoto: "Alterar foto",
  navegador: "Aviso no navegador",
  salvar: "Guardar",
  salvando: "A guardar..."
};

const en = {
  titulo: "My profile",
  lead: "How your team and customers see you.",
  fechar: "Close",
  trocarFoto: "Change photo",
  removerFoto: "Remove photo",
  papeis: { admin: "Administrator", supervisor: "Supervisor", user: "Agent" },
  desdeMotivo:
    "The system does not report since when you have been on the team.",
  nome: "Name",
  email: "Email",
  senha: "Password",
  senhaDica: "Set a new password whenever you want.",
  trocarSenha: "Change password",
  senhaLead: "Choose a new password for your account.",
  senhaAtual: "Current password",
  senhaAtualMotivo:
    "Unavailable: the system does not check the current password or sign out other devices yet.",
  senhaNova: "New password",
  senhaNovaDica: "At least 8 characters, with letters and numbers.",
  senhaRepita: "Repeat the new password",
  senhaSalvar: "Save new password",
  senhaInvalida:
    "The password needs at least 8 characters, with letters and numbers.",
  senhaDiferente: "The passwords do not match.",
  aparencia: "Appearance",
  claro: "Light",
  escuro: "Dark",
  som: "Sound when a message arrives",
  somNota: "Applies the next time the page is opened.",
  navegador: "Browser notifications",
  navegadorMotivo: "This browser does not allow notifications.",
  navegadorNegado: "Notifications are blocked in this browser.",
  ausente: "Go away after 10 minutes idle",
  ausenteMotivo: "Unavailable: the system has no automatic away status yet.",
  sair: "Sign out",
  cancelar: "Cancel",
  salvar: "Save",
  salvando: "Saving..."
};

const es = {
  titulo: "Mi perfil",
  lead: "Cómo te ven el equipo y los clientes.",
  fechar: "Cerrar",
  trocarFoto: "Cambiar foto",
  removerFoto: "Quitar foto",
  papeis: { admin: "Administrador", supervisor: "Supervisor", user: "Agente" },
  desdeMotivo:
    "El sistema aún no informa desde cuándo formas parte del equipo.",
  nome: "Nombre",
  email: "Correo",
  senha: "Contraseña",
  senhaDica: "Define una contraseña nueva cuando quieras.",
  trocarSenha: "Cambiar contraseña",
  senhaLead: "Elige una contraseña nueva para tu cuenta.",
  senhaAtual: "Contraseña actual",
  senhaAtualMotivo:
    "No disponible: el sistema aún no verifica la contraseña actual ni cierra las sesiones en otros dispositivos.",
  senhaNova: "Contraseña nueva",
  senhaNovaDica: "Al menos 8 caracteres, con letras y números.",
  senhaRepita: "Repite la contraseña nueva",
  senhaSalvar: "Guardar contraseña nueva",
  senhaInvalida:
    "La contraseña necesita al menos 8 caracteres, con letras y números.",
  senhaDiferente: "Las contraseñas no coinciden.",
  aparencia: "Apariencia",
  claro: "Claro",
  escuro: "Oscuro",
  som: "Sonido al llegar un mensaje",
  somNota: "Se aplica la próxima vez que se abra la página.",
  navegador: "Aviso en el navegador",
  navegadorMotivo: "Este navegador no permite avisos.",
  navegadorNegado: "Los avisos están bloqueados en este navegador.",
  ausente: "Quedar ausente tras 10 minutos de inactividad",
  ausenteMotivo:
    "No disponible: el sistema aún no tiene estado de ausencia automática.",
  sair: "Cerrar sesión",
  cancelar: "Cancelar",
  salvar: "Guardar",
  salvando: "Guardando..."
};

const fr = {
  titulo: "Mon profil",
  lead: "Comment l'équipe et les clients vous voient.",
  fechar: "Fermer",
  trocarFoto: "Changer la photo",
  removerFoto: "Supprimer la photo",
  papeis: { admin: "Administrateur", supervisor: "Superviseur", user: "Agent" },
  desdeMotivo:
    "Le système n'indique pas encore depuis quand vous faites partie de l'équipe.",
  nome: "Nom",
  email: "E-mail",
  senha: "Mot de passe",
  senhaDica: "Définissez un nouveau mot de passe quand vous voulez.",
  trocarSenha: "Changer le mot de passe",
  senhaLead: "Choisissez un nouveau mot de passe pour votre compte.",
  senhaAtual: "Mot de passe actuel",
  senhaAtualMotivo:
    "Indisponible : le système ne vérifie pas encore le mot de passe actuel et ne déconnecte pas les autres appareils.",
  senhaNova: "Nouveau mot de passe",
  senhaNovaDica: "Au moins 8 caractères, avec des lettres et des chiffres.",
  senhaRepita: "Répétez le nouveau mot de passe",
  senhaSalvar: "Enregistrer le nouveau mot de passe",
  senhaInvalida:
    "Le mot de passe doit avoir au moins 8 caractères, avec des lettres et des chiffres.",
  senhaDiferente: "Les mots de passe ne correspondent pas.",
  aparencia: "Apparence",
  claro: "Clair",
  escuro: "Sombre",
  som: "Son à l'arrivée d'un message",
  somNota: "S'applique à la prochaine ouverture de la page.",
  navegador: "Alerte dans le navigateur",
  navegadorMotivo: "Ce navigateur n'autorise pas les alertes.",
  navegadorNegado: "Les alertes sont bloquées dans ce navigateur.",
  ausente: "Passer absent après 10 minutes d'inactivité",
  ausenteMotivo:
    "Indisponible : le système n'a pas encore de statut d'absence automatique.",
  sair: "Se déconnecter",
  cancelar: "Annuler",
  salvar: "Enregistrer",
  salvando: "Enregistrement..."
};

const de = {
  titulo: "Mein Profil",
  lead: "So sehen Team und Kunden Sie.",
  fechar: "Schließen",
  trocarFoto: "Foto ändern",
  removerFoto: "Foto entfernen",
  papeis: { admin: "Administrator", supervisor: "Supervisor", user: "Agent" },
  desdeMotivo: "Das System meldet noch nicht, seit wann Sie zum Team gehören.",
  nome: "Name",
  email: "E-Mail",
  senha: "Passwort",
  senhaDica: "Legen Sie jederzeit ein neues Passwort fest.",
  trocarSenha: "Passwort ändern",
  senhaLead: "Wählen Sie ein neues Passwort für Ihr Konto.",
  senhaAtual: "Aktuelles Passwort",
  senhaAtualMotivo:
    "Nicht verfügbar: Das System prüft noch nicht das aktuelle Passwort und meldet andere Geräte nicht ab.",
  senhaNova: "Neues Passwort",
  senhaNovaDica: "Mindestens 8 Zeichen, mit Buchstaben und Zahlen.",
  senhaRepita: "Neues Passwort wiederholen",
  senhaSalvar: "Neues Passwort speichern",
  senhaInvalida:
    "Das Passwort braucht mindestens 8 Zeichen, mit Buchstaben und Zahlen.",
  senhaDiferente: "Die Passwörter stimmen nicht überein.",
  aparencia: "Darstellung",
  claro: "Hell",
  escuro: "Dunkel",
  som: "Ton bei neuer Nachricht",
  somNota: "Gilt ab dem nächsten Öffnen der Seite.",
  navegador: "Browser-Hinweis",
  navegadorMotivo: "Dieser Browser erlaubt keine Hinweise.",
  navegadorNegado: "Hinweise sind in diesem Browser blockiert.",
  ausente: "Nach 10 Minuten Inaktivität abwesend",
  ausenteMotivo:
    "Nicht verfügbar: Das System hat noch keinen automatischen Abwesenheitsstatus.",
  sair: "Abmelden",
  cancelar: "Abbrechen",
  salvar: "Speichern",
  salvando: "Wird gespeichert..."
};

const it = {
  titulo: "Il mio profilo",
  lead: "Come ti vedono il team e i clienti.",
  fechar: "Chiudi",
  trocarFoto: "Cambia foto",
  removerFoto: "Rimuovi foto",
  papeis: {
    admin: "Amministratore",
    supervisor: "Supervisore",
    user: "Operatore"
  },
  desdeMotivo: "Il sistema non indica ancora da quando fai parte del team.",
  nome: "Nome",
  email: "E-mail",
  senha: "Password",
  senhaDica: "Imposta una nuova password quando vuoi.",
  trocarSenha: "Cambia password",
  senhaLead: "Scegli una nuova password per il tuo account.",
  senhaAtual: "Password attuale",
  senhaAtualMotivo:
    "Non disponibile: il sistema non verifica ancora la password attuale né disconnette gli altri dispositivi.",
  senhaNova: "Nuova password",
  senhaNovaDica: "Almeno 8 caratteri, con lettere e numeri.",
  senhaRepita: "Ripeti la nuova password",
  senhaSalvar: "Salva nuova password",
  senhaInvalida:
    "La password deve avere almeno 8 caratteri, con lettere e numeri.",
  senhaDiferente: "Le password non coincidono.",
  aparencia: "Aspetto",
  claro: "Chiaro",
  escuro: "Scuro",
  som: "Suono all'arrivo di un messaggio",
  somNota: "Vale dalla prossima apertura della pagina.",
  navegador: "Avviso nel browser",
  navegadorMotivo: "Questo browser non consente gli avvisi.",
  navegadorNegado: "Gli avvisi sono bloccati in questo browser.",
  ausente: "Risulta assente dopo 10 minuti di inattività",
  ausenteMotivo:
    "Non disponibile: il sistema non ha ancora lo stato di assenza automatica.",
  sair: "Esci dall'account",
  cancelar: "Annulla",
  salvar: "Salva",
  salvando: "Salvataggio..."
};

const id = {
  titulo: "Profil saya",
  lead: "Bagaimana tim dan pelanggan melihat Anda.",
  fechar: "Tutup",
  trocarFoto: "Ganti foto",
  removerFoto: "Hapus foto",
  papeis: { admin: "Administrator", supervisor: "Supervisor", user: "Agen" },
  desdeMotivo: "Sistem belum melaporkan sejak kapan Anda ada di tim.",
  nome: "Nama",
  email: "Email",
  senha: "Kata sandi",
  senhaDica: "Atur kata sandi baru kapan saja.",
  trocarSenha: "Ganti kata sandi",
  senhaLead: "Pilih kata sandi baru untuk akun Anda.",
  senhaAtual: "Kata sandi saat ini",
  senhaAtualMotivo:
    "Tidak tersedia: sistem belum memeriksa kata sandi saat ini atau mengeluarkan perangkat lain.",
  senhaNova: "Kata sandi baru",
  senhaNovaDica: "Minimal 8 karakter, dengan huruf dan angka.",
  senhaRepita: "Ulangi kata sandi baru",
  senhaSalvar: "Simpan kata sandi baru",
  senhaInvalida: "Kata sandi minimal 8 karakter, dengan huruf dan angka.",
  senhaDiferente: "Kata sandi tidak sama.",
  aparencia: "Tampilan",
  claro: "Terang",
  escuro: "Gelap",
  som: "Suara saat pesan masuk",
  somNota: "Berlaku saat halaman dibuka berikutnya.",
  navegador: "Pemberitahuan di browser",
  navegadorMotivo: "Browser ini tidak mengizinkan pemberitahuan.",
  navegadorNegado: "Pemberitahuan diblokir di browser ini.",
  ausente: "Jadi tidak aktif setelah 10 menit diam",
  ausenteMotivo:
    "Tidak tersedia: sistem belum punya status tidak aktif otomatis.",
  sair: "Keluar dari akun",
  cancelar: "Batal",
  salvar: "Simpan",
  salvando: "Menyimpan..."
};

export const rebrandPerfilMessages = Object.fromEntries(
  Object.entries({ pt, pt_PT, en, es, fr, de, it, id }).map(
    ([language, values]) => [language, { rebrand: { perfil: values } }]
  )
);
