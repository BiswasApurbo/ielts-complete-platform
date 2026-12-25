import type { Drill, Passage } from "@/lib/types";

export const passage: Passage = {
  id: "r3",
  title: "What the Sleeping Brain Keeps",
  subtitle: "How a night's rest sorts, stores and sometimes changes what we have learnt",
  topic: "Psychology and education",
  paragraphs: [
    {
      label: "A",
      text: "For much of the twentieth century, students of memory treated sleep as little more than an absence: a period in which nothing new was learnt and, consequently, nothing old was disturbed. That sleep helps people to remember was not in doubt. Volunteers who slept after memorising a list consistently recalled more of it than those who had stayed awake for the same number of hours. The usual explanation, however, was a passive one. Waking life, it was argued, fills the mind with fresh impressions that interfere with older ones, and the sleeper is merely sheltered from this interference. On such a view, resting quietly in a darkened room ought to serve almost as well as going to bed.",
    },
    {
      label: "B",
      text: "That interpretation has steadily given way to one in which the sleeping brain performs work of its own. Recordings from the brains of rats have shown that cells which fire in a particular order while an animal explores a maze fire again in the same order, though much faster, when it subsequently sleeps. This replay is centred on the hippocampus, a structure that takes in new experience rapidly but is thought to hold it only temporarily. It is accompanied by activity in the cortex, where lasting knowledge is believed to reside. Many researchers now suppose that this nightly dialogue allows a memory to be copied from the provisional store into the permanent one, gradually freeing the first to learn again.",
    },
    {
      label: "C",
      text: "Much of this traffic takes place in deep, or slow-wave, sleep, which dominates the early part of the night. During this stage, large groups of cells in the cortex alternate between silence and activity about once a second. Brief bursts of a faster rhythm, known as spindles, tend to ride on the crests of these slow waves, and the replay in the hippocampus is in turn fitted inside the spindles. What appears to matter is less the quantity of any one rhythm than the precision with which the three coincide. In older adults the slow waves and the spindles tend to drift out of step. When the neurologist Marta Selwyn examined 64 people over the age of sixty, she found that the extent of this mismatch predicted overnight forgetting better than the number of hours slept.",
    },
    {
      label: "D",
      text: "If timing is crucial, it might be possible to intervene. The psychologist Daniel Achterberg asked volunteers to learn a number of routes through a virtual town, each accompanied by its own short tune. While the volunteers were in slow-wave sleep, half of the tunes were played again, so softly that nobody woke. The next morning the routes belonging to those tunes were followed with fewer errors, although none of the participants realised that anything had been played. Achterberg nevertheless cautions against commercial enthusiasm. Devices that promise to teach a language overnight misrepresent the evidence, he says, because his cues strengthened only what had already been learnt while awake. Moreover, when the tunes were played out of phase with the slow waves, they had no effect at all.",
    },
    {
      label: "E",
      text: "Nor does the brain preserve everything that it has met during the day. In experiments directed by Leila Moreau, participants studied two sets of word pairs and were informed, shortly before going to bed, that only one set would be tested, with a small payment for each correct answer. By morning the rewarded set had been retained far better, whereas the other had faded almost as much as it did in a group kept awake. Moreau concludes that sleep behaves less like a photocopier than like an editor, who keeps what is likely to be useful and lets the rest go. The selection does not always serve our interests: in anxious people, unpleasant memories may be among those marked for keeping.",
    },
    {
      label: "F",
      text: "Sleep may also rewrite. Memories are not simply strengthened overnight; features shared by several experiences seem to be extracted and joined to existing knowledge, while incidental detail is discarded. This may explain why people occasionally wake with the solution to a problem that defeated them the evening before. The process has a price, however. After a night's sleep, volunteers in Moreau's laboratory were more confident, and more often mistaken, than others who had stayed awake, when asked whether a word closely related to those on a studied list had actually appeared on it. The brain had kept the gist and, in doing so, had supplied a plausible detail that was false.",
    },
    {
      label: "G",
      text: "The practical lessons are tempting but call for care. In many countries secondary schools begin early, although the body clock shifts later during adolescence, so that teenagers are woken before their night is complete. In a trial led by the education researcher Owen Tadesse, eleven schools delayed the first lesson by 50 minutes for a year. Pupils slept for 30 minutes longer on average and attendance improved, but examination marks rose only slightly, and only in subjects taught before noon. Sleep, Tadesse points out, cannot consolidate a lesson that was never properly understood. His advice to students is more modest: to divide revision over several evenings, each followed by a normal night, instead of gathering it into one long session that steals the very hours in which the work would have been made permanent.",
    },
  ],
};

