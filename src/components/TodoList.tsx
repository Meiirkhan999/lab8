import { useEffect, useMemo, useState } from "react";

type Filter = "all" | "active" | "completed";
type Sort = "created" | "alpha" | "completed";

interface Todo {
  id: number;
  text: string;
  completed: boolean;
  createdAt: number;
}

type TodoInput = Omit<Todo, "createdAt"> & { createdAt?: number };

interface TodoListProps {
  initialTodos?: TodoInput[];
}

export function TodoList({ initialTodos = [] }: TodoListProps) {
  const storage = localStorage.getItem("todo-list-data");
  const [todos, setTodos] = useState<Todo[]>(
    storage ? JSON.parse(storage) : initialTodos.map((t) => ({ ...t, createdAt: Date.now() }))
  );
  const [newTodo, setNewTodo] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState<Sort>("created");
  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");
  const [undoStack, setUndoStack] = useState<Todo[][]>([]);
  const [redoStack, setRedoStack] = useState<Todo[][]>([]);

  const persist = (nextTodos: Todo[]) => {
    localStorage.setItem("todo-list-data", JSON.stringify(nextTodos));
  };

  const snapshot = (nextTodos: Todo[]) => {
    setUndoStack((prev) => [...prev.slice(-49), todos]);
    setRedoStack([]);
    setTodos(nextTodos);
    persist(nextTodos);
  };

  useEffect(() => {
    if (storage) {
      setTodos(JSON.parse(storage));
    }
  }, []);

  const addTodo = () => {
    if (!newTodo.trim()) return;
    const next = [
      ...todos,
      { id: Date.now(), text: newTodo.trim(), completed: false, createdAt: Date.now() }
    ];
    snapshot(next);
    setNewTodo("");
  };

  const apply = (next: Todo[]) => snapshot(next);

  const toggleTodo = (id: number) =>
    apply(todos.map((todo) => (todo.id === id ? { ...todo, completed: !todo.completed } : todo)));

  const deleteTodo = (id: number) => apply(todos.filter((todo) => todo.id !== id));

  const clearCompleted = () => apply(todos.filter((todo) => !todo.completed));

  const completeAll = () => apply(todos.map((todo) => ({ ...todo, completed: true })));

  const incompleteAll = () => apply(todos.map((todo) => ({ ...todo, completed: false })));

  const startEditing = (todo: Todo) => {
    setEditId(todo.id);
    setEditValue(todo.text);
  };

  const saveEdit = (id: number) => {
    if (!editValue.trim()) return;
    apply(
      todos.map((todo) => (todo.id === id ? { ...todo, text: editValue.trim() } : todo))
    );
    setEditId(null);
    setEditValue("");
  };

  const cancelEdit = () => {
    setEditId(null);
    setEditValue("");
  };

  const undo = () => {
    if (!undoStack.length) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((stack) => stack.slice(0, -1));
    setRedoStack((stack) => [...stack, todos]);
    setTodos(prev);
    persist(prev);
  };

  const redo = () => {
    if (!redoStack.length) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((stack) => stack.slice(0, -1));
    setUndoStack((stack) => [...stack, todos]);
    setTodos(next);
    persist(next);
  };

  const filteredTodos = useMemo(() => {
    const byFilter = todos.filter((todo) => {
      if (filter === "active") return !todo.completed;
      if (filter === "completed") return todo.completed;
      return true;
    });

    const bySearch = byFilter.filter((todo) =>
      todo.text.toLowerCase().includes(search.toLowerCase())
    );

    return bySearch;
  }, [todos, filter, search]);

  const sortedTodos = useMemo(() => {
    const sorted = [...filteredTodos];

    if (sort === "alpha") {
      sorted.sort((a, b) => a.text.localeCompare(b.text));
    } else if (sort === "completed") {
      sorted.sort((a, b) => Number(a.completed) - Number(b.completed));
    } else {
      sorted.sort((a, b) => a.createdAt - b.createdAt);
    }

    return sorted;
  }, [filteredTodos, sort]);

  const completedCount = todos.filter((todo) => todo.completed).length;

  return (
    <div className="todo-list">
      <h1>Todo List (5x+ Improved)</h1>

      <div className="todo-input-container">
        <input
          type="text"
          data-testid="todo-input"
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addTodo()}
          placeholder="Add a new todo..."
        />
        <button data-testid="add-button" onClick={addTodo}>
          Add
        </button>
      </div>

      <div className="extra-controls">
        <input
          data-testid="search-input"
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          data-testid="sort-select"
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
        >
          <option value="created">Sort by created</option>
          <option value="alpha">Sort by text</option>
          <option value="completed">Sort by completed</option>
        </select>

        <button data-testid="undo" disabled={!undoStack.length} onClick={undo}>
          Undo
        </button>
        <button data-testid="redo" disabled={!redoStack.length} onClick={redo}>
          Redo
        </button>
      </div>

      <div className="action-buttons">
        <button data-testid="complete-all" onClick={completeAll}>Complete All</button>
        <button data-testid="incomplete-all" onClick={incompleteAll}>Uncomplete All</button>
        <button data-testid="clear-completed" onClick={clearCompleted}>Clear Completed</button>
      </div>

      <div className="filter-buttons">
        {(["all", "active", "completed"] as Filter[]).map((f) => (
          <button
            key={f}
            data-testid={`filter-${f}`}
            className={filter === f ? "active" : ""}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      <ul data-testid="todo-list">
        {sortedTodos.map((todo) => (
          <li
            key={todo.id}
            data-testid="todo-item"
            className={todo.completed ? "completed" : ""}
          >
            <input
              type="checkbox"
              data-testid="todo-checkbox"
              checked={todo.completed}
              onChange={() => toggleTodo(todo.id)}
            />

            {editId === todo.id ? (
              <>
                <input
                  data-testid="edit-input"
                  type="text"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                />
                <button data-testid="save-edit" onClick={() => saveEdit(todo.id)}>
                  Save
                </button>
                <button data-testid="cancel-edit" onClick={cancelEdit}>
                  Cancel
                </button>
              </>
            ) : (
              <>
                <span data-testid="todo-text">{todo.text}</span>
                <button data-testid="edit-button" onClick={() => startEditing(todo)}>
                  Edit
                </button>
              </>
            )}

            <button data-testid="delete-button" onClick={() => deleteTodo(todo.id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>

      <div data-testid="todo-count">
        {todos.length} todos ({completedCount} completed)
      </div>
    </div>
  );
}

