// Contatos (ReContatos, rebrand #314). Estrutura e classes do design
// (.r-page/.r-head/.r-tabs/.r-toolbar/.r-table/.r-foot/.r-float). As abas de
// seção Contatos/Etiquetas/Listas ficam abaixo do cabeçalho, como no design
// (layout/AbasSecao.js com naPagina).
// Só usa APIs que já existem; o que depende de backend ou não existe no
// modo da empresa fica visível, desabilitado e com o motivo no tooltip.
import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import Tooltip from "@material-ui/core/Tooltip";
import {
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select
} from "@material-ui/core";
import {
  Upload,
  Plus,
  Search,
  Tag,
  ListFilter,
  List,
  Megaphone,
  Download,
  X,
  Pencil,
  MessageCircle,
  Trash2,
  Info
} from "lucide-react";

import api from "../../services/api";
import toastError from "../../errors/toastError";
import { i18n } from "../../translate/i18n";
import { AuthContext } from "../../context/Auth/AuthContext";
import { SocketContext } from "../../context/Socket/SocketContext";
import { isOfficialApiConnection } from "../../helpers/officialApiRestriction";
import useSettings from "../../hooks/useSettings";
import ContactModal from "../../components/ContactModal";
import ConfirmationModal from "../../components/ConfirmationModal/";
import AbasSecao from "../../layout/AbasSecao";
import StardewEmblem from "../../components/StardewEmblem";
import TabelaContatos from "./TabelaContatos";
import MenuContatos from "./MenuContatos";
import JanelaContatos from "./JanelaContatos";
import { t, formatarNumero, empresaOficial } from "./contatosDados";
import "./contatos.css";

