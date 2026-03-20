/// <reference types="@testing-library/jest-dom" />
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TodoList } from "./TodoList";

describe("TodoList Component", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("Rendering", () => {
    test("renders empty todo list", () => {
      render(<TodoList />);

      expect(screen.getByText("Todo List (5x+ Improved)")).toBeInTheDocument();
      expect(screen.getByText(/0\s+todos\s+\(0 completed\)/)).toBeInTheDocument();
    });

    test("renders with initial todos", () => {
      const initialTodos = [{ id: 1, text: "Test todo", completed: false }];
      render(<TodoList initialTodos={initialTodos} />);

      expect(screen.getByText("Test todo")).toBeInTheDocument();
      expect(screen.getByText("1 todos (0 completed)")).toBeInTheDocument();
    });
  });

  describe("Adding todos", () => {
    test("adds a new todo via button click", async () => {
      const user = userEvent.setup();
      render(<TodoList />);

      const input = screen.getByTestId("todo-input");
      const addButton = screen.getByTestId("add-button");

      await user.type(input, "New todo item");
      await user.click(addButton);

      expect(screen.getByText("New todo item")).toBeInTheDocument();
      expect(input).toHaveValue("");
    });

    test("adds a new todo via Enter key", async () => {
      const user = userEvent.setup();
      render(<TodoList />);

      const input = screen.getByTestId("todo-input");
      await user.type(input, "Press Enter todo{Enter}");

      expect(screen.getByText("Press Enter todo")).toBeInTheDocument();
    });

    test("does not add empty todo", async () => {
      const user = userEvent.setup();
      render(<TodoList />);

      const addButton = screen.getByTestId("add-button");
      await user.click(addButton);

      expect(screen.queryAllByTestId("todo-item")).toHaveLength(0);
    });
  });

  describe("Toggling todos", () => {
    test("toggles todo completion status", async () => {
      const initialTodos = [{ id: 1, text: "Test", completed: false }];
      render(<TodoList initialTodos={initialTodos} />);

      const checkbox = screen.getByTestId("todo-checkbox");
      await userEvent.click(checkbox);

      const todoItem = screen.getByTestId("todo-item");
      expect(todoItem).toHaveClass("completed");
    });
  });

  describe("Deleting todos", () => {
    test("deletes a todo", async () => {
      const initialTodos = [{ id: 1, text: "Delete me", completed: false }];
      render(<TodoList initialTodos={initialTodos} />);

      const deleteButton = screen.getByTestId("delete-button");
      await userEvent.click(deleteButton);

      expect(screen.queryByText("Delete me")).not.toBeInTheDocument();
    });
  });

  describe("Advanced actions", () => {
    test("complete all todos", async () => {
      const user = userEvent.setup();
      render(<TodoList initialTodos={[{ id: 1, text: "A", completed: false }, { id: 2, text: "B", completed: false }]} />);

      const completeAll = screen.getByTestId("complete-all");
      await user.click(completeAll);

      expect(screen.getAllByTestId("todo-item")).toHaveLength(2);
      expect(screen.getAllByTestId("todo-item")[0]).toHaveClass("completed");
      expect(screen.getByTestId("todo-count")).toHaveTextContent("2 todos (2 completed)");
    });

    test("clear completed todos", async () => {
      const user = userEvent.setup();
      render(<TodoList initialTodos={[{ id: 1, text: "A", completed: true }, { id: 2, text: "B", completed: false }]} />);

      const clearCompleted = screen.getByTestId("clear-completed");
      await user.click(clearCompleted);

      expect(screen.queryByText("A")).not.toBeInTheDocument();
      expect(screen.getByText("B")).toBeInTheDocument();
      expect(screen.getByTestId("todo-count")).toHaveTextContent("1 todos (0 completed)");
    });

    test("filters active and completed todos", async () => {
      const user = userEvent.setup();
      render(<TodoList initialTodos={[{ id: 1, text: "A", completed: false }, { id: 2, text: "B", completed: true }]} />);

      await user.click(screen.getByTestId("filter-active"));
      expect(screen.queryByText("A")).toBeInTheDocument();
      expect(screen.queryByText("B")).not.toBeInTheDocument();

      await user.click(screen.getByTestId("filter-completed"));
      expect(screen.queryByText("A")).not.toBeInTheDocument();
      expect(screen.queryByText("B")).toBeInTheDocument();

      await user.click(screen.getByTestId("filter-all"));
      expect(screen.queryByText("A")).toBeInTheDocument();
      expect(screen.queryByText("B")).toBeInTheDocument();
    });

    test("edits a todo item", async () => {
      const user = userEvent.setup();
      render(<TodoList initialTodos={[{ id: 1, text: "Old text", completed: false }]} />);

      await user.click(screen.getByTestId("edit-button"));
      const editInput = screen.getByTestId("edit-input");
      await user.clear(editInput);
      await user.type(editInput, "Updated text");
      await user.click(screen.getByTestId("save-edit"));

      expect(screen.queryByText("Old text")).not.toBeInTheDocument();
      expect(screen.getByText("Updated text")).toBeInTheDocument();
    });
  });
});
