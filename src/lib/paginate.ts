/** Splits a chapter's text into book pages. Pure, so the server and the browser agree on the page count. */
const LINE = 46;

function cost(block: string): number {
  if (block.startsWith("![")) return Infinity;
  if (block.startsWith("#")) return 3;
  return block.split("\n").reduce((n, line) => n + Math.max(1, Math.ceil(line.length / LINE)), 0) + 1;
}

/** Breaks one over-long paragraph at sentence ends so it can flow across pages. */
function splitLong(block: string, capacity: number): string[] {
  if (block.includes("\n") || block.startsWith("#") || block.startsWith("![") || cost(block) <= capacity) return [block];
  const sentences = block.match(/[^.!?।॥]+[.!?।॥]+["”’)]*\s*|[^.!?।॥]+$/g) ?? [block];
  const out: string[] = [];
  let cur = "";
  for (const s of sentences) {
    if (cur !== "" && cost(cur + s) > capacity * 0.6) { out.push(cur.trim()); cur = ""; }
    cur += s;
  }
  if (cur.trim() !== "") out.push(cur.trim());
  return out;
}

export function paginate(text: string, capacity = 24, firstCapacity = capacity): string[] {
  const blocks = text.split(/\n{2,}/).map((b) => b.trim()).filter((b) => b !== "").flatMap((b) => splitLong(b, capacity));
  const pages: string[][] = [];
  let page: string[] = [];
  let used = 0;
  const flush = () => { if (page.length > 0) { pages.push(page); page = []; used = 0; } };
  for (const block of blocks) {
    const c = cost(block);
    const limit = pages.length === 0 ? firstCapacity : capacity;
    if (c === Infinity) { flush(); pages.push([block]); continue; }
    if (used + c > limit && page.length > 0) {
      // A heading must not be the last thing on a page: carry it over with its text.
      const last = page[page.length - 1];
      const carry = last !== undefined && last.startsWith("#") && page.length > 1 ? page.pop() : undefined;
      flush();
      if (carry !== undefined) { page.push(carry); used = cost(carry); }
    }
    page.push(block);
    used += c;
  }
  flush();
  return pages.length > 0 ? pages.map((p) => p.join("\n\n")) : [""];
}
