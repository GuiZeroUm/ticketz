import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Popover,
  Tooltip,
  useTheme
} from "@material-ui/core";
import {
  Kanban,
  List as ListIcon,
  MessageCircle,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  CalendarRange,
  Check
} from "lucide-react";
import {
  KeyboardDatePicker,
  MuiPickersUtilsProvider
} from "@material-ui/pickers";
import DateFnsUtils from "@date-io/date-fns";
import { endOfDay, isValid, startOfDay } from "date-fns";
import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { AuthContext } from "../../context/Auth/AuthContext";
import { SocketContext } from "../../context/Socket/SocketContext";
import ConfirmationModal from "../../components/ConfirmationModal";
import { UsersFilter } from "../../components/UsersFilter";
import toastError from "../../errors/toastError";
import { i18nToast } from "../../helpers/i18nToast";
import api from "../../services/api";
import { i18n } from "../../translate/i18n";
import KanbanColumn from "./KanbanColumn";
import { avatarClass, initialsOf } from "./TaskCard";
import TaskBoardSettingsDialog from "./TaskBoardSettingsDialog";
import TaskDetailsDrawer from "./TaskDetailsDrawer";
import TaskDialog from "./TaskDialog";
import { optimisticMove, tasksInColumn } from "./taskBoardState";
import { deadlineChip, deadlineLabel, isDueToday } from "./taskChip";
import "./tarefas.css";

