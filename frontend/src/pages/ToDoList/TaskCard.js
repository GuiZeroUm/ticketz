import React from "react";
import { Tooltip } from "@material-ui/core";
import {
  Calendar,
  Check,
  GripVertical,
  MessageCircle,
  Pencil,
  Trash2
} from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { i18n } from "../../translate/i18n";
import { deadlineChip, deadlineLabel } from "./taskChip";

export const initialsOf = name =>
  String(name || "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0])
    .join("")
    .toUpperCase();

export const avatarClass = id => `r-av s av-${(Number(id || 0) % 7) + 1}`;

const TaskCard = ({
  task,
  column,
  onEdit,
  onDelete,
  onOpen,
  onToggle,
  canAdminister
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: `task-${task.id}`,
    data: { type: "task", taskId: task.id, columnId: task.columnId }
  });
  const done = !!column?.isDone || !!task.completedAt;
  const chip = deadlineChip(task);
  const assignee = task.assignedUser?.name || task.assignedQueue?.name || "";

  return (
    <article
      ref={setNodeRef}
      className={`r-task sv-quest-card ${isDragging ? "tk-dragging" : ""}`}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <div className="tk-card-top">
        <button
          type="button"
          className={`tk-check ${done ? "on" : ""}`}
          aria-label={i18n.t(
            done ? "rebrand.tarefas.reabrir" : "rebrand.tarefas.concluir"
          )}
          onClick={() => onToggle(task, done)}
        >
          <Check size={12} />
        </button>
        <button
          type="button"
          className={`tk-title ${done ? "tk-done" : ""}`}
          onClick={() => onOpen(task)}
        >
          {task.title}
        </button>
        <Tooltip title={i18n.t("todolist.dragTask")}>
          <button
            type="button"
            className="tk-handle"
            {...attributes}
            {...listeners}
            aria-label={i18n.t("todolist.dragTaskLabel", { title: task.title })}
          >
            <GripVertical size={16} />
          </button>
        </Tooltip>
      </div>

      <Tooltip title={i18n.t("rebrand.tarefas.contatoTip")}>
        <span className="tk-contact" aria-disabled="true">
          <MessageCircle size={14} />
          {i18n.t("rebrand.tarefas.contato")}:{" "}
          {i18n.t("rebrand.tarefas.semVinculo")}
        </span>
      </Tooltip>

      <div className="tk-foot">
        {chip && (
          <span className={`r-badge ${chip.tone} sv-quest-deadline`}>
            <Calendar size={12} />
            {deadlineLabel(chip, i18n.t.bind(i18n), i18n.language)}
          </span>
        )}
        <span className="r-sp" />
        {canAdminister && (
          <span className="tk-actions">
            <Tooltip title={i18n.t("todolist.buttons.editTask")}>
              <button
                type="button"
                className="r-ib"
                aria-label={i18n.t("todolist.buttons.editTask")}
                onClick={() => onEdit(task)}
              >
                <Pencil size={14} />
              </button>
            </Tooltip>
            <Tooltip title={i18n.t("todolist.buttons.deleteTask")}>
              <button
                type="button"
                className="r-ib"
                aria-label={i18n.t("todolist.buttons.deleteTask")}
                onClick={() => onDelete(task)}
              >
                <Trash2 size={14} />
              </button>
            </Tooltip>
          </span>
        )}
        {assignee && (
          <Tooltip title={assignee}>
            <span className={avatarClass(task.assignedUserId)}>
              {initialsOf(assignee)}
            </span>
          </Tooltip>
        )}
      </div>
    </article>
  );
};

export default TaskCard;
