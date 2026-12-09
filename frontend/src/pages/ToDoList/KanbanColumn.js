import React from "react";
import { Plus } from "lucide-react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy
} from "@dnd-kit/sortable";
import TaskCard from "./TaskCard";
import { i18n } from "../../translate/i18n";

const dotFor = (column, index) =>
  column.isDone ? "ok" : index === 0 ? "off" : "acc";

const KanbanColumn = ({
  column,
  index,
  tasks,
  onEditTask,
  onDeleteTask,
  onOpenTask,
  onToggleTask,
  onAddTask,
  canAdminister
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: `column-${column.id}`,
    data: { type: "column", columnId: column.id }
  });

  return (
    <section
      className="r-kcol sv-quest-column"
      aria-label={column.title}
      ref={setNodeRef}
    >
      <header className="sv-quest-column-header">
        <span className={`r-dot ${dotFor(column, index)}`} />
        {column.title}
        <span className="r-muted num sv-quest-count">{tasks.length}</span>
      </header>

      <SortableContext
        items={tasks.map(task => `task-${task.id}`)}
        strategy={verticalListSortingStrategy}
      >
        <div
          className={`r-col ${isOver ? "tk-over" : ""}`}
          style={{ gap: 8, minHeight: 40, borderRadius: 12 }}
        >
          {tasks.length === 0 && (
            <div className="tk-empty sv-quest-empty">
              {i18n.t("todolist.emptyColumn")}
            </div>
          )}
          {tasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              column={column}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
              onOpen={onOpenTask}
              onToggle={onToggleTask}
              canAdminister={canAdminister}
            />
          ))}
        </div>
      </SortableContext>

      {index === 0 && (
        <button type="button" className="r-ghost-row" onClick={onAddTask}>
          <Plus size={16} />
          {i18n.t("rebrand.tarefas.adicionar")}
        </button>
      )}
    </section>
  );
};

export default KanbanColumn;