// Exporta os selecionados (função que já existia na barra de seleção).
function exportarSelecionados(contatos) {
  // papaparse carregado sob demanda, como antes.
  import("papaparse").then(({ default: Papa }) => {
    const csv = Papa.unparse(
      contatos.map(contato => ({
        nome: contato.name,
        telefone: contato.number,
        email: contato.email || "",
        apelido: contato.nickname || ""
      })),
      { escapeFormulae: true }
    );
    const url = URL.createObjectURL(
      new Blob(["﻿", csv], { type: "text/csv;charset=utf-8;" })
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "contatos-selecionados.csv";
    link.click();
    URL.revokeObjectURL(url);
  });
}

// Botão desabilitado com o motivo no tooltip.
const ComMotivo = ({ motivo, children }) =>
  motivo ? (
    <Tooltip title={motivo} arrow>
      <span className="ct-tip">{children}</span>
    </Tooltip>
  ) : (
    children
  );

const Contacts = () => {
  const history = useHistory();
  const { user } = useContext(AuthContext);
  const socketManager = useContext(SocketContext);
  const { getSetting } = useSettings();
  const administrador = user?.profile === "admin";
  const idioma = i18n.language;

  const [loading, setLoading] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [searchParam, setSearchParam] = useState("");
  const [tipo, setTipo] = useState("p");
  const [contacts, setContacts] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [total, setTotal] = useState(0);
  const [contagens, setContagens] = useState(null);
  const [atualizacao, setAtualizacao] = useState(0);
  const [selecao, setSelecao] = useState({});

  const [selectedContactId, setSelectedContactId] = useState(null);
  const [contactModalOpen, setContactModalOpen] = useState(false);

  const [connections, setConnections] = useState([]);
  const [importConnectionId, setImportConnectionId] = useState("");
  const [importConfirmOpen, setImportConfirmOpen] = useState(false);

  const [tagsMode, setTagsMode] = useState("ticket");
  const [etiquetas, setEtiquetas] = useState([]);
  const [listas, setListas] = useState(null);

  const [menu, setMenu] = useState(null);
  const [janela, setJanela] = useState(null);
  const [arquivo, setArquivo] = useState(null);
  const [arrastando, setArrastando] = useState(false);
  const [listaEscolhida, setListaEscolhida] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const entradaArquivo = useRef(null);

  const oficial = empresaOficial(connections, isOfficialApiConnection);
  const temConexaoNaoOficial = connections.some(
    c => c.channel === "whatsapp" && !isOfficialApiConnection(c)
  );
  const etiquetasPorContato = ["contact", "both"].includes(tagsMode);

  useEffect(() => {
    api
      .get("/whatsapp")
      .then(({ data }) => {
        setConnections(data);
        data.forEach(connection => {
          if (
            connection.channel === "whatsapp" &&
            connection.isDefault &&
            !isOfficialApiConnection(connection)
          ) {
            setImportConnectionId(connection.id);
          }
        });
      })
      .catch(() => {});
    getSetting("tagsMode", "ticket")
      .then(valor => setTagsMode(valor || "ticket"))
      .catch(() => {});
    api
      .get("/tags/list")
      .then(({ data }) => setEtiquetas(Array.isArray(data) ? data : []))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Empresa oficial não tem grupos: volta para Pessoas.
  useEffect(() => {
    if (oficial && tipo === "g") setTipo("p");
  }, [oficial, tipo]);

  useEffect(() => {
    setPageNumber(1);
  }, [searchParam, tipo]);

  useEffect(() => {
    let ativo = true;
    setLoading(true);
    const espera = setTimeout(async () => {
      try {
        const { data } = await api.get("/contacts/", {
          params: { searchParam, pageNumber, isGroup: tipo === "g" }
        });
        if (!ativo) return;
        setContacts(data.contacts);
        setHasMore(data.hasMore);
        setTotal(data.count ?? data.contacts.length);
      } catch (err) {
        if (ativo) toastError(err);
      }
      if (ativo) setLoading(false);
    }, 500);
    return () => {
      ativo = false;
      clearTimeout(espera);
    };
  }, [searchParam, pageNumber, tipo, atualizacao]);

  // Contagem real para o lead: total de pessoas e de grupos (sem busca).
  useEffect(() => {
    let ativo = true;
    const contar = isGroup =>
      api
        .get("/contacts/", {
          params: { searchParam: "", pageNumber: 1, isGroup }
        })
        .then(({ data }) => data.count ?? data.contacts.length);
    Promise.all([contar(false), contar(true)])
      .then(([pessoas, grupos]) => {
        if (ativo) setContagens({ pessoas, grupos });
      })
      .catch(() => {});
    return () => {
      ativo = false;
    };
  }, [atualizacao]);

  useEffect(() => setSelecao({}), [searchParam, pageNumber, tipo]);

  useEffect(() => {
    const companyId = localStorage.getItem("companyId");
    const socket = socketManager.GetSocket(companyId);
    const onContact = data => {
      if (["update", "create", "delete"].includes(data.action)) {
        setAtualizacao(valor => valor + 1);
      }
    };
    socket.on(`company-${companyId}-contact`, onContact);
    return () => {
      socket.disconnect();
    };
  }, [socketManager]);

  const atualizar = () => setAtualizacao(valor => valor + 1);

  const abrirNovo = () => {
    setSelectedContactId(null);
    setContactModalOpen(true);
  };
  const editar = id => {
    setSelectedContactId(id);
    setContactModalOpen(true);
  };
  const abrirConversa = contato =>
    window.mentionClick({
      contactId: contato.id,
      name: contato.name,
      number: contato.number
    });

  const excluir = async contato => {
    setOcupado(true);
    try {
      await api.delete(`/contacts/${contato.id}`);
      toast.success(i18n.t("contacts.toasts.deleted"));
      atualizar();
    } catch (err) {
      toastError(err);
    }
    setOcupado(false);
    setJanela(null);
    setSearchParam("");
    setPageNumber(1);
  };

  const importarDoWhatsapp = async () => {
    try {
      await api.post("/contacts/import", { whatsappId: importConnectionId });
      history.go(0);
    } catch (err) {
      toastError(err);
    }
  };

  const importarPlanilha = async () => {
    if (!arquivo) return;
    const formData = new FormData();
    formData.append("contacts", arquivo);
    setOcupado(true);
    try {
      await api.post("/contacts/importCsv", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      toast.success(i18n.t("contacts.toasts.imported"));
      setJanela(null);
      setArquivo(null);
    } catch (err) {
      toastError(err);
    }
    setOcupado(false);
  };

  const exportarTodos = async () => {
    try {
      const { data } = await api.get("/contacts/exportCsv", {
        responseType: "blob"
      });
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "contacts.csv");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      toastError(err);
    }
  };

  const etiquetar = async (contatos, tag) => {
    try {
      await Promise.all(
        contatos.map(c => api.post(`/contacts/${c.id}/tags`, { tagId: tag.id }))
      );
      toast.success(t("toasts.etiquetados", { nome: tag.name }));
      setSelecao({});
      atualizar();
    } catch (err) {
      toastError(err);
    }
  };

  const abrirLista = async alvo => {
    setListaEscolhida(null);
    setJanela({ id: "lista", alvo });
    if (listas === null) {
      try {
        const { data } = await api.get("/contact-lists/list", {
          params: { companyId: user?.companyId }
        });
        setListas(Array.isArray(data) ? data : []);
      } catch (err) {
        setListas([]);
        toastError(err);
      }
    }
  };

  const porNaLista = async () => {
    if (!janela || listaEscolhida === null) return;
    setOcupado(true);
    try {
      for (const c of janela.alvo) {
        await api.post("/contact-list-items", {
          name: c.name,
          number: c.number,
          email: c.email || "",
          contactListId: listaEscolhida
        });
      }
      toast.success(t("toasts.adicionadosLista"));
      setJanela(null);
      setSelecao({});
    } catch (err) {
      toastError(err);
    }
    setOcupado(false);
  };

  const selecionados = useMemo(
    () => contacts.filter(c => selecao[c.id]),
    [contacts, selecao]
  );
  const todos = contacts.length > 0 && contacts.every(c => selecao[c.id]);
  const alternar = useCallback(
    id => setSelecao(s => ({ ...s, [id]: !s[id] })),
    []
  );
  const alternarTodos = () => {
    if (todos) return setSelecao({});
    const x = {};
    contacts.forEach(c => {
      x[c.id] = true;
    });
    setSelecao(x);
  };

  const abrirMenu = (id, ancora, contato) => setMenu({ id, ancora, contato });
  const fecharMenu = () => setMenu(null);

  const motivoEtiquetar = !etiquetasPorContato
    ? t("motivos.etiquetasNoTicket")
    : etiquetas.length === 0
      ? t("motivos.semEtiquetas")
      : null;
  const motivoLista = !administrador ? t("motivos.listasSoAdmin") : null;

  const itensMenu = () => {
    if (!menu) return [];
    if (menu.id === "selEtq")
      return etiquetas.map(tag => ({
        id: `t${tag.id}`,
        icone: Tag,
        cor: tag.color,
        nome: tag.name,
        aoClicar: () => etiquetar(selecionados, tag)
      }));
    const c = menu.contato;
    return [
      {
        id: "editar",
        icone: Pencil,
        nome: t("menu.editar"),
        aoClicar: () => editar(c.id)
      },
      {
        id: "conversa",
        icone: MessageCircle,
        nome: t("menu.abrirConversa"),
        motivo: c.isGroup ? t("tabela.grupoSemConversa") : null,
        aoClicar: () => abrirConversa(c)
      },
      {
        id: "lista",
        icone: List,
        nome: t("menu.porNaLista"),
        motivo: motivoLista,
        aoClicar: () => abrirLista([c])
      },
      {
        id: "campanhas",
        icone: Megaphone,
        nome: t("menu.tirarCampanhas"),
        motivo: t("motivos.tirarCampanhasSemApi")
      },
      administrador && {
        id: "excluir",
        icone: Trash2,
        nome: t("menu.excluir"),
        perigo: true,
        aoClicar: () => setJanela({ id: "excluir", alvo: c })
      }
    ];
  };

  const pessoas = tipo === "p";
  const vazio = !loading && contacts.length === 0;
  const qtd = formatarNumero(contacts.length, idioma);
  const rodape = pessoas
    ? t("rodape.pessoas", {
        count: total,
        n: qtd,
        total: formatarNumero(total, idioma)
      })
    : t("rodape.grupos", {
        count: total,
        n: qtd,
        total: formatarNumero(total, idioma)
      });

  const lead = contagens
    ? t("lead.frase", {
        pessoas: t("lead.pessoas", {
          count: contagens.pessoas,
          n: formatarNumero(contagens.pessoas, idioma)
        }),
        grupos: t("lead.grupos", {
          count: contagens.grupos,
          n: formatarNumero(contagens.grupos, idioma)
        })
      })
    : " ";

  const escolherArquivo = f => {
    if (!f) return;
    setArquivo(f);
  };

  const motivoWhatsapp = !temConexaoNaoOficial
    ? t("motivos.importarWhatsappOficial")
    : null;

  return (
    <div className="r-page ct-page sv-operations sv-screen-contacts">
      <ContactModal
        open={contactModalOpen}
        onClose={() => {
          setSelectedContactId(null);
          setContactModalOpen(false);
        }}
        aria-labelledby="form-dialog-title"
        contactId={selectedContactId}
      />
      <ConfirmationModal
        title={`${i18n.t("contacts.confirmationModal.importTitlte")}`}
        rawChildren
        okEnabled={importConnectionId}
        open={importConfirmOpen}
        onClose={setImportConfirmOpen}
        onConfirm={() => importarDoWhatsapp()}
      >
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <FormControl
              style={{ width: "100%", textAlign: "left" }}
              variant="outlined"
              margin="dense"
            >
              <InputLabel id="labelSelectWhatsapp">
                {i18n.t("common.connection")}
              </InputLabel>
              <Select
                labelId="labelSelectWhatsapp"
                label={i18n.t("common.connection")}
                name="whatsappId"
                value={importConnectionId || ""}
                onChange={e => setImportConnectionId(e.target.value)}
              >
                <MenuItem value="">&nbsp;</MenuItem>
                {connections.map(
                  connection =>
                    connection.channel === "whatsapp" && (
                      <MenuItem
                        key={connection.id}
                        value={connection.id}
                        disabled={isOfficialApiConnection(connection)}
                        title={
                          isOfficialApiConnection(connection)
                            ? i18n.t(
                                "connections.toolTips.notAvailableOfficial"
                              )
                            : undefined
                        }
                      >
                        {connection.name}
                      </MenuItem>
                    )
                )}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </ConfirmationModal>

      <header className="r-head">
        <div>
          <StardewEmblem item="villager" />
          <h1 className="r-title">{t("titulo")}</h1>
          <p className="r-lead num">{lead}</p>
        </div>
        <div className="r-actions">
          {administrador && (
            <button
              type="button"
              className="r-btn"
              onClick={() => {
                setArquivo(null);
                setJanela({ id: "importar" });
              }}
            >
              <Upload size={16} aria-hidden="true" />
              {t("importar")}
            </button>
          )}
          <button type="button" className="r-btn pri" onClick={abrirNovo}>
            <Plus size={16} aria-hidden="true" />
            {t("novoContato")}
          </button>
        </div>
      </header>
      <AbasSecao naPagina />

      <div className="r-toolbar">
        <label
          className="r-search"
          style={{ flex: "1 1 280px", maxWidth: 420 }}
        >
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            placeholder={t("busca.placeholder")}
            aria-label={t("busca.rotulo")}
            value={searchParam}
            onChange={e => setSearchParam(e.target.value.toLowerCase())}
          />
        </label>
        <div
          className="r-seg"
          style={{ "--n": 2, "--i": pessoas ? 0 : 1 }}
          role="tablist"
          aria-label={t("tipo.rotulo")}
        >
          <span className="r-seg-ind" />
          <button
            type="button"
            role="tab"
            aria-selected={pessoas}
            className={pessoas ? "on" : ""}
            onClick={() => setTipo("p")}
          >
            {t("tipo.pessoas")}
          </button>
          {oficial ? (
            <Tooltip title={t("motivos.gruposOficial")} arrow>
              <span className="ct-tip">
                <button
                  type="button"
                  role="tab"
                  aria-selected={false}
                  className="ct-off"
                  disabled
                >
                  {t("tipo.grupos")}
                </button>
              </span>
            </Tooltip>
          ) : (
            <button
              type="button"
              role="tab"
              aria-selected={!pessoas}
              className={!pessoas ? "on" : ""}
              onClick={() => setTipo("g")}
            >
              {t("tipo.grupos")}
            </button>
          )}
        </div>
        <span className="r-sp" />
        <ComMotivo motivo={t("motivos.etiquetaSemApi")}>
          <button type="button" className="r-btn ghost ct-off" disabled>
            <Tag size={16} aria-hidden="true" />
            {t("etiqueta")}
          </button>
        </ComMotivo>
        <ComMotivo motivo={t("motivos.filtrosSemApi")}>
          <button type="button" className="r-btn ghost ct-off" disabled>
            <ListFilter size={16} aria-hidden="true" />
            {t("filtros")}
          </button>
        </ComMotivo>
      </div>

      <div className="r-scroll">
        <TabelaContatos
          contatos={contacts}
          selecionavel={administrador}
          selecao={selecao}
          aoAlternar={alternar}
          todos={todos}
          aoAlternarTodos={alternarTodos}
          aoAbrirConversa={abrirConversa}
          aoMenu={(ancora, contato) => abrirMenu("linha", ancora, contato)}
        />
        {vazio && (
          <div className="r-empty">
            {searchParam ? t("vazio.busca") : t("vazio.geral")}
            <button type="button" className="r-btn sm" onClick={abrirNovo}>
              {t("vazio.criar")}
            </button>
          </div>
        )}
        {loading && contacts.length === 0 && (
          <div className="r-empty">{t("carregando")}</div>
        )}
      </div>

      <div className="r-foot">
        <span className="num">{rodape}</span>
        <span className="r-f" style={{ gap: 6 }}>
          <button
            type="button"
            className="r-btn sm"
            disabled={pageNumber <= 1 || loading}
            style={pageNumber <= 1 ? { opacity: 0.5 } : undefined}
            onClick={() => setPageNumber(p => Math.max(1, p - 1))}
          >
            {t("anterior")}
          </button>
          <button
            type="button"
            className="r-btn sm"
            disabled={!hasMore || loading}
            style={!hasMore ? { opacity: 0.5 } : undefined}
            onClick={() => setPageNumber(p => p + 1)}
          >
            {t("proxima")}
          </button>
        </span>
      </div>

      {selecionados.length > 0 && (
        <div className="ct-float-wrap">
          <div className="r-float" role="status">
            <span className="num">
              {t("selecao.texto", {
                count: selecionados.length,
                n: formatarNumero(selecionados.length, idioma)
              })}
            </span>
            <ComMotivo motivo={motivoEtiquetar}>
              <button
                type="button"
                className={"r-btn sm" + (motivoEtiquetar ? " ct-off" : "")}
                disabled={!!motivoEtiquetar}
                aria-haspopup="menu"
                onClick={e => abrirMenu("selEtq", e.currentTarget)}
              >
                <Tag size={15} aria-hidden="true" />
                {t("selecao.etiquetar")}
              </button>
            </ComMotivo>
            <ComMotivo motivo={motivoLista}>
              <button
                type="button"
                className={"r-btn sm" + (motivoLista ? " ct-off" : "")}
                disabled={!!motivoLista}
                onClick={() => abrirLista(selecionados)}
              >
                <List size={15} aria-hidden="true" />
                {t("selecao.porNaLista")}
              </button>
            </ComMotivo>
            <ComMotivo motivo={t("motivos.campanhaSemApi")}>
              <button type="button" className="r-btn sm ct-off" disabled>
                <Megaphone size={15} aria-hidden="true" />
                {t("selecao.enviarCampanha")}
              </button>
            </ComMotivo>
            <button
              type="button"
              className="r-btn sm"
              onClick={() => exportarSelecionados(selecionados)}
            >
              <Download size={15} aria-hidden="true" />
              {t("selecao.exportar")}
            </button>
            <button
              type="button"
              className="r-btn sm"
              aria-label={t("selecao.limpar")}
              onClick={() => setSelecao({})}
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      <MenuContatos
        ancora={menu?.ancora}
        aoFechar={fecharMenu}
        itens={itensMenu()}
        rotulo={t("tabela.maisAcoes")}
      />

      <JanelaContatos
        aberta={janela?.id === "importar"}
        aoFechar={() => setJanela(null)}
        titulo={t("importarJanela.titulo")}
        lead={t("importarJanela.lead")}
        okTxt={t("importarJanela.ok")}
        okDesabilitado={!arquivo}
        ocupado={ocupado}
        aoConfirmar={importarPlanilha}
      >
        <input
          ref={entradaArquivo}
          type="file"
          accept=".csv,text/csv"
          hidden
          onChange={e => {
            escolherArquivo(e.target.files[0]);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          className={"r-drop" + (arrastando ? " ct-drop-on" : "")}
          style={{ flex: "1 1 100%" }}
          onClick={() => entradaArquivo.current?.click()}
          onDragOver={e => {
            e.preventDefault();
            setArrastando(true);
          }}
          onDragLeave={() => setArrastando(false)}
          onDrop={e => {
            e.preventDefault();
            setArrastando(false);
            escolherArquivo(e.dataTransfer.files[0]);
          }}
        >
          <Upload size={20} aria-hidden="true" />
          <b>{t("importarJanela.solta")}</b>
          <span className="r-hint">
            {arquivo
              ? t("importarJanela.pronto", { nome: arquivo.name })
              : t("importarJanela.soltaDica")}
          </span>
        </button>
        <div className="r-f" style={{ flex: "1 1 100%" }}>
          <span className="r-sp">
            <span className="ct-chave-rotulo">
              {t("importarJanela.atualizar")}
            </span>
            <span className="r-hint">{t("importarJanela.atualizarDica")}</span>
          </span>
          <ComMotivo motivo={t("motivos.atualizarSemApi")}>
            <button
              type="button"
              className="r-sw ct-off"
              role="switch"
              aria-checked={false}
              aria-label={t("importarJanela.atualizar")}
              disabled
            />
          </ComMotivo>
        </div>
        <Tooltip title={t("motivos.etiquetarImportSemApi")} arrow>
          <label className="r-field ct-off-field" style={{ flex: "1 1 100%" }}>
            {t("importarJanela.etiquetar")}
            <select className="r-sel" disabled value="">
              <option value="">{t("importarJanela.semEtiqueta")}</option>
            </select>
          </label>
        </Tooltip>
        <div
          className="r-f"
          style={{ flex: "1 1 100%", flexWrap: "wrap", gap: 8 }}
        >
          <ComMotivo motivo={motivoWhatsapp}>
            <button
              type="button"
              className={"r-btn sm" + (motivoWhatsapp ? " ct-off" : "")}
              disabled={!!motivoWhatsapp}
              onClick={() => {
                setJanela(null);
                setImportConfirmOpen(true);
              }}
            >
              <MessageCircle size={15} aria-hidden="true" />
              {t("importarJanela.doWhatsapp")}
            </button>
          </ComMotivo>
          <button type="button" className="r-btn sm" onClick={exportarTodos}>
            <Download size={15} aria-hidden="true" />
            {t("importarJanela.exportar")}
          </button>
        </div>
      </JanelaContatos>

      <JanelaContatos
        aberta={janela?.id === "lista"}
        aoFechar={() => setJanela(null)}
        titulo={t("listaJanela.titulo")}
        lead={
          janela?.id === "lista" && janela.alvo.length === 1
            ? janela.alvo[0].name
            : t("listaJanela.lead")
        }
        okTxt={t("listaJanela.ok")}
        okDesabilitado={listaEscolhida === null}
        ocupado={ocupado}
        aoConfirmar={porNaLista}
      >
        <div className="r-field" style={{ flex: "1 1 100%" }}>
          {t("listaJanela.rotulo")}
          <div className="r-col" style={{ gap: 6 }}>
            {listas === null && (
              <span className="r-hint">{t("carregando")}</span>
            )}
            {listas && listas.length === 0 && (
              <span className="r-hint">{t("listaJanela.semListas")}</span>
            )}
            {(listas || []).map(lista => (
              <button
                key={lista.id}
                type="button"
                className={
                  "r-pick" + (listaEscolhida === lista.id ? " on" : "")
                }
                aria-pressed={listaEscolhida === lista.id}
                onClick={() => setListaEscolhida(lista.id)}
              >
                <span className="r-sp">
                  <b className="ct-pick-nome">{lista.name}</b>
                </span>
                <span className="r-radio" />
              </button>
            ))}
          </div>
        </div>
      </JanelaContatos>

      <JanelaContatos
        aberta={janela?.id === "excluir"}
        aoFechar={() => setJanela(null)}
        titulo={t("excluirJanela.titulo", {
          nome: janela?.id === "excluir" ? janela.alvo.name : ""
        })}
        okTxt={t("excluirJanela.ok")}
        perigo
        ocupado={ocupado}
        aoConfirmar={() => excluir(janela.alvo)}
      >
        <div className="r-note warn" style={{ flex: "1 1 100%" }}>
          <Info size={16} aria-hidden="true" className="ct-note-ic" />
          <span>{t("excluirJanela.nota")}</span>
        </div>
      </JanelaContatos>
    </div>
  );
};

export default Contacts;
