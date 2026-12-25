import type { Drill, Passage } from "@/lib/types";

export const passage: Passage = {
  id: "r1",
  title: "Inviting the Sea In",
  subtitle: "Why some coastal authorities are opening the walls that earlier generations built",
  topic: "Environment and engineering",
  paragraphs: [
    {
      label: "A",
      text: "For much of the past thousand years, the standard response of lowland communities to a threatening sea has been to build an earthen bank, drain the ground behind it and raise the bank whenever it proved too low. The approach turned large areas of tidal marsh into farmland, and around the North Sea it shaped whole regional economies. It also created a slow and largely unnoticed problem. Once cut off from the tide, reclaimed land no longer receives the sediment that each flood would have left behind; at the same time, its drained soils dry out and shrink. The ground therefore sinks while the sea outside the bank continues to rise, so that every increase in the height of the wall protects a deeper basin, and the consequences of a single breach become more severe.",
    },
    {
      label: "B",
      text: "The wall does harm on its seaward side as well. An undisturbed saltmarsh is not fixed in place: as sea level rises it tends to migrate inland, its upper edge colonising slightly higher ground while its lower edge is worn away. A sea wall prevents this retreat. Caught between rising water and an immovable structure, the marsh becomes progressively narrower, a process known to coastal scientists as 'coastal squeeze'. The loss matters to engineers no less than to naturalists, because a wall fronted by a wide marsh is struck by much smaller waves than one that meets the sea directly. In removing the marsh, the wall gradually destroys its own first line of defence.",
    },
    {
      label: "C",
      text: "How a marsh weakens waves has been studied in some detail. As a wave passes from open water onto the marsh platform, the abrupt reduction in depth causes it to break or lose height. What remains must then push through stiff stems, and the resulting friction removes energy from the moving water. In large laboratory flumes this effect persists even under storm conditions, although it declines as the water deepens and the plants are bent flat. Field measurements by the hydrologist Ines Falkner, taken along a 160-metre line in the Morven estuary, showed that the first forty metres of vegetation on the seaward side accounted for more than half of the total reduction in wave height. Below ground, meanwhile, a dense mat of roots binds the sediment, so that the surface generally survives a storm even when the plants above it have been stripped away.",
    },
    {
      label: "D",
      text: "Since the early 1990s a number of coastal authorities, particularly in Britain, Germany and the Netherlands, have experimented with reversing the old policy. The technique is called managed realignment. A new bank is first constructed further inland, usually where the land rises naturally and a lower structure will suffice. Shallow channels are then dug across the old fields to help water drain away, since compacted agricultural soil absorbs it poorly. Only after that is the original wall opened, normally at one or more chosen points rather than along its whole length, because the remaining sections shelter the young marsh from waves. The tide does the rest, delivering mud and seeds free of charge. Planting is seldom necessary: where an established marsh lies nearby, the first salt-tolerant species commonly appear within two growing seasons.",
    },
    {
      label: "E",
      text: "What emerges is not an exact copy of what was lost. At Sallow Point, where 90 hectares of arable land were returned to the tide, the ecologist Tomas Weir has spent fifteen years comparing the new marsh with an ancient one beside it. By the end of that period plant cover was equally extensive on both, and juvenile fish used the new creeks in similar numbers. Yet the variety of plant species remained lower, and those typical of the drier, upper marsh were scarce. Weir attributes this to the soil: decades of ploughing with heavy machinery had left a dense layer through which water moves slowly, so that the ground stays waterlogged and short of oxygen. He argues that creating small mounds before the wall is breached would be an inexpensive remedy, though the idea has yet to be tested at full scale.",
    },
    {
      label: "F",
      text: "The financial argument is rarely as simple as supporters suggest. The initial outlay on land, earthworks and a new bank can exceed the price of strengthening an existing wall, and the benefits arrive slowly. The economist Priya Lindqvist, who reviewed eighteen schemes, found that most became cheaper than conventional defences only after about 25 years, once savings on maintenance had accumulated. The balance shifted considerably, however, when she assigned a value to services that are not bought and sold, such as nursery grounds for commercial fish, cleaner water and the carbon locked in buried mud. On that basis, all but three of the schemes repaid their costs within a decade. Critics answer that such values depend heavily on the assumptions of the person calculating them.",
    },
    {
      label: "G",
      text: "Perhaps the hardest obstacle is neither technical nor financial. Surrendering farmland that earlier generations laboured to win from the sea strikes many residents as a defeat, and consultation that begins after the plans have been drawn tends to confirm their suspicions. The anthropologist Ruth Okembe, who interviewed villagers affected by four schemes, reports that opposition was weakest not where compensation was highest but where local people had helped to choose the location of the new bank. Nor can the method be applied everywhere. Where homes, roads or ports stand immediately behind the wall there is simply no room to retreat, and in such places concrete will remain indispensable. Most planners now regard marshes and walls not as rivals but as partners within a single system of defence.",
    },
  ],
};

