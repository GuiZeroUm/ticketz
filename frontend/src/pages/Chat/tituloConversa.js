// Conversas 1:1 (directKey) mostram o nome do outro participante; grupos
// mantem o titulo salvo.
export const tituloConversa = (chat, usuarioId) => {
  if (!chat) return "";
  if (!chat.directKey) return chat.title;
  const outro = chat.users?.find(
    membro => Number(membro.userId) !== Number(usuarioId)
  )?.user;
  return outro?.name || chat.title;
};
