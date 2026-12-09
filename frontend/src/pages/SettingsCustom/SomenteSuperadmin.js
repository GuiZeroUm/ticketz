import React, { useContext } from "react";
import { Redirect } from "react-router-dom";
import { AuthContext } from "../../context/Auth/AuthContext";

// Mesma checagem das abas de Plataforma em /settings (OnlyForSuperUser):
// so `user.super` entra. Enquanto a sessao carrega, nao decide; depois,
// quem nao e superadmin volta para /settings.
export default function SomenteSuperadmin({ children }) {
  const { user, loading } = useContext(AuthContext);
  if (loading) return null;
  if (!user?.super) return <Redirect to="/settings" />;
  return children;
}