export const drills: Drill[] = [
  {
    id: "r3-headings",
    module: "reading",
    type: "matching-headings",
    sourceId: "r3",
    title: "What the Sleeping Brain Keeps: headings",
    instructions:
      "The passage has seven paragraphs, A-G. Choose the correct heading for each paragraph from the list of headings below. There are more headings than you need.",
    options: [
      { key: "i", text: "Choosing what is worth saving" },
      { key: "ii", text: "Why dreams are so quickly forgotten" },
      { key: "iii", text: "Sleep seen as simple protection" },
      { key: "iv", text: "Realistic expectations for schools and students" },
      { key: "v", text: "The importance of rhythms that work together" },
      { key: "vi", text: "Comparing the sleep needs of animals and humans" },
      { key: "vii", text: "Better understanding at the cost of accuracy" },
      { key: "viii", text: "Moving memories from one store to another" },
      { key: "ix", text: "Helping memory from outside, within limits" },
      { key: "x", text: "The best length for a daytime rest" },
    ],
    questions: [
      {
        id: "r3-headings-1",
        prompt: "Paragraph A",
        answer: ["iii"],
        evidence: {
          ref: "A",
          quote:
            "Waking life, it was argued, fills the mind with fresh impressions that interfere with older ones, and the sleeper is merely sheltered from this interference.",
        },
        explanation:
          "The old idea was that sleep only shelters, or protects, memories. Heading x may look right because of the darkened room, but the text never discusses how long a rest should be.",
        trap: "synonym-swap",
      },
      {
        id: "r3-headings-2",
        prompt: "Paragraph B",
        answer: ["viii"],
        evidence: {
          ref: "B",
          quote:
            "Many researchers now suppose that this nightly dialogue allows a memory to be copied from the provisional store into the permanent one, gradually freeing the first to learn again.",
        },
        explanation:
          "The main idea is that a memory goes from a short-term store to a permanent one. Rats are only used as evidence, and their sleep needs are not compared with ours, so vi is wrong.",
        trap: "detail-vs-main-idea",
      },
      {
        id: "r3-headings-3",
        prompt: "Paragraph C",
        answer: ["v"],
        evidence: {
          ref: "C",
          quote:
            "What appears to matter is less the quantity of any one rhythm than the precision with which the three coincide.",
        },
        explanation:
          "Coincide means happen at the same time, so the rhythms must work together. The older adults are an example of what happens when they do not.",
        trap: "synonym-swap",
      },
      {
        id: "r3-headings-4",
        prompt: "Paragraph D",
        answer: ["ix"],
        evidence: {
          ref: "D",
          quote:
            "Devices that promise to teach a language overnight misrepresent the evidence, he says, because his cues strengthened only what had already been learnt while awake.",
        },
        explanation:
          "Sounds from outside helped memory, but only for things already learnt. That is the limit in heading ix. Heading v is about natural rhythms, which is the main idea of the paragraph before.",
        trap: "detail-vs-main-idea",
      },
      {
        id: "r3-headings-5",
        prompt: "Paragraph E",
        answer: ["i"],
        evidence: {
          ref: "E",
          quote:
            "Moreau concludes that sleep behaves less like a photocopier than like an editor, who keeps what is likely to be useful and lets the rest go.",
        },
        explanation:
          "The paragraph is about the brain keeping useful things and dropping others. Heading vii is wrong because nothing here is about memories becoming false.",
        trap: "synonym-swap",
      },
      {
        id: "r3-headings-6",
        prompt: "Paragraph F",
        answer: ["vii"],
        evidence: {
          ref: "F",
          quote: "The brain had kept the gist and, in doing so, had supplied a plausible detail that was false.",
        },
        explanation:
          "Sleep helps us see the general idea and solve problems, but it can add false details. Heading i is close, but it covers only the lost detail and not the mistakes.",
        trap: "detail-vs-main-idea",
      },
      {
        id: "r3-headings-7",
        prompt: "Paragraph G",
        answer: ["iv"],
        evidence: { ref: "G", quote: "The practical lessons are tempting but call for care." },
        explanation:
          "The paragraph gives small school results and modest advice, so we should not expect too much. Heading x is wrong because the text talks about night sleep, not rest in the day.",
        trap: "synonym-swap",
      },
    ],
  },
  {
    id: "r3-information",
    module: "reading",
    type: "matching-information",
    sourceId: "r3",
    title: "What the Sleeping Brain Keeps: find the information",
    instructions: "Which paragraph contains the following information? Choose the correct letter, A-G. No letter is used more than once.",
    options: ["A", "B", "C", "D", "E", "F", "G"].map((key) => ({ key, text: `Paragraph ${key}` })),
    questions: [
      {
        id: "r3-information-1",
        prompt: "a warning about products that make false promises",
        answer: ["D"],
        evidence: {
          ref: "D",
          quote: "Devices that promise to teach a language overnight misrepresent the evidence",
        },
        explanation:
          "Devices are products, and misrepresent the evidence means they do not tell the truth. Paragraph G also asks for care, but it is about schools, not products.",
        trap: "synonym-swap",
      },
      {
        id: "r3-information-2",
        prompt: "a description of brain activity in creatures other than humans",
        answer: ["B"],
        evidence: {
          ref: "B",
          quote:
            "Recordings from the brains of rats have shown that cells which fire in a particular order while an animal explores a maze fire again in the same order",
        },
        explanation:
          "Only this paragraph describes an animal study, with rats in a maze. The virtual town in paragraph D may remind you of a maze, but people did that test.",
        trap: "mentioned-not-answer",
      },
      {
        id: "r3-information-3",
        prompt: "a comparison between sleep and a person who does a certain job",
        answer: ["E"],
        evidence: { ref: "E", quote: "sleep behaves less like a photocopier than like an editor" },
        explanation:
          "An editor is a person with a job, and sleep is compared with one. Paragraph F says sleep may rewrite, but it does not name a worker.",
        trap: "synonym-swap",
      },
      {
        id: "r3-information-4",
        prompt: "an example of people feeling sure about something that was wrong",
        answer: ["F"],
        evidence: { ref: "F", quote: "volunteers in Moreau's laboratory were more confident, and more often mistaken" },
        explanation:
          "Confident means sure and mistaken means wrong. Moreau's other study is in paragraph E, but there people forgot words. They did not make false memories.",
        trap: "synonym-swap",
      },
      {
        id: "r3-information-5",
        prompt: "a reference to a physical change that happens in the teenage years",
        answer: ["G"],
        evidence: { ref: "G", quote: "the body clock shifts later during adolescence" },
        explanation:
          "Adolescence is the teenage years, and the body clock changes then. Paragraph C also links sleep to age, but it is about people over sixty.",
        trap: "mentioned-not-answer",
      },
    ],
  },
  {
    id: "r3-mcq",
    module: "reading",
    type: "multiple-choice",
    sourceId: "r3",
    title: "What the Sleeping Brain Keeps: multiple choice",
    instructions: "Choose the correct letter or letters. Choose ONE answer unless the question asks for TWO.",
    questions: [
      {
        id: "r3-mcq-1",
        prompt: "According to the older explanation, sleep helped memory because",
        options: [
          { key: "A", text: "the brain repeated each lesson during the night." },
          { key: "B", text: "darkness made it easier for people to concentrate." },
          { key: "C", text: "no new information came in to compete with the old." },
          { key: "D", text: "people who slept had been given shorter lists to memorise." },
        ],
        answer: ["C"],
        evidence: {
          ref: "A",
          quote:
            "Waking life, it was argued, fills the mind with fresh impressions that interfere with older ones, and the sleeper is merely sheltered from this interference.",
        },
        explanation:
          "In the old view, sleep kept new impressions away from old memories. A is the newer idea from the next paragraph, so it does not answer this question.",
        trap: "mentioned-not-answer",
      },
      {
        id: "r3-mcq-2",
        prompt: "What did recordings from sleeping rats show?",
        options: [
          { key: "A", text: "An earlier pattern was repeated at a higher speed." },
          { key: "B", text: "The order in which the cells fired was reversed." },
          { key: "C", text: "The cortex became quiet while the hippocampus was active." },
          { key: "D", text: "Cells that had been used in the maze stopped firing." },
        ],
        answer: ["A"],
        evidence: { ref: "B", quote: "fire again in the same order, though much faster, when it subsequently sleeps" },
        explanation:
          "The cells fired again in the same order but faster. B is wrong because the order stayed the same, and C is wrong because the cortex was active too.",
        trap: "reversed-meaning",
      },
      {
        id: "r3-mcq-3",
        prompt: "Which TWO statements are true of Achterberg's experiment?",
        choose: 2,
        options: [
          { key: "A", text: "Half of the volunteers heard music while they slept." },
          { key: "B", text: "The volunteers did not know that tunes had been played at night." },
          { key: "C", text: "The tunes taught the volunteers routes that they had not seen before." },
          { key: "D", text: "The improvement could still be measured several weeks later." },
          { key: "E", text: "The tunes helped only if they were timed to match the slow waves." },
        ],
        answer: ["B", "E"],
        evidence: {
          ref: "D",
          quote: "Moreover, when the tunes were played out of phase with the slow waves, they had no effect at all.",
        },
        explanation:
          "B is right because nobody realised that anything had been played. E is right because badly timed tunes did nothing. A is a trap: half of the tunes were played, not to half of the people.",
        trap: "number-mix-up",
      },
      {
        id: "r3-mcq-4",
        prompt: "What did the word-list test in paragraph F show?",
        options: [
          { key: "A", text: "Confident people have better memories than others." },
          { key: "B", text: "Closely related words are the hardest ones to learn." },
          { key: "C", text: "A night's sleep removes most errors from what we remember." },
          { key: "D", text: "Sleep can lead people to remember things that did not happen." },
        ],
        answer: ["D"],
        evidence: {
          ref: "F",
          quote: "The brain had kept the gist and, in doing so, had supplied a plausible detail that was false.",
        },
        explanation:
          "After sleep, people said they had seen words that were not on the list. A is wrong because the confident answers were more often mistaken.",
        trap: "reversed-meaning",
      },
      {
        id: "r3-mcq-5",
        prompt: "What happened when schools in Tadesse's trial started later?",
        options: [
          { key: "A", text: "Pupils gained an extra 50 minutes of sleep each night." },
          { key: "B", text: "Marks improved a little in some subjects." },
          { key: "C", text: "More pupils were absent in the mornings." },
          { key: "D", text: "Results rose most in subjects taught after noon." },
        ],
        answer: ["B"],
        evidence: {
          ref: "G",
          quote: "examination marks rose only slightly, and only in subjects taught before noon",
        },
        explanation:
          "Marks went up slightly, and only in morning subjects. A mixes up two numbers: school began 50 minutes later, but pupils slept only 30 minutes more.",
        trap: "number-mix-up",
      },
    ],
  },
  {
    id: "r3-summary",
    module: "reading",
    type: "summary-completion",
    sourceId: "r3",
    title: "How a memory is stored at night (word bank)",
    instructions:
      "Complete the summary using the list of words, A-J, below. There are more words than you need, and no word is used more than once.",
    options: [
      { key: "A", text: "erased" },
      { key: "B", text: "together" },
      { key: "C", text: "length" },
      { key: "D", text: "temporary" },
      { key: "E", text: "capacity" },
      { key: "F", text: "slowly" },
      { key: "G", text: "transferred" },
      { key: "H", text: "depth" },
      { key: "I", text: "uncoordinated" },
      { key: "J", text: "accurate" },
    ],
    body: "The hippocampus learns quickly, but the storage it offers is believed to be [[1]]. During sleep, memories seem to be [[2]] to the cortex, and this leaves the hippocampus with more [[3]] for new learning. For the process to succeed, three brain rhythms need to happen [[4]]. In older people, two of these rhythms often become [[5]]. Selwyn found that this problem was a better guide to forgetting than the [[6]] of a person's sleep.",
    questions: [
      {
        id: "r3-summary-1",
        prompt: "Gap 1: the kind of storage in the hippocampus",
        answer: ["D"],
        evidence: {
          ref: "B",
          quote: "a structure that takes in new experience rapidly but is thought to hold it only temporarily",
        },
        explanation:
          "Only temporarily gives you the adjective temporary. Accurate also fits the grammar, but the text says nothing about how exact this store is.",
        trap: "grammar-fit",
      },
      {
        id: "r3-summary-2",
        prompt: "Gap 2: what happens to memories during sleep",
        answer: ["G"],
        evidence: {
          ref: "B",
          quote: "allows a memory to be copied from the provisional store into the permanent one",
        },
        explanation:
          "Copied from one store into another means transferred. Erased is wrong because the memory is kept, and you cannot say erased to the cortex.",
        trap: "synonym-swap",
      },
      {
        id: "r3-summary-3",
        prompt: "Gap 3: what the hippocampus has more of",
        answer: ["E"],
        evidence: { ref: "B", quote: "gradually freeing the first to learn again" },
        explanation:
          "If the first store is freed, it has more space, or capacity, to learn. Depth and length are nouns too, but they do not mean space for learning.",
        trap: "synonym-swap",
      },
      {
        id: "r3-summary-4",
        prompt: "Gap 4: how the three rhythms need to happen",
        answer: ["B"],
        evidence: { ref: "C", quote: "the precision with which the three coincide" },
        explanation:
          "Coincide means happen together. Slowly is a trap because of the words slow waves, but the spindles are a faster rhythm.",
        trap: "mentioned-not-answer",
      },
      {
        id: "r3-summary-5",
        prompt: "Gap 5: what the rhythms become in older people",
        answer: ["I"],
        evidence: {
          ref: "C",
          quote: "In older adults the slow waves and the spindles tend to drift out of step.",
        },
        explanation:
          "Out of step means not working together, so uncoordinated is right. Erased is too strong, because the rhythms are still there.",
        trap: "synonym-swap",
      },
      {
        id: "r3-summary-6",
        prompt: "Gap 6: the weaker guide to forgetting",
        answer: ["C"],
        evidence: {
          ref: "C",
          quote: "the extent of this mismatch predicted overnight forgetting better than the number of hours slept",
        },
        explanation:
          "The number of hours slept is the length of sleep. Depth is a trap because deep sleep is in the paragraph, but Selwyn compared the mismatch with hours.",
        trap: "mentioned-not-answer",
      },
    ],
  },
  {
    id: "r3-sentence",
    module: "reading",
    type: "sentence-completion",
    sourceId: "r3",
    title: "What the Sleeping Brain Keeps: complete the sentences",
    instructions: "Complete the sentences below. Write NO MORE THAN TWO WORDS from the passage for each answer.",
    maxWords: 2,
    questions: [
      {
        id: "r3-sentence-1",
        prompt: "In Achterberg's study, every route was linked with a different ____.",
        answer: ["short tune", "tune"],
        evidence: { ref: "D", quote: "each accompanied by its own short tune" },
        explanation:
          "Its own means a different one for each route, and the thing is a short tune. Town is wrong because all the routes were in one town.",
        trap: "synonym-swap",
      },
      {
        id: "r3-sentence-2",
        prompt: "People in Moreau's study were offered a ____ for every right answer.",
        answer: ["small payment", "payment"],
        evidence: { ref: "E", quote: "with a small payment for each correct answer" },
        explanation:
          "Correct means right, and people got a small payment. Rewarded is in the next sentence, but it is not a noun, so it does not fit after a.",
        trap: "grammar-fit",
      },
      {
        id: "r3-sentence-3",
        prompt: "In people who suffer from anxiety, sleep may save ____ memories.",
        answer: ["unpleasant"],
        evidence: { ref: "E", quote: "in anxious people, unpleasant memories may be among those marked for keeping" },
        explanation:
          "Marked for keeping means saved, and the memories are unpleasant ones. Useful is wrong because the text says this choice does not always help us.",
        trap: "reversed-meaning",
      },
      {
        id: "r3-sentence-4",
        prompt: "Tadesse says that sleep cannot help pupils to remember a ____ that they did not understand.",
        answer: ["lesson"],
        evidence: { ref: "G", quote: "cannot consolidate a lesson that was never properly understood" },
        explanation:
          "Consolidate means make a memory strong, and the text says this fails for a lesson that was not understood. You need a singular noun after a.",
        trap: "grammar-fit",
      },
      {
        id: "r3-sentence-5",
        prompt: "Tadesse recommends that students spread their ____ over a number of evenings.",
        answer: ["revision"],
        evidence: { ref: "G", quote: "to divide revision over several evenings" },
        explanation:
          "Divide over several evenings means spread over a number of evenings. The thing to spread is revision. Long session is what he tells students to avoid.",
        trap: "reversed-meaning",
      },
    ],
  },
];
