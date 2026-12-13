/**
 * @file components.test.tsx
 * @description Component tests: answering a question, the post-submission review, quiz settings
 * validation, and the question navigator.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module components
 */
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { QuestionView, ReviewedQuestion } from "@/lib/api/types";
import { QuestionCard } from "./quiz/question-card";
import { QuestionNavigator } from "./quiz/question-navigator";
import { QuizConfigForm, validateQuizConfig } from "./quiz/quiz-config-form";
import { AnswerReview } from "./results/answer-review";

const question: QuestionView = {
  id: "q1",
  position: 0,
  text: "What does the retrieval step do?",
  options: ["Stores vectors", "Finds similar passages", "Removes embeddings", "Caches answers"],
};

describe("QuestionCard", () => {
  it("renders the question as a labelled radio group with four options", () => {
    render(<QuestionCard question={question} number={1} total={5} selectedIndex={undefined} onSelect={vi.fn()} />);

    const group = screen.getByRole("radiogroup", { name: question.text });
    expect(within(group).getAllByRole("radio")).toHaveLength(4);
    expect(screen.getByText("Question 1 of 5")).toBeInTheDocument();
  });

  it("reports the chosen option index", async () => {
    const onSelect = vi.fn();
    render(<QuestionCard question={question} number={1} total={5} selectedIndex={undefined} onSelect={onSelect} />);

    await userEvent.click(screen.getByRole("radio", { name: /Finds similar passages/ }));

    expect(onSelect).toHaveBeenCalledWith(1);
  });

  it("marks the controlled selection as checked and shows no correctness hints", () => {
    render(<QuestionCard question={question} number={2} total={5} selectedIndex={2} onSelect={vi.fn()} />);

    expect(screen.getByRole("radio", { name: /Removes embeddings/ })).toBeChecked();
    expect(screen.queryByText(/correct/i)).not.toBeInTheDocument();
  });
});

describe("AnswerReview", () => {
  const reviewed: ReviewedQuestion = {
    questionId: "q1",
    position: 0,
    text: question.text,
    options: question.options,
    selectedIndex: 0,
    correctIndex: 1,
    correct: false,
    explanation: "Retrieval finds the passages most similar to the query.",
    sourcePassage: "The retriever ranks chunks by cosine similarity.",
  };

  it("labels the user's wrong answer and the correct answer with text, plus explanation and source", () => {
    render(<AnswerReview item={reviewed} number={3} />);

    expect(screen.getByText("Incorrect")).toBeInTheDocument();
    expect(screen.getByText("Your answer")).toBeInTheDocument();
    expect(screen.getByText("Correct answer")).toBeInTheDocument();
    expect(screen.getByText(reviewed.explanation)).toBeInTheDocument();
    expect(screen.getByText(reviewed.sourcePassage!)).toBeInTheDocument();
    expect(screen.getByText("Question 3")).toBeInTheDocument();
  });

  it("shows an unanswered question as not answered", () => {
    render(<AnswerReview item={{ ...reviewed, selectedIndex: null }} number={1} />);

    expect(screen.getByText("Not answered")).toBeInTheDocument();
    expect(screen.queryByText("Your answer")).not.toBeInTheDocument();
  });
});

describe("quiz settings", () => {
  it("validates the backend limits", () => {
    expect(validateQuizConfig({ questionCount: 10, difficulty: "MEDIUM" })).toEqual({});
    expect(validateQuizConfig({ questionCount: 0, difficulty: "EASY" })).toHaveProperty("questionCount");
    expect(validateQuizConfig({ questionCount: 21, difficulty: "EASY" })).toHaveProperty("questionCount");
    expect(validateQuizConfig({ questionCount: 5, difficulty: "HARD", topic: "x".repeat(201) })).toHaveProperty(
      "topic",
    );
  });

  it("submits the chosen settings with a trimmed topic", async () => {
    const onSubmit = vi.fn();
    render(<QuizConfigForm onSubmit={onSubmit} />);

    await userEvent.click(screen.getByRole("radio", { name: /15 questions/ }));
    await userEvent.click(screen.getByRole("radio", { name: /Hard/ }));
    await userEvent.type(screen.getByRole("textbox", { name: /Topic/ }), "  photosynthesis  ");
    await userEvent.click(screen.getByRole("button", { name: "Generate quiz" }));

    expect(onSubmit).toHaveBeenCalledWith({ questionCount: 15, difficulty: "HARD", topic: "photosynthesis" });
  });

  it("omits an empty topic", async () => {
    const onSubmit = vi.fn();
    render(<QuizConfigForm onSubmit={onSubmit} />);

    await userEvent.click(screen.getByRole("button", { name: "Generate quiz" }));

    expect(onSubmit).toHaveBeenCalledWith({ questionCount: 10, difficulty: "MEDIUM" });
  });
});

describe("QuestionNavigator", () => {
  it("names each question with its answered state and marks the current one", async () => {
    const onJump = vi.fn();
    render(
      <QuestionNavigator questionIds={["a", "b", "c"]} answered={new Set(["b"])} currentIndex={0} onJump={onJump} />,
    );

    expect(screen.getByRole("button", { name: "Question 1, not answered" })).toHaveAttribute("aria-current", "step");
    await userEvent.click(screen.getByRole("button", { name: "Question 2, answered" }));

    expect(onJump).toHaveBeenCalledWith(1);
  });
});
