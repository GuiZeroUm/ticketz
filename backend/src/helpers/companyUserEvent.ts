// Campos lidos pelos listeners de company-X-user no frontend.
type CompanyUserEventSource = {
  id: number;
  name: string;
  email: string;
  profile: string;
  visibleScreens: string[] | null;
  profilePicUrl?: string | null;
  super?: boolean;
  companyId?: number;
  groupAccessIds?: number[] | null;
  queues?: { id: number; name: string; color: string }[];
};

export const companyUserEvent = (user: CompanyUserEventSource) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  profile: user.profile,
  profilePicUrl: user.profilePicUrl,
  super: user.super,
  companyId: user.companyId,
  visibleScreens: user.visibleScreens,
  groupAccessIds: user.groupAccessIds,
  queues: (user.queues || []).map(queue => ({
    id: queue.id,
    name: queue.name,
    color: queue.color
  }))
});
