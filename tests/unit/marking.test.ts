import { describe, expect, it } from "vitest";
import {
  countAnswerWords, editDistance, inputKind, isOverLimit, markDrill, markLetters, markText, markTfng, normaliseAnswer, trapFor,
} from "@/lib/marking";
import { drill } from "./helpers";

describe("normaliseAnswer", () => {
  it.each([
    ["  The  River ", "river"],
    ["salt-water", "salt water"],
    ["Fifteen", "15"],
    ["twenty-five", "25"],
    ["third", "3rd"],
    ["1,200", "1200"],
    ["two hundred", "200"],
    ["9.30 am", "9:30am"],
    ["March 12th", "12 March"],
    ["12th of March", "March 12"],
    ["color", "colour"],
    ["farmer\u2019s", "farmer's"],
    ["80 %", "80%"],
    ["wood.", "wood"],
  ])("%s equals %s", (a, b) => expect(normaliseAnswer(a)).toBe(normaliseAnswer(b)));

  it.each([
    ["15", "50"],
    ["9:30", "9:50"],
    ["12 March", "13 March"],
    ["1.5", "15"],
    ["a", "b"],
  ])("%s does not equal %s", (a, b) => expect(normaliseAnswer(a)).not.toBe(normaliseAnswer(b)));

  it("keeps a lone article, so 'a' is not an empty answer", () => expect(normaliseAnswer("a")).toBe("a"));
});

describe("markText", () => {
  it("accepts any listed form", () => {
    expect(markText("lorry", ["truck", "lorry"])).toBe("correct");
  });
  it("gives no mark for a spelling slip but says it was close", () => {
    expect(markText("goverment", ["government"])).toBe("near-spelling");
    expect(markText("recieve", ["receive"])).toBe("near-spelling");
  });
  it("does not call short or numeric answers near misses", () => {
    expect(markText("cat", ["cut"])).toBe("wrong");
    expect(markText("1984", ["1985"])).toBe("wrong");
  });
  it("detects singular and plural", () => {
    expect(markText("root", ["roots"])).toBe("near-plural");
    expect(markText("cities", ["city"])).toBe("near-plural");
    expect(markText("boxes", ["box"])).toBe("near-plural");
  });
  it("is blank for spaces and punctuation only", () => {
    expect(markText("  ", ["x"])).toBe("blank");
    expect(markText("...", ["x"])).toBe("blank");
  });
  it("applies the word limit before anything else", () => {
    expect(markText("the big river", ["river"], { maxWords: 2 })).toBe("over-limit");
    expect(markText("the river", ["river"], { maxWords: 2 })).toBe("correct");
    expect(markText("the river", ["river"], { maxWords: 1 })).toBe("over-limit");
  });
  it("lets a number sit on top of the word limit only when allowed", () => {
    expect(isOverLimit("12 March", { maxWords: 1, allowNumber: true })).toBe(false);
    expect(isOverLimit("12 March", { maxWords: 1 })).toBe(true);
    expect(isOverLimit("12 March 2020", { maxWords: 1, allowNumber: true })).toBe(true);
  });
  it("counts a hyphenated word as one", () => {
    expect(countAnswerWords("salt-water lake")).toBe(2);
    expect(markText("salt-water", ["salt water"], { maxWords: 1 })).toBe("correct");
  });
});

describe("TFNG", () => {
  it("marks full words and short forms", () => {
    expect(markTfng("TRUE", "TRUE")).toBe("correct");
    expect(markTfng("ng", "NOT GIVEN")).toBe("correct");
    expect(markTfng("not  given", "NOT GIVEN")).toBe("correct");
  });
  it("keeps FALSE and NOT GIVEN apart", () => {
    expect(markTfng("FALSE", "NOT GIVEN")).toBe("wrong");
    expect(markTfng("NOT GIVEN", "FALSE")).toBe("wrong");
  });
  it("is blank with no answer", () => expect(markTfng(undefined, "TRUE")).toBe("blank"));
});

describe("letters", () => {
  it("marks headings by key, ignoring case", () => {
    expect(markLetters(["IV"], ["iv"])).toEqual({ status: "correct", marks: 1 });
    expect(markLetters(["v"], ["iv"])).toEqual({ status: "wrong", marks: 0 });
  });
  it("gives one mark per correct letter in any order", () => {
    expect(markLetters(["D", "B"], ["B", "D"])).toEqual({ status: "correct", marks: 2 });
    expect(markLetters(["B", "A"], ["B", "D"])).toEqual({ status: "wrong", marks: 1 });
    expect(markLetters(["B"], ["B", "D"])).toEqual({ status: "wrong", marks: 1 });
  });
  it("gives nothing for choosing too many, and ignores repeats", () => {
    expect(markLetters(["A", "B", "D"], ["B", "D"]).marks).toBe(0);
    expect(markLetters(["B", "B"], ["B"])).toEqual({ status: "correct", marks: 1 });
  });
});

describe("markDrill", () => {
  const headings = drill(
    { type: "matching-headings", options: ["i", "ii", "iii", "iv"].map((key) => ({ key, text: key })) },
    [["ii"], ["iv"]],
  );
  it("scores matching headings", () => {
    const s = markDrill(headings, { q1: ["ii"], q2: ["i"] });
    expect([s.score, s.total]).toEqual([1, 2]);
    expect(s.results.map((r) => r.status)).toEqual(["correct", "wrong"]);
  });
  it("adds two marks for choose-two questions", () => {
    const d = drill({ type: "multiple-choice" }, [["A", "C"], ["B"]]);
    d.questions[0].choose = 2;
    const s = markDrill(d, { q1: ["C", "A"], q2: [] });
    expect([s.score, s.total]).toEqual([2, 3]);
    expect(s.results[1].status).toBe("blank");
  });
  it("uses letters for a word bank and text without one", () => {
    const text = drill({ type: "summary-completion", maxWords: 1 }, [["salt"]]);
    expect(inputKind(text)).toBe("text");
    expect(inputKind({ ...text, options: [{ key: "A", text: "salt" }] })).toBe("list");
  });
  it("never crashes on missing answers", () => {
    expect(markDrill(headings, {}).score).toBe(0);
  });
});

describe("trapFor", () => {
  const base = { questionId: "q", given: ["x"], marks: 0, maxMarks: 1, trap: "extreme-word" as const };
  it("names the exact slip", () => {
    expect(trapFor({ ...base, status: "near-spelling" })).toBe("spelling");
    expect(trapFor({ ...base, status: "near-plural" })).toBe("singular-plural");
    expect(trapFor({ ...base, status: "over-limit" })).toBe("word-limit");
    expect(trapFor({ ...base, status: "wrong" })).toBe("extreme-word");
    expect(trapFor({ ...base, status: "correct", marks: 1 })).toBeNull();
  });
});

it("editDistance counts a swap as one slip", () => {
  expect(editDistance("recieve", "receive")).toBe(1);
  expect(editDistance("", "abc")).toBe(3);
});
