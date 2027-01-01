// Plain-text list editing for job descriptions: no I/O, no markup. What is typed
// is exactly what is stored and what the widget shows.

export type ListKind = "bullet" | "number";

const BULLET = /^(\s*)[•*-][ \t]+/;
const NUMBER = /^(\s*)(\d{1,3})[.)][ \t]+/;
const ANY = /^(\s*)(?:[•*-]|\d{1,3}[.)])[ \t]+/;

export interface Edit {
  /** Replace value.slice(from, to) with text, then select the new range. */
  from: number;
  to: number;
  text: string;
  selectionStart: number;
  selectionEnd: number;
}

function selectedLines(value: string, start: number, end: number) {
  const from = value.slice(0, start).lastIndexOf("\n") + 1;
  // A selection ending just after a newline does not include the next line.
  const last = end > start && value[end - 1] === "\n" ? end - 1 : end;
  const next = value.indexOf("\n", last);
  const to = next === -1 ? value.length : next;
  return { from, to, lines: value.slice(from, to).split("\n") };
}

const matches = (line: string, kind: ListKind) =>
  (kind === "bullet" ? BULLET : NUMBER).test(line);

/** Which list the selected lines are all part of, if any. */
export function activeList(
  value: string,
  start: number,
  end: number,
): ListKind | null {
  const lines = selectedLines(value, start, end).lines.filter((l) => l.trim());
  if (!lines.length) return null;
  return (
    (["bullet", "number"] as const).find((kind) =>
      lines.every((line) => matches(line, kind)),
    ) ?? null
  );
}

function replaceLines(
  value: string,
  start: number,
  end: number,
  change: (lines: string[]) => string[],
): Edit {
  const { from, to, lines } = selectedLines(value, start, end);
  const text = change(lines).join("\n");
  const caret = from + text.length;
  return {
    from,
    to,
    text,
    // Keep a multi-line selection selected; otherwise leave the caret at the end.
    selectionStart: start === end ? caret : from,
    selectionEnd: caret,
  };
}

/** Removes list markers, keeping the words and indentation. */
export function clearList(value: string, start: number, end: number): Edit {
  return replaceLines(value, start, end, (lines) =>
    lines.map((line) => line.replace(ANY, "$1")),
  );
}

/** Adds the list marker to the selected lines, or removes it if already there. */
export function toggleList(
  value: string,
  start: number,
  end: number,
  kind: ListKind,
): Edit {
  if (activeList(value, start, end) === kind) {
    return clearList(value, start, end);
  }
  // Continue from a numbered line directly above the selection.
  const before = value.slice(0, selectedLines(value, start, end).from);
  const above = NUMBER.exec(before.split("\n").at(-2) ?? "");

  return replaceLines(value, start, end, (lines) => {
    // One counter per indentation, so nested items are numbered on their own.
    const counters = new Map<number, number>();
    if (above) counters.set(above[1].length, Number(above[2]));
    return lines.map((line) => {
      // Blank lines stay blank, unless the caret is on one.
      if (!line.trim() && lines.length > 1) return line;
      const indent = /^\s*/.exec(line)![0];
      const words = line.replace(ANY, "$1").slice(indent.length);
      // A less indented item ends the nested lists under it.
      for (const depth of counters.keys()) {
        if (depth > indent.length) counters.delete(depth);
      }
      const number = (counters.get(indent.length) ?? 0) + 1;
      counters.set(indent.length, number);
      return `${indent}${kind === "bullet" ? "•" : `${number}.`} ${words}`;
    });
  });
}

/**
 * Enter inside a list: starts the next item, or ends the list from an empty one.
 * Null means the browser should insert its usual newline.
 */
export function continueList(value: string, caret: number): Edit | null {
  const from = value.slice(0, caret).lastIndexOf("\n") + 1;
  const line = value.slice(from, caret);
  const marker = ANY.exec(line)?.[0];
  if (!marker) return null;

  const atLineEnd = caret === value.length || value[caret] === "\n";
  if (line === marker && atLineEnd) {
    return { from, to: caret, text: "", selectionStart: from, selectionEnd: from };
  }

  const numbered = NUMBER.exec(line);
  const next = numbered
    ? marker.replace(numbered[2], String(Number(numbered[2]) + 1))
    : marker;
  let text = `\n${next}`;
  const end = caret + text.length;
  let to = caret;
  if (numbered) {
    // Renumber the items that follow, up to the end of this list.
    const [current, ...following] = value.slice(caret).split("\n");
    let number = Number(numbered[2]) + 1;
    const renumbered: string[] = [];
    for (const item of following) {
      const match = NUMBER.exec(item);
      const depth = /^\s*/.exec(item)![0].length;
      if (item.trim() && depth > numbered[1].length) {
        renumbered.push(item);
      } else if (match && depth === numbered[1].length) {
        number += 1;
        renumbered.push(item.replace(match[2], String(number)));
      } else break;
    }
    if (renumbered.length) {
      const replaced = following.slice(0, renumbered.length);
      to = caret + [current, ...replaced].join("\n").length;
      text += [current, ...renumbered].join("\n");
    }
  }
  return { from: caret, to, text, selectionStart: end, selectionEnd: end };
}