export const drills: Drill[] = [
  {
    id: "r1-headings",
    module: "reading",
    type: "matching-headings",
    sourceId: "r1",
    title: "Inviting the Sea In: headings",
    instructions:
      "The passage has seven paragraphs, A-G. Choose the correct heading for paragraphs B-G from the list of headings below. There are more headings than you need.",
    options: [
      { key: "i", text: "Choosing the best plants for a new marsh" },
      { key: "ii", text: "A case that depends on what is counted" },
      { key: "iii", text: "Restored land that still falls short" },
      { key: "iv", text: "A habitat with nowhere to go" },
      { key: "v", text: "The stages of letting the tide return" },
      { key: "vi", text: "A sudden collapse in fish stocks" },
      { key: "vii", text: "Limits set by people and by space" },
      { key: "viii", text: "How shallow ground and plants take the force out of waves" },
      { key: "ix", text: "Disputes over the speed of sea-level rise" },
    ],
    questions: [
      {
        id: "r1-headings-1",
        prompt: "Paragraph B",
        answer: ["iv"],
        evidence: {
          ref: "B",
          quote:
            "Caught between rising water and an immovable structure, the marsh becomes progressively narrower, a process known to coastal scientists as 'coastal squeeze'.",
        },
        explanation:
          "The paragraph explains that the marsh wants to move inland but the wall stops it, so it has nowhere to go. Smaller waves are mentioned too, but only to show why losing the marsh matters.",
        trap: "detail-vs-main-idea",
      },
      {
        id: "r1-headings-2",
        prompt: "Paragraph C",
        answer: ["viii"],
        evidence: { ref: "C", quote: "How a marsh weakens waves has been studied in some detail." },
        explanation:
          "Every part of the paragraph tells you how the marsh makes waves weaker: less depth, stiff stems and roots. It talks about plants, but it never says which plants are best, so heading i is wrong.",
        trap: "synonym-swap",
      },
      {
        id: "r1-headings-3",
        prompt: "Paragraph D",
        answer: ["v"],
        evidence: {
          ref: "D",
          quote: "Only after that is the original wall opened, normally at one or more chosen points rather than along its whole length, because the remaining sections shelter the young marsh from waves.",
        },
        explanation:
          "The words first, then and only after that show steps in order. Heading i looks possible because plants are mentioned at the end, but the text says planting is hardly ever needed.",
        trap: "detail-vs-main-idea",
      },
      {
        id: "r1-headings-4",
        prompt: "Paragraph E",
        answer: ["iii"],
        evidence: { ref: "E", quote: "What emerges is not an exact copy of what was lost." },
        explanation:
          "The new marsh is good in some ways, but it still has fewer kinds of plants than the old one. Heading vi uses the word fish, but the fish numbers in the new marsh were similar, not falling.",
        trap: "mentioned-not-answer",
      },
      {
        id: "r1-headings-5",
        prompt: "Paragraph F",
        answer: ["ii"],
        evidence: {
          ref: "F",
          quote:
            "The balance shifted considerably, however, when she assigned a value to services that are not bought and sold, such as nursery grounds for commercial fish, cleaner water and the carbon locked in buried mud.",
        },
        explanation:
          "The result changes when extra benefits are counted, so the money case depends on what you include. Fish appear only as one example of a benefit, so heading vi does not fit.",
        trap: "synonym-swap",
      },
      {
        id: "r1-headings-6",
        prompt: "Paragraph G",
        answer: ["vii"],
        evidence: {
          ref: "G",
          quote:
            "Where homes, roads or ports stand immediately behind the wall there is simply no room to retreat, and in such places concrete will remain indispensable.",
        },
        explanation:
          "The first half is about people who do not want the change. The second half is about places with no room. Only heading vii covers both halves.",
        trap: "detail-vs-main-idea",
      },
    ],
  },
  {
    id: "r1-tfng",
    module: "reading",
    type: "tfng",
    sourceId: "r1",
    title: "Inviting the Sea In: true, false or not given",
    instructions:
      "Do the following statements agree with the information given in the passage? Choose TRUE if the statement agrees with the information, FALSE if the statement contradicts the information, or NOT GIVEN if there is no information on this.",
    questions: [
      {
        id: "r1-tfng-1",
        prompt: "Drained farmland behind a sea wall becomes lower as time passes.",
        answer: ["TRUE"],
        evidence: { ref: "A", quote: "The ground therefore sinks while the sea outside the bank continues to rise" },
        explanation:
          "The text says the ground sinks, which means it becomes lower. Do not mix it up with the sea and the wall, which both get higher.",
        trap: "synonym-swap",
      },
      {
        id: "r1-tfng-2",
        prompt: "In laboratory tests, marsh plants no longer reduced waves once storm conditions were created.",
        answer: ["FALSE"],
        evidence: { ref: "C", quote: "In large laboratory flumes this effect persists even under storm conditions" },
        explanation:
          "Persists means continues, so the plants still worked in storm conditions. The effect gets weaker in deep water, but it does not stop.",
        trap: "reversed-meaning",
      },
      {
        id: "r1-tfng-3",
        prompt: "Managed realignment schemes in the Netherlands are larger than those in Britain.",
        answer: ["NOT GIVEN"],
        evidence: {
          ref: "D",
          quote:
            "Since the early 1990s a number of coastal authorities, particularly in Britain, Germany and the Netherlands, have experimented with reversing the old policy.",
        },
        explanation:
          "The text names both countries, but it never compares the size of their schemes. It is not False, because nothing in the text says the opposite.",
        trap: "false-vs-not-given",
      },
      {
        id: "r1-tfng-4",
        prompt: "It is usually necessary for workers to put plants into a newly opened site.",
        answer: ["FALSE"],
        evidence: { ref: "D", quote: "Planting is seldom necessary" },
        explanation:
          "Seldom means not often, so planting is usually not needed. The tide brings the seeds by itself.",
        trap: "reversed-meaning",
      },
      {
        id: "r1-tfng-5",
        prompt: "After fifteen years, plants covered as much of the new marsh at Sallow Point as of the old one.",
        answer: ["TRUE"],
        evidence: { ref: "E", quote: "By the end of that period plant cover was equally extensive on both" },
        explanation:
          "Equally extensive means the plants covered the same amount of ground. The number of different species was lower, but this statement is about cover, not variety.",
        trap: "synonym-swap",
      },
      {
        id: "r1-tfng-6",
        prompt: "Some of the villagers Okembe interviewed refused the compensation they were offered.",
        answer: ["NOT GIVEN"],
        evidence: {
          ref: "G",
          quote:
            "opposition was weakest not where compensation was highest but where local people had helped to choose the location of the new bank",
        },
        explanation:
          "The text compares places with high and low compensation, but it does not say if anyone refused the money. People were against some schemes, but that is not the same as refusing payment.",
        trap: "false-vs-not-given",
      },
    ],
  },
  {
    id: "r1-mcq",
    module: "reading",
    type: "multiple-choice",
    sourceId: "r1",
    title: "Inviting the Sea In: multiple choice",
    instructions: "Choose the correct letter or letters. Choose ONE answer unless the question asks for TWO.",
    questions: [
      {
        id: "r1-mcq-1",
        prompt: "What problem with raising sea walls does the writer describe in paragraph A?",
        options: [
          { key: "A", text: "It uses up soil that nearby farms need." },
          { key: "B", text: "It makes any failure of the wall more serious." },
          { key: "C", text: "It encourages communities to drain even more marsh." },
          { key: "D", text: "It increases the sediment that floods leave on the fields." },
        ],
        answer: ["B"],
        evidence: {
          ref: "A",
          quote:
            "every increase in the height of the wall protects a deeper basin, and the consequences of a single breach become more severe",
        },
        explanation:
          "A breach is a break in the wall, and the text says its results become more severe. D is the opposite of the text, because the land stops getting sediment.",
        trap: "synonym-swap",
      },
      {
        id: "r1-mcq-2",
        prompt: "What did Falkner's measurements in the Morven estuary show?",
        options: [
          { key: "A", text: "Waves lost height at a steady rate across the marsh." },
          { key: "B", text: "A marsh must be at least 160 metres wide to reduce waves." },
          { key: "C", text: "Plants that had been bent flat still removed most of the energy." },
          { key: "D", text: "The part nearest the sea did most of the work." },
        ],
        answer: ["D"],
        evidence: {
          ref: "C",
          quote:
            "the first forty metres of vegetation on the seaward side accounted for more than half of the total reduction in wave height",
        },
        explanation:
          "More than half of the drop in wave height happened in the first forty metres on the sea side. The number 160 is only the length of the line she measured, not a width that a marsh needs.",
        trap: "number-mix-up",
      },
      {
        id: "r1-mcq-3",
        prompt: "Which TWO of the following did Lindqvist find when she reviewed the schemes?",
        choose: 2,
        options: [
          { key: "A", text: "Most took about 25 years to become cheaper than ordinary defences." },
          { key: "B", text: "Maintenance cost more than it did for existing walls." },
          { key: "C", text: "Buying the land was the largest single cost." },
          { key: "D", text: "Most paid for themselves within ten years if unpriced benefits were included." },
          { key: "E", text: "Three of the schemes will never repay their costs." },
        ],
        answer: ["A", "D"],
        evidence: { ref: "F", quote: "On that basis, all but three of the schemes repaid their costs within a decade." },
        explanation:
          "A matches the 25 years in the text, and D matches the ten-year result when unsold benefits are counted. E goes too far: three schemes did not repay within ten years, but the text does not say never.",
        trap: "extreme-word",
      },
      {
        id: "r1-mcq-4",
        prompt: "According to Okembe, people were least likely to oppose a scheme when",
        options: [
          { key: "A", text: "they were paid generously for the land that was lost." },
          { key: "B", text: "they were shown plans that had already been completed." },
          { key: "C", text: "they had a say in where the new bank would go." },
          { key: "D", text: "their families had farmed the area for a short time." },
        ],
        answer: ["C"],
        evidence: {
          ref: "G",
          quote:
            "opposition was weakest not where compensation was highest but where local people had helped to choose the location of the new bank",
        },
        explanation:
          "People accepted the scheme more easily when they helped to choose the place for the new bank. A is a trap: the text says high payment was not the key point.",
        trap: "mentioned-not-answer",
      },
    ],
  },
  {
    id: "r1-summary",
    module: "reading",
    type: "summary-completion",
    sourceId: "r1",
    title: "Managed realignment in practice",
    instructions:
      "Complete the summary below. Write ONE WORD ONLY from the passage for each answer.",
    maxWords: 1,
    body: "In managed realignment, a new bank is built further [[1]]. Shallow [[2]] are cut across the fields because farm soil does not take in water well. The old wall is then opened in selected places, and the parts left standing protect the young marsh from [[3]]. The tide supplies mud and [[4]] at no cost. At Sallow Point, however, the ground remained too wet for some plants. Weir suggests that making small [[5]] before the wall is opened could solve this cheaply.",
    questions: [
      {
        id: "r1-summary-1",
        prompt: "Gap 1: where the new bank is built",
        answer: ["inland"],
        evidence: { ref: "D", quote: "A new bank is first constructed further inland" },
        explanation:
          "The new bank is built further inland, which means further from the sea. The word further in the summary points you to the right place.",
        trap: "grammar-fit",
      },
      {
        id: "r1-summary-2",
        prompt: "Gap 2: what is cut across the fields",
        answer: ["channels"],
        evidence: { ref: "D", quote: "Shallow channels are then dug across the old fields to help water drain away" },
        explanation:
          "Dug means cut into the ground, so the answer is channels. You need the plural because the summary says are cut.",
        trap: "singular-plural",
      },
      {
        id: "r1-summary-3",
        prompt: "Gap 3: what the remaining wall protects the marsh from",
        answer: ["waves"],
        evidence: { ref: "D", quote: "the remaining sections shelter the young marsh from waves" },
        explanation:
          "Shelter from means protect from, and the danger named is waves. Tide is wrong because the tide is allowed in and helps the marsh.",
        trap: "synonym-swap",
      },
      {
        id: "r1-summary-4",
        prompt: "Gap 4: what the tide brings as well as mud",
        answer: ["seeds"],
        evidence: { ref: "D", quote: "The tide does the rest, delivering mud and seeds free of charge." },
        explanation:
          "The tide brings two things for free: mud and seeds. Plants is wrong because they grow later, after the seeds arrive.",
        trap: "mentioned-not-answer",
      },
      {
        id: "r1-summary-5",
        prompt: "Gap 5: what Weir suggests making",
        answer: ["mounds"],
        evidence: {
          ref: "E",
          quote:
            "He argues that creating small mounds before the wall is breached would be an inexpensive remedy",
        },
        explanation:
          "Weir wants small mounds, which are little hills, made before the wall is opened. Creeks are in the same paragraph, but he does not suggest making them.",
        trap: "synonym-swap",
      },
    ],
  },
  {
    id: "r1-diagram",
    module: "reading",
    type: "diagram-labelling",
    sourceId: "r1",
    title: "How a saltmarsh weakens a wave",
    instructions: "Complete the diagram below. Write ONE WORD ONLY from the passage for each answer.",
    maxWords: 1,
    diagram: {
      caption: "A wave crossing a saltmarsh, from the open sea to the wall",
      layout: "flow",
      parts: [
        { label: "Open water", text: "The wave moves towards the coast at full height." },
        { label: "Edge of the marsh", text: "There is a sudden loss of [[1]], so the wave breaks or becomes lower." },
        { label: "Among the plants", text: "Stiff stems cause [[2]], which takes energy out of the water." },
        { label: "Under the surface", text: "A thick mat of [[3]] holds the [[4]] together during storms." },
        { label: "Sea wall", text: "Much smaller waves arrive." },
      ],
    },
    questions: [
      {
        id: "r1-diagram-1",
        prompt: "Label 1: what is suddenly lost at the edge of the marsh",
        answer: ["depth"],
        evidence: { ref: "C", quote: "the abrupt reduction in depth causes it to break or lose height" },
        explanation:
          "Abrupt means sudden and reduction means loss, so the missing word is depth. Height is wrong because that is the result, not the cause.",
        trap: "reversed-meaning",
      },
      {
        id: "r1-diagram-2",
        prompt: "Label 2: what the stems cause",
        answer: ["friction"],
        evidence: {
          ref: "C",
          quote: "What remains must then push through stiff stems, and the resulting friction removes energy from the moving water.",
        },
        explanation:
          "The stems create friction, and friction takes energy from the water. Energy is wrong because it is the thing that is removed.",
        trap: "mentioned-not-answer",
      },
      {
        id: "r1-diagram-3",
        prompt: "Label 3: what the mat is made of",
        answer: ["roots"],
        evidence: { ref: "C", quote: "a dense mat of roots binds the sediment" },
        explanation:
          "The text says a dense mat of roots, and dense means thick. Stems are above the ground, so they do not fit this box.",
        trap: "synonym-swap",
      },
      {
        id: "r1-diagram-4",
        prompt: "Label 4: what is held together",
        answer: ["sediment"],
        evidence: { ref: "C", quote: "a dense mat of roots binds the sediment" },
        explanation:
          "Binds means holds together, and the thing that is held is the sediment. Do not write plants, because the plants can be torn away in a storm.",
        trap: "synonym-swap",
      },
    ],
  },
];
