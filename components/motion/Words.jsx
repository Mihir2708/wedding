import { Fragment } from "react";

/**
 * Splits text into words for animation. Gujarati is never split by letter,
 * because that would break its joined characters.
 */
export default function Words({ children }) {
  return String(children)
    .split(" ")
    .map((word, i) => (
      <Fragment key={i}>
        {i > 0 && " "}
        <span className="word">{word}</span>
      </Fragment>
    ));
}
