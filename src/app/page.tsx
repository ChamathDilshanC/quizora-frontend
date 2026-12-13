/**
 * @file page.tsx
 * @description Public landing page: what Quizora AI does, how it works, what happens to uploaded
 * documents, and the sign-in entry point. Fully prerendered; only the auth buttons run on the client.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module app
 */
import {
  CheckCircle1,
  FileText,
  OpenBook,
  QuestionMarkCircle,
  Shield1Check,
  Sparkle,
  Target3,
  UploadCloud,
} from "@tailgrids/icons";
import Link from "next/link";
import { AuthActions } from "@/components/landing/auth-actions";
import { Wordmark } from "@/components/layout/wordmark";

const PRINCIPLES = [
  {
    term: "Grounded",
    text: "Every question is written from passages of your own document, not from general knowledge.",
  },
  {
    term: "Explained",
    text: "After you submit, each answer comes with an explanation and the source passage it came from.",
  },
  {
    term: "Fair scoring",
    text: "Answers are checked on the server. The correct options never reach your browser before you submit.",
  },
  { term: "Focused", text: "Pick the question count, the difficulty, and optionally a topic to concentrate on." },
  { term: "Progress", text: "Every attempt is saved, so you can review past results and retake any quiz." },
] as const;

const STEPS = [
  {
    icon: UploadCloud,
    title: "Upload your material",
    text: "PDF, Word (DOCX), plain text or Markdown, up to 20 MB. We extract the text and index it.",
  },
  {
    icon: Sparkle,
    title: "Generate a quiz",
    text: "Choose 1–20 questions and a difficulty. Add a topic to draw questions from the most relevant passages.",
  },
  {
    icon: Target3,
    title: "Answer and review",
    text: "Get your score instantly, then see the correct answers, explanations and source passages.",
  },
] as const;

const SAMPLE_OPTIONS = [
  "It stores every vector in a separate table",
  "It finds the passages most similar to the query",
  "It removes the need for embeddings",
  "It caches the model's previous answers",
] as const;

/** A static, illustrative question card. It is not real data and holds no answers. */
function SampleQuestion() {
  return (
    <figure
      aria-label="Example of a generated question"
      className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <FileText aria-hidden="true" className="size-4" />
          lecture-07-retrieval.pdf
        </span>
        <span>Question 3 of 10</span>
      </div>
      <p className="text-lg leading-7 font-medium text-title">What does the retrieval step do in a RAG pipeline?</p>
      <ul className="mt-4 flex flex-col gap-2">
        {SAMPLE_OPTIONS.map((option, index) => (
          <li
            key={option}
            className={
              index === 1
                ? "flex items-center gap-3 rounded-lg border border-primary bg-accent px-3.5 py-2.5 text-sm text-title"
                : "flex items-center gap-3 rounded-lg border border-border px-3.5 py-2.5 text-sm"
            }
          >
            <span
              aria-hidden="true"
              className={
                index === 1
                  ? "flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground"
                  : "flex size-6 shrink-0 items-center justify-center rounded-md border border-border text-xs font-medium"
              }
            >
              {String.fromCharCode(65 + index)}
            </span>
            {option}
          </li>
        ))}
      </ul>
      <figcaption className="mt-4 flex items-start gap-2 rounded-lg border-l-2 border-border bg-muted px-3.5 py-2.5 text-xs leading-5 text-muted-foreground">
        <OpenBook aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
        After you submit: the explanation and the exact passage from your document.
      </figcaption>
    </figure>
  );
}

export default function LandingPage() {
  return (
    <div className="flex min-h-full flex-col">
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4 sm:px-6">
          <Wordmark />
          <nav
            aria-label="Primary"
            className="hidden items-center gap-5 text-sm font-medium text-muted-foreground sm:flex"
          >
            <Link href="#how-it-works" className="rounded-sm hover:text-title">
              How it works
            </Link>
            <Link href="#principles" className="rounded-sm hover:text-title">
              Principles
            </Link>
            <Link href="#privacy" className="rounded-sm hover:text-title">
              Privacy
            </Link>
          </nav>
          <div className="ml-auto">
            <AuthActions variant="header" />
          </div>
        </div>
      </header>

      <main id="main" className="flex-1">
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-16 pb-20 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:pt-24">
          <div>
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs font-medium text-foreground">
              <Sparkle aria-hidden="true" className="size-3.5" />
              Retrieval-augmented quizzes
            </p>
            <h1 className="text-4xl leading-[1.1] font-semibold tracking-tight text-title sm:text-5xl">
              Turn your study notes into quizzes that cite their sources.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">
              Quizora AI reads the documents you study from and writes multiple-choice questions about exactly that
              material. Answer, get scored, and learn from explanations linked to the passage they came from.
            </p>
            <div className="mt-8">
              <AuthActions variant="hero" />
            </div>
          </div>
          <SampleQuestion />
        </section>

        <section id="principles" className="border-t border-border">
          <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
            <h2 className="text-2xl font-semibold tracking-tight text-title">This is not a chatbot.</h2>
            <p className="mt-4 leading-7 text-foreground">
              General AI chat can write questions, but they aren&apos;t tied to your material, nobody keeps score, and
              you can&apos;t check where an answer came from.{" "}
              <strong className="font-semibold text-title">
                Quizora AI tests you on what you actually study, and shows its work.
              </strong>
            </p>
            <p className="mt-6 leading-7 text-foreground">It is built around a few principles:</p>
            <ul className="mt-4 flex list-disc flex-col gap-3 pl-6 leading-7 text-foreground marker:text-muted-foreground">
              {PRINCIPLES.map((item) => (
                <li key={item.term}>
                  <strong className="font-semibold text-title">{item.term}:</strong> {item.text}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="how-it-works" className="border-t border-border bg-muted/40">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <h2 className="text-2xl font-semibold tracking-tight text-title">How it works</h2>
            <p className="mt-2 max-w-xl text-muted-foreground">
              Three steps from a document to a scored, explained quiz.
            </p>
            <ol className="mt-10 grid gap-5 md:grid-cols-3">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <li key={step.title} className="rounded-2xl border border-border bg-card p-6">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground"
                      >
                        <Icon className="size-5" />
                      </span>
                      <span className="text-xs font-medium text-muted-foreground">Step {index + 1}</span>
                    </div>
                    <h3 className="mt-4 text-base font-semibold text-title">{step.title}</h3>
                    <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{step.text}</p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <section id="privacy" className="border-t border-border">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-20 sm:px-6 md:grid-cols-2">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-title">What happens to your documents</h2>
              <p className="mt-3 leading-7 text-muted-foreground">
                Plain facts about how your material is handled today.
              </p>
            </div>
            <ul className="flex flex-col gap-4 text-sm leading-6 text-foreground">
              {[
                {
                  icon: Shield1Check,
                  text: "Files are stored privately and only you can open your documents, quizzes and results.",
                },
                {
                  icon: Sparkle,
                  text: "To write questions, passages of your document are sent to an AI model hosted on Amazon Bedrock.",
                },
                {
                  icon: QuestionMarkCircle,
                  text: "Scanned, image-only PDFs aren't supported yet — the text must be selectable.",
                },
                {
                  icon: CheckCircle1,
                  text: "Daily limits apply to uploads and quiz generations to keep AI usage fair.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.text} className="flex gap-3">
                    <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-title" />
                    {item.text}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <Wordmark />
          <p>Practice quizzes generated from your own documents.</p>
        </div>
      </footer>
    </div>
  );
}