const ToDoList = () => {
  const theme = useTheme();
  const { user } = useContext(AuthContext);
  const socketManager = useContext(SocketContext);
  const [columns, setColumns] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [completedFrom, setCompletedFrom] = useState(null);
  const [completedTo, setCompletedTo] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [creatingTask, setCreatingTask] = useState(false);
  const [detailTaskId, setDetailTaskId] = useState(null);
  const [filterUserId, setFilterUserId] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [activeTask, setActiveTask] = useState(null);
  const [view, setView] = useState("board");
  const [owner, setOwner] = useState("team");
  const [search, setSearch] = useState("");
  const [menuAnchor, setMenuAnchor] = useState(null);
  const [dateFilterOpen, setDateFilterOpen] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 150, tolerance: 5 }
    }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const fetchBoard = useCallback(
    async (showLoading = false) => {
      if (showLoading) setLoading(true);
      try {
        const params = {};
        if (filterUserId) params.userId = filterUserId;
        if (completedFrom && isValid(completedFrom)) {
          params.completedFrom = startOfDay(completedFrom).toISOString();
        }
        if (completedTo && isValid(completedTo)) {
          params.completedTo = endOfDay(completedTo).toISOString();
        }
        const { data } = await api.get("/task-board", { params });
        setColumns(data.columns || []);
        setTasks(data.tasks || []);
        setLoadError(false);
      } catch (err) {
        setLoadError(true);
        toastError(err);
      } finally {
        if (showLoading) setLoading(false);
      }
    },
    [completedFrom, completedTo, filterUserId]
  );

  useEffect(() => {
    fetchBoard(true);
  }, [fetchBoard]);

  useEffect(() => {
    const socket = socketManager.GetSocket();
    const reload = () => fetchBoard(false);
    socket.on("taskBoard", reload);
    socket.on("wsRefreshRequired", reload);
    return () => {
      socket.off("taskBoard", reload);
      socket.off("wsRefreshRequired", reload);
    };
  }, [socketManager, fetchBoard]);

  const confirmDeleteTask = async () => {
    if (!taskToDelete) return;
    try {
      await api.delete(`/task-board/tasks/${taskToDelete.id}`);
      setTaskToDelete(null);
      await fetchBoard(false);
      i18nToast.success("todolist.toasts.taskDeleted");
    } catch (err) {
      toastError(err);
    }
  };

  const handleDragStart = event => {
    const id = String(event.active.id).replace("task-", "");
    setActiveTask(tasks.find(task => String(task.id) === id) || null);
  };

  const handleDragEnd = async event => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const taskId = Number(String(active.id).replace("task-", ""));
    const moving = tasks.find(task => Number(task.id) === taskId);
    if (!moving) return;

    const overData = over.data.current || {};
    const destinationColumn = columns.find(
      column => Number(column.id) === Number(overData.columnId)
    );
    if (!destinationColumn) return;

    const destinationTasks = tasksInColumn(tasks, destinationColumn.id);
    const overTaskId =
      overData.type === "task"
        ? Number(String(over.id).replace("task-", ""))
        : null;
    let destinationPosition = overTaskId
      ? destinationTasks.findIndex(task => Number(task.id) === overTaskId)
      : destinationTasks.length;
    if (destinationPosition < 0) destinationPosition = destinationTasks.length;

    const currentTasks = tasksInColumn(tasks, moving.columnId);
    const currentPosition = currentTasks.findIndex(
      task => task.id === moving.id
    );
    if (
      Number(moving.columnId) === Number(destinationColumn.id) &&
      currentPosition === destinationPosition
    ) {
      return;
    }

    await commitMove(moving, destinationColumn, destinationPosition);
  };

  const commitMove = async (moving, destinationColumn, destinationPosition) => {
    const previous = tasks;
    setTasks(
      optimisticMove(tasks, moving.id, destinationColumn, destinationPosition)
    );
    try {
      await api.put(`/task-board/tasks/${moving.id}/move`, {
        columnId: destinationColumn.id,
        position: destinationPosition,
        version: moving.version
      });
    } catch (err) {
      setTasks(previous);
      toastError(err);
      await fetchBoard(false);
    }
  };

  // Check redondo: concluir move para a primeira coluna "feito"; reabrir
  // devolve para a primeira coluna que nao e "feito".
  const handleToggleTask = async (task, done) => {
    const destination = done
      ? columns.find(column => !column.isDone)
      : columns.find(column => column.isDone);
    if (!destination) return;
    await commitMove(
      task,
      destination,
      tasksInColumn(tasks, destination.id).length
    );
  };

  const themedColumns = columns.map(column => ({
    ...column,
    fallbackColor: theme.palette.primary.main,
    getContrastText: theme.palette.getContrastText
  }));

  const columnIndex = useMemo(
    () => new Map(columns.map((column, index) => [Number(column.id), index])),
    [columns]
  );

  const visibleTasks = useMemo(() => {
    const term = search.trim().toLowerCase();
    return tasks.filter(task => {
      if (owner === "mine" && Number(task.assignedUserId) !== Number(user?.id))
        return false;
      if (
        term &&
        !String(task.title || "")
          .toLowerCase()
          .includes(term)
      )
        return false;
      return true;
    });
  }, [tasks, owner, search, user]);

  const doneIds = useMemo(
    () => new Set(columns.filter(c => c.isDone).map(c => Number(c.id))),
    [columns]
  );
  const openTasks = visibleTasks.filter(
    task => !doneIds.has(Number(task.columnId)) && !task.completedAt
  );
  const dueToday = openTasks.filter(task => isDueToday(task)).length;

  const listTasks = useMemo(
    () =>
      [...visibleTasks].sort(
        (a, b) =>
          (columnIndex.get(Number(a.columnId)) ?? 0) -
            (columnIndex.get(Number(b.columnId)) ?? 0) ||
          a.position - b.position ||
          a.id - b.id
      ),
    [visibleTasks, columnIndex]
  );

  const isAdmin = user?.profile === "admin";
  const hasDateFilter = !!(completedFrom || completedTo);
  const t = i18n.t.bind(i18n);

  return (
    <div className="r-page tk-page sv-operations sv-screen-tasks">
      <header className="r-head">
        <div>
          <h1 className="r-title">{t("rebrand.tarefas.titulo")}</h1>
          <p className="r-lead">
            {t("rebrand.tarefas.resumo", {
              abertas: openTasks.length,
              hoje: dueToday
            })}
          </p>
        </div>
        <div className="r-actions">
          <div
            className="r-seg"
            style={{ "--n": 2, "--i": view === "board" ? 0 : 1 }}
            aria-label={t("rebrand.tarefas.visualizacao")}
          >
            <span className="r-seg-ind" />
            <button
              type="button"
              className={view === "board" ? "on" : ""}
              onClick={() => setView("board")}
            >
              <Kanban size={14} />
              {t("rebrand.tarefas.quadro")}
            </button>
            <button
              type="button"
              className={view === "list" ? "on" : ""}
              onClick={() => setView("list")}
            >
              <ListIcon size={14} />
              {t("rebrand.tarefas.lista")}
            </button>
          </div>
          <button
            type="button"
            className="r-btn pri"
            onClick={() => setCreatingTask(true)}
          >
            <Plus size={16} />
            {t("rebrand.tarefas.nova")}
          </button>
          <Tooltip title={t("rebrand.tarefas.mais")}>
            <button
              type="button"
              className="r-ib"
              aria-label={t("rebrand.tarefas.mais")}
              onClick={event => setMenuAnchor(event.currentTarget)}
            >
              <MoreHorizontal size={18} />
            </button>
          </Tooltip>
        </div>
      </header>

      <div className="r-toolbar">
        <label
          className="r-search"
          style={{ flex: "1 1 260px", maxWidth: 360 }}
        >
          <Search size={16} />
          <input
            type="search"
            value={search}
            onChange={event => setSearch(event.target.value)}
            placeholder={t("rebrand.tarefas.busca")}
            aria-label={t("rebrand.tarefas.busca")}
          />
        </label>
        <div
          className="r-seg"
          style={{ "--n": 2, "--i": owner === "mine" ? 0 : 1 }}
          aria-label={t("rebrand.tarefas.dono")}
        >
          <span className="r-seg-ind" />
          <button
            type="button"
            className={owner === "mine" ? "on" : ""}
            onClick={() => setOwner("mine")}
          >
            {t("rebrand.tarefas.minhas")}
          </button>
          <button
            type="button"
            className={owner === "team" ? "on" : ""}
            onClick={() => setOwner("team")}
          >
            {t("rebrand.tarefas.equipe")}
          </button>
        </div>
        {isAdmin && (
          <div style={{ minWidth: 220, flex: "0 1 280px" }}>
            <UsersFilter
              onFiltered={selected => setFilterUserId(selected[0]?.id || null)}
            />
          </div>
        )}
        {hasDateFilter && (
          <button
            type="button"
            className="r-badge acc"
            onClick={() => {
              setCompletedFrom(null);
              setCompletedTo(null);
            }}
          >
            <CalendarRange size={12} />
            {t("rebrand.tarefas.limpar")}
          </button>
        )}
      </div>

      {loading && (
        <div className="tk-state">
          <CircularProgress size={32} />
          <span>{t("todolist.loading")}</span>
        </div>
      )}

      {!loading && loadError && (
        <div className="tk-state">
          <span>{t("todolist.loadError")}</span>
          <button
            type="button"
            className="r-btn sm"
            onClick={() => fetchBoard(true)}
          >
            {t("todolist.buttons.tryAgain")}
          </button>
        </div>
      )}

      {!loading && !loadError && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragCancel={() => setActiveTask(null)}
          onDragEnd={handleDragEnd}
        >
          {view === "board" && (
            <div className="r-kan sv-quest-board">
              {themedColumns.map((column, index) => (
                <KanbanColumn
                  key={column.id}
                  column={column}
                  index={index}
                  tasks={tasksInColumn(visibleTasks, column.id)}
                  onEditTask={setEditingTask}
                  onDeleteTask={setTaskToDelete}
                  onOpenTask={task => setDetailTaskId(task.id)}
                  onToggleTask={handleToggleTask}
                  onAddTask={() => setCreatingTask(true)}
                  canAdminister={isAdmin}
                />
              ))}
            </div>
          )}
          {view === "list" && (
            <div className="r-scroll">
              <table className="r-table">
                <thead>
                  <tr>
                    <th style={{ width: 44 }} />
                    <th>{t("rebrand.tarefas.tarefa")}</th>
                    <th>{t("rebrand.tarefas.relacionada")}</th>
                    <th>{t("rebrand.tarefas.responsavel")}</th>
                    <th>{t("rebrand.tarefas.prazoCol")}</th>
                    <th>{t("rebrand.tarefas.situacao")}</th>
                  </tr>
                </thead>
                <tbody>
                  {listTasks.map(task => {
                    const column = columns.find(
                      c => Number(c.id) === Number(task.columnId)
                    );
                    const done = !!column?.isDone || !!task.completedAt;
                    const chip = deadlineChip(task);
                    const who =
                      task.assignedUser?.name || task.assignedQueue?.name || "";
                    return (
                      <tr key={task.id}>
                        <td>
                          <button
                            type="button"
                            className={`tk-check ${done ? "on" : ""}`}
                            aria-label={t(
                              done
                                ? "rebrand.tarefas.reabrir"
                                : "rebrand.tarefas.concluir"
                            )}
                            onClick={() => handleToggleTask(task, done)}
                          >
                            <Check size={12} />
                          </button>
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`tk-title ${done ? "tk-done" : ""}`}
                            onClick={() => setDetailTaskId(task.id)}
                          >
                            {task.title}
                          </button>
                        </td>
                        <td className="dim">
                          <Tooltip title={t("rebrand.tarefas.contatoTip")}>
                            <span className="tk-contact" aria-disabled="true">
                              <MessageCircle size={14} />
                              {t("rebrand.tarefas.semVinculo")}
                            </span>
                          </Tooltip>
                        </td>
                        <td>
                          {who ? (
                            <span className="r-f" style={{ gap: 8 }}>
                              <span
                                className={avatarClass(task.assignedUserId)}
                              >
                                {initialsOf(who)}
                              </span>
                              {who}
                            </span>
                          ) : (
                            <span className="r-muted">
                              {t("rebrand.tarefas.semResp")}
                            </span>
                          )}
                        </td>
                        <td>
                          {chip ? (
                            <span className={`r-badge ${chip.tone}`}>
                              {deadlineLabel(chip, t, i18n.language)}
                            </span>
                          ) : (
                            <span className="r-muted">
                              {t("rebrand.tarefas.semPrazo")}
                            </span>
                          )}
                        </td>
                        <td>
                          <span className="r-f" style={{ gap: 8 }}>
                            <span
                              className={`r-dot ${
                                column?.isDone
                                  ? "ok"
                                  : columnIndex.get(Number(task.columnId)) > 0
                                    ? "acc"
                                    : "off"
                              }`}
                            />
                            {column?.title}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {listTasks.length === 0 && (
                <div className="tk-empty">{t("rebrand.tarefas.vazio")}</div>
              )}
            </div>
          )}
          <DragOverlay>
            {activeTask ? (
              <div className="tk-overlay sv-quest-overlay">
                {activeTask.title}
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      <Popover
        open={!!menuAnchor}
        anchorEl={menuAnchor}
        onClose={() => setMenuAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        PaperProps={{ className: "r-menu tk-menu" }}
      >
        {isAdmin && (
          <button
            type="button"
            role="menuitem"
            className="r-mi"
            onClick={() => {
              setMenuAnchor(null);
              setSettingsOpen(true);
            }}
          >
            <Settings size={16} />
            {t("rebrand.tarefas.configurar")}
          </button>
        )}
        <button
          type="button"
          role="menuitem"
          className="r-mi"
          onClick={() => {
            setMenuAnchor(null);
            setDateFilterOpen(true);
          }}
        >
          <CalendarRange size={16} />
          {t("rebrand.tarefas.filtrar")}
        </button>
      </Popover>

      <Dialog
        open={dateFilterOpen}
        onClose={() => setDateFilterOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>{t("rebrand.tarefas.filtrar")}</DialogTitle>
        <DialogContent>
          <MuiPickersUtilsProvider utils={DateFnsUtils}>
            <div className="tk-filter-row">
              <KeyboardDatePicker
                size="small"
                inputVariant="outlined"
                format="dd/MM/yyyy"
                label={t("todolist.filters.from")}
                InputLabelProps={{ shrink: true }}
                value={completedFrom}
                onChange={setCompletedFrom}
                clearable
                invalidDateMessage={t("todolist.filters.invalidDate")}
              />
              <KeyboardDatePicker
                size="small"
                inputVariant="outlined"
                format="dd/MM/yyyy"
                label={t("todolist.filters.to")}
                InputLabelProps={{ shrink: true }}
                value={completedTo}
                minDate={
                  completedFrom && isValid(completedFrom)
                    ? completedFrom
                    : undefined
                }
                onChange={setCompletedTo}
                clearable
                invalidDateMessage={t("todolist.filters.invalidDate")}
              />
            </div>
          </MuiPickersUtilsProvider>
        </DialogContent>
        <DialogActions>
          {hasDateFilter && (
            <Button
              onClick={() => {
                setCompletedFrom(null);
                setCompletedTo(null);
              }}
            >
              {t("todolist.buttons.clearFilter")}
            </Button>
          )}
          <Button color="primary" onClick={() => setDateFilterOpen(false)}>
            {t("rebrand.tarefas.fechar")}
          </Button>
        </DialogActions>
      </Dialog>

      <TaskDialog
        open={creatingTask || !!editingTask}
        task={editingTask}
        onClose={() => {
          setCreatingTask(false);
          setEditingTask(null);
        }}
        onSaved={() => fetchBoard(false)}
      />

      <TaskDetailsDrawer
        taskId={detailTaskId}
        onClose={() => setDetailTaskId(null)}
      />

      <ConfirmationModal
        open={!!taskToDelete}
        onClose={() => setTaskToDelete(null)}
        onConfirm={confirmDeleteTask}
        title={t("todolist.confirm.deleteTaskTitle")}
      >
        {t("todolist.confirm.deleteTask", {
          title: taskToDelete?.title || ""
        })}
      </ConfirmationModal>

      <TaskBoardSettingsDialog
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        columns={themedColumns}
        onChanged={() => fetchBoard(false)}
      />
    </div>
  );
};

export default ToDoList;
