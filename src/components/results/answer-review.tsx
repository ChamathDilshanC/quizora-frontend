/**
 * @file answer-review.tsx
 * @description Post-submission review of one question: every option with the user's choice and the
 * correct answer marked (icon + text, not colour alone), the explanation, and the source passage.
 *
 * @author ChamathDilshanC
 * @created 2026-12-10
 * @lastModified 2026-12-10
 * @module components/results
 */
import { CheckCircle1, DoubleQuotesStart1, InfoCircle, XmarkCircle } from "@tailgrids/icons";
import { Badge } from "@/components/tailgrids/badge";
import type { ReviewedQuestion } from "@/lib/api/types";
import { optionLetter } from "@/lib/format";
import { cn } from "@/utils/cn";

/**
 * Quoted passage from the user's document that the question was written from.
 *
 * @param text - passage text (untrusted document content, rendered as plain text only)
 */
export function SourcePassage({ text }: { text: string }) {
  return (
    <figure className="rounded-lg border-l-2 border-input bg-muted px-4 py-3">
      <figcaption className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <DoubleQuotesStart1 aria-hidden="true" className="size-3.5" />
        From your document
      </figcaption>
      <blockquote className="text-sm leading-6 whitespace-pre-line text-foreground">{text}</blockquote>
    </figure>
  );
}

function OptionRow({
  text,
  index,
  isCorrect,
  isChosen,
}: {
  text: string;
  index: number;
  isCorrect: boolean;
  isChosen: boolean;
}) {
  return (
    <li
      className={cn(
        "flex items-start gap-3 rounded-lg border px-3.5 py-2.5 text-sm",
        isCorrect
          ? "border-success/50 bg-success/5"
          : isChosen
            ? "border-destructive/50 bg-destructive/5"
            : "border-border",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-6 shrink-0 items-center justify-center rounded-md border text-xs font-semibold",
          isCorrect
            ? "border-success bg-success text-success-foreground"
            : isChosen
              ? "border-destructive bg-destructive text-destructive-foreground"
              : "border-border text-muted-foreground",
        )}
      >
        {optionLetter(index)}
      </span>
      <span className="flex-1 leading-6 text-title">{text}</span>
      <span className="flex shrink-0 flex-wrap justify-end gap-1.5">
        {isChosen ? (
          <Badge
            variant={isCorrect ? "success" : "destructive"}
            leadingIcon={isCorrect ? <CheckCircle1 aria-hidden="true" /> : <XmarkCircle aria-hidden="true" />}
          >
            Your answer
          </Badge>
        ) : null}
        {isCorrect && !isChosen ? (
          <Badge variant="success" leadingIcon={<CheckCircle1 aria-hidden="true" />}>
            Correct answer
          </Badge>
        ) : null}
      </span>
    </li>
  );
}

/**
 * @param item - the reviewed question returned by the server after submission
 * @param number - one-based display number
 */
export function AnswerReview({ item, number }: { item: ReviewedQuestion; number: number }) {
  const headingId = `review-${item.questionId}`;
  const unanswered = item.selectedIndex === null;
  return (
    <article aria-labelledby={headingId} className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-muted-foreground">Question {number}</span>
        {item.correct ? (
          <Badge variant="success" leadingIcon={<CheckCircle1 aria-hidden="true" />}>
            Correct
          </Badge>
        ) : unanswered ? (
          <Badge variant="secondary" leadingIcon={<InfoCircle aria-hidden="true" />}>
            Not answered
          </Badge>
        ) : (
          <Badge variant="destructive" leadingIcon={<XmarkCircle aria-hidden="true" />}>
            Incorrect
          </Badge>
        )}
      </div>
      <h3 id={headingId} className="text-base leading-7 font-medium text-title sm:text-lg">
        {item.text}
      </h3>
      <ul className="mt-4 flex flex-col gap-2" aria-label="Options">
        {item.options.map((option, index) => (
          <OptionRow
            key={index}
            text={option}
            index={index}
            isCorrect={index === item.correctIndex}
            isChosen={index === item.selectedIndex}
          />
        ))}
      </ul>
      <div className="mt-5 flex flex-col gap-3">
        <div>
          <p className="text-sm font-semibold text-title">Explanation</p>
          <p className="mt-1 text-sm leading-6 text-foreground">{item.explanation}</p>
        </div>
        {item.sourcePassage ? <SourcePassage text={item.sourcePassage} /> : null}
      </div>
    </article>
  );
}
