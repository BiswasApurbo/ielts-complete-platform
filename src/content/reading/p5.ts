import type { Drill, Passage } from "@/lib/types";

export const passage: Passage = {
  id: "r5",
  title: "Reading a Landscape by Ear",
  subtitle: "What scientists can learn when they leave a microphone in a forest or on a reef",
  topic: "Ecology and technology",
  paragraphs: [
    {
      label: "A",
      text: "Ecologists have traditionally surveyed wildlife with their eyes: counting birds along a fixed line, setting traps, examining tracks and droppings. Such methods demand a great deal of labour, often disturb the very animals they are intended to record, and cover only the hours when an observer is present. Over the past two decades a growing number of researchers have chosen to listen instead. Small waterproof recorders, strapped to trees or lowered to the seabed, can be left unattended for months, sampling by day and by night in almost any weather. What they produce is not a list of species but a continuous record of everything audible in a place, which acoustic ecologists call a soundscape.",
    },
    {
      label: "B",
      text: "The discipline sorts these sounds according to their origin. Noises from non-living sources, such as wind, rain and running water, are grouped together as geophony; the calls and movements of animals form the biophony; and the products of human activity, from engines to church bells, make up the anthropophony. The division is more than a matter of filing, for the three compete for the same limited space, and a sound in one group can mask a sound in another. Some city birds, for example, sing at a higher pitch than their rural relatives, apparently in order to be heard above the low rumble of traffic. According to one influential hypothesis, the species of an undisturbed forest have divided the available frequencies and hours among themselves, so that each calls where competition is least. The bioacoustician Renske Amadi argues that an unexpected gap in this pattern may therefore reveal a species that has vanished.",
    },
    {
      label: "C",
      text: "Turning months of sound into knowledge is a formidable task. A single recorder can generate several thousand hours of audio in a year, far more than any team could play back. The files are therefore first divided into short clips, and those dominated by heavy rain or wind are discarded. Software then converts every remaining clip into a spectrogram, a picture in which time runs from left to right, pitch rises from bottom to top, and loudness appears as brightness. Programs that have been trained on labelled examples search these images for the shapes of known calls. Finally, a human expert checks a sample of the results. This last step is essential, since a program that performs superbly in one forest may perform badly in the next, where unfamiliar species and different echoes confuse it.",
    },
    {
      label: "D",
      text: "Some investigators avoid identifying species altogether. They calculate an index, a single figure that summarises how varied the sound is, on the assumption that a richer community of animals will produce a more complex chorus. The method is quick, but its reliability is disputed. Kofi Lindgren compared index scores with conventional bird counts at 52 sites. In woodland the two agreed closely. On farmland they did not, because one persistent species of insect, or a distant road, could raise the score as effectively as a dozen kinds of bird. Lindgren does not reject indices, but he recommends that they be used to follow change at a single location over time, and never to rank one place against another.",
    },
    {
      label: "E",
      text: "Sound is not only evidence about an ecosystem; it may help to restore one. A healthy coral reef is a noisy place, crackling with the claws of snapping shrimp and the grunts and pops of fish. Damaged reefs are quieter, and since many young fish use sound to find a home after their early weeks in open water, silence may prolong a reef's decline. On patches of broken coral, the marine biologist Talia Brennock installed loudspeakers and played recordings of a flourishing reef every evening for a month. Around half as many fish again settled there as on patches where the equipment was silent. Brennock stresses, however, that new arrivals will remain only if they find food and shelter. Sound, in other words, can accompany the rebuilding of a habitat but cannot be a substitute for it.",
    },
    {
      label: "F",
      text: "The spread of recorders has also raised awkward questions. A microphone installed to detect owls will capture the conversation of passing walkers as well. The legal scholar Emeka Strand, who compared regulations in twelve countries, found detailed rules about cameras in public places but scarcely any mention of audio devices, so that researchers are left to write their own. Some teams now use software that deletes human speech before anybody hears it. Another concern is that poachers might consult published recordings in order to locate rare animals. Strand's advice is to delay the release of exact locations, but not to withhold the recordings themselves, since open archives have a scientific value that cannot yet be foreseen.",
    },
    {
      label: "G",
      text: "That last point may prove to be the most important. A recording preserves information about which nobody has yet thought to ask. In one instance, tapes made in the 1970s, simply to capture the beauty of the dawn chorus in a mountain valley, were examined again forty years later; comparison with new recordings showed that several migratory birds were arriving more than a week earlier than before. Amadi expects that today's archives will be consulted in the same way, using techniques that have not yet been invented. There is also a loss that figures cannot express. People who grow up in a place that has fallen quiet may assume that the quiet is natural. Old recordings, she suggests, can remind them of what the world used to sound like.",
    },
  ],
};

export const drills: Drill[] = [
  {
    id: "r5-information",
    module: "reading",
    type: "matching-information",
    sourceId: "r5",
    title: "Reading a Landscape by Ear: find the information",
    instructions: "Which paragraph contains the following information? Choose the correct letter, A-G. No letter is used more than once.",
    options: ["A", "B", "C", "D", "E", "F", "G"].map((key) => ({ key, text: `Paragraph ${key}` })),
    questions: [
      {
        id: "r5-information-1",
        prompt: "an explanation of how sound can be shown as an image",
        answer: ["C"],
        evidence: {
          ref: "C",
          quote:
            "a picture in which time runs from left to right, pitch rises from bottom to top, and loudness appears as brightness",
        },
        explanation:
          "A spectrogram is a picture of sound, and this part explains how to read it. Paragraph D also turns sound into something else, but it is a number, not an image.",
        trap: "synonym-swap",
      },
      {
        id: "r5-information-2",
        prompt: "an account of old recordings being used for a new purpose",
        answer: ["G"],
        evidence: {
          ref: "G",
          quote:
            "tapes made in the 1970s, simply to capture the beauty of the dawn chorus in a mountain valley, were examined again forty years later",
        },
        explanation:
          "The tapes were made for their beauty, and later they were used to study bird arrival. Paragraph F says archives may be useful one day, but it gives no real case.",
        trap: "mentioned-not-answer",
      },
      {
        id: "r5-information-3",
        prompt: "an example of one kind of animal causing a misleading result",
        answer: ["D"],
        evidence: {
          ref: "D",
          quote:
            "one persistent species of insect, or a distant road, could raise the score as effectively as a dozen kinds of bird",
        },
        explanation:
          "One noisy insect could make the score too high, so the result was misleading. In paragraph C new species confuse a program, but the text does not blame one kind of animal.",
        trap: "synonym-swap",
      },
      {
        id: "r5-information-4",
        prompt: "a system for putting sounds into categories",
        answer: ["B"],
        evidence: { ref: "B", quote: "The discipline sorts these sounds according to their origin." },
        explanation:
          "Sorts means puts into groups, and the paragraph then names three groups. Paragraph C is about finding known calls in pictures, not about groups of sound.",
        trap: "synonym-swap",
      },
      {
        id: "r5-information-5",
        prompt: "a reference to people being recorded by accident",
        answer: ["F"],
        evidence: {
          ref: "F",
          quote: "A microphone installed to detect owls will capture the conversation of passing walkers as well.",
        },
        explanation:
          "The microphone is there for owls, but it also records people who walk past. Paragraph B mentions human sounds too, but not people being recorded without a plan.",
        trap: "mentioned-not-answer",
      },
    ],
  },
  {
    id: "r5-features",
    module: "reading",
    type: "matching-features",
    sourceId: "r5",
    title: "Reading a Landscape by Ear: match the researcher",
    instructions:
      "Look at the following statements and the list of researchers below. Match each statement with the correct researcher, A-D. You may use any letter more than once.",
    reuse: true,
    options: [
      { key: "A", text: "Renske Amadi" },
      { key: "B", text: "Kofi Lindgren" },
      { key: "C", text: "Talia Brennock" },
      { key: "D", text: "Emeka Strand" },
    ],
    questions: [
      {
        id: "r5-features-1",
        prompt: "Playing sounds can support work on a damaged habitat, but it is not enough by itself.",
        answer: ["C"],
        evidence: {
          ref: "E",
          quote: "Sound, in other words, can accompany the rebuilding of a habitat but cannot be a substitute for it.",
        },
        explanation:
          "This is Brennock's point about reefs: fish also need food and shelter. Lindgren gives a warning too, but his is about index scores.",
        trap: "wrong-person",
      },
      {
        id: "r5-features-2",
        prompt: "Present-day recordings will be studied with methods that do not exist now.",
        answer: ["A"],
        evidence: {
          ref: "G",
          quote:
            "Amadi expects that today's archives will be consulted in the same way, using techniques that have not yet been invented.",
        },
        explanation:
          "Not yet invented means they do not exist now, and Amadi says this. Strand also likes archives, but he does not speak about new methods.",
        trap: "wrong-person",
      },
      {
        id: "r5-features-3",
        prompt: "A certain measure should be used to study one site and not to compare several.",
        answer: ["B"],
        evidence: {
          ref: "D",
          quote:
            "he recommends that they be used to follow change at a single location over time, and never to rank one place against another",
        },
        explanation:
          "Lindgren says indices are fine for one place over time, but not for ranking places. Strand compared countries, but he compared their rules and not their sounds.",
        trap: "synonym-swap",
      },
      {
        id: "r5-features-4",
        prompt: "Some information should be kept back for a time, although recordings should be shared.",
        answer: ["D"],
        evidence: {
          ref: "F",
          quote:
            "Strand's advice is to delay the release of exact locations, but not to withhold the recordings themselves",
        },
        explanation:
          "Delay the release means keep something back for a time. Strand says this about places, not about the recordings. Amadi talks about archives, but not about hiding details.",
        trap: "wrong-person",
      },
      {
        id: "r5-features-5",
        prompt: "The absence of an expected sound may show that an animal is no longer there.",
        answer: ["A"],
        evidence: {
          ref: "B",
          quote:
            "Renske Amadi argues that an unexpected gap in this pattern may therefore reveal a species that has vanished",
        },
        explanation:
          "A gap is a missing sound, and vanished means no longer there. Brennock also talks about silence, but she says it keeps young fish away.",
        trap: "synonym-swap",
      },
    ],
  },
  {
    id: "r5-tfng",
    module: "reading",
    type: "tfng",
    sourceId: "r5",
    title: "Reading a Landscape by Ear: true, false or not given",
    instructions:
      "Do the following statements agree with the information given in the passage? Choose TRUE if the statement agrees with the information, FALSE if the statement contradicts the information, or NOT GIVEN if there is no information on this.",
    questions: [
      {
        id: "r5-tfng-1",
        prompt: "Someone has to be with an acoustic recorder while it is working.",
        answer: ["FALSE"],
        evidence: { ref: "A", quote: "can be left unattended for months" },
        explanation:
          "Unattended means that nobody is there. An observer must be present for the older methods, but not for recorders.",
        trap: "reversed-meaning",
      },
      {
        id: "r5-tfng-2",
        prompt: "City birds sing for more hours each day than birds in the countryside.",
        answer: ["NOT GIVEN"],
        evidence: { ref: "B", quote: "Some city birds, for example, sing at a higher pitch than their rural relatives" },
        explanation:
          "The text compares how high the birds sing, not how long they sing. It is not False, because no words in the text say the opposite.",
        trap: "false-vs-not-given",
      },
      {
        id: "r5-tfng-3",
        prompt: "A computer program that recognises calls well in one forest may fail in another.",
        answer: ["TRUE"],
        evidence: {
          ref: "C",
          quote: "a program that performs superbly in one forest may perform badly in the next",
        },
        explanation:
          "Superbly means very well, and perform badly means fail. This is why a human expert still checks some of the results.",
        trap: "synonym-swap",
      },
      {
        id: "r5-tfng-4",
        prompt: "Lindgren found more species of bird in woodland than on farmland.",
        answer: ["NOT GIVEN"],
        evidence: { ref: "D", quote: "In woodland the two agreed closely." },
        explanation:
          "The text says how well two methods agreed in each place. It does not tell us which place had more kinds of bird.",
        trap: "false-vs-not-given",
      },
      {
        id: "r5-tfng-5",
        prompt: "A coral reef in poor condition makes less noise than a healthy one.",
        answer: ["TRUE"],
        evidence: { ref: "E", quote: "Damaged reefs are quieter" },
        explanation:
          "Damaged means in poor condition, and quieter means it makes less noise. The noisy reef in the text is the healthy one.",
        trap: "synonym-swap",
      },
      {
        id: "r5-tfng-6",
        prompt: "The countries that Strand studied had more rules about audio devices than about cameras.",
        answer: ["FALSE"],
        evidence: {
          ref: "F",
          quote: "found detailed rules about cameras in public places but scarcely any mention of audio devices",
        },
        explanation:
          "Scarcely any means almost none, so there were fewer rules about audio. The statement turns the comparison around.",
        trap: "reversed-meaning",
      },
    ],
  },
  {
    id: "r5-diagram",
    module: "reading",
    type: "diagram-labelling",
    sourceId: "r5",
    title: "From recorder to result",
    instructions: "Complete the flow chart below. Write ONE WORD ONLY from the passage for each answer.",
    maxWords: 1,
    diagram: {
      caption: "How months of recorded sound are analysed",
      layout: "flow",
      parts: [
        { label: "Recording", text: "One recorder produces thousands of hours of audio a year." },
        { label: "Cutting", text: "Each file is split into short [[1]]. Those with too much rain or wind are thrown away." },
        { label: "Picture", text: "Software turns each clip into a kind of picture called a [[2]]. Bright areas show greater [[3]]." },
        { label: "Search", text: "Trained programs look for the shapes of known calls." },
        { label: "Check", text: "A human [[4]] looks at a [[5]] of the results." },
      ],
    },
    questions: [
      {
        id: "r5-diagram-1",
        prompt: "Label 1: what the files are split into",
        answer: ["clips"],
        evidence: { ref: "C", quote: "The files are therefore first divided into short clips" },
        explanation:
          "Divided means split, and the small pieces are called clips. You need the plural, because one file makes many of them.",
        trap: "singular-plural",
      },
      {
        id: "r5-diagram-2",
        prompt: "Label 2: what the software makes",
        answer: ["spectrogram"],
        evidence: { ref: "C", quote: "Software then converts every remaining clip into a spectrogram" },
        explanation:
          "Converts into means turns into, and the result is a spectrogram. Copy this long word letter by letter, because a small spelling mistake loses the mark.",
        trap: "spelling",
      },
      {
        id: "r5-diagram-3",
        prompt: "Label 3: what bright areas show",
        answer: ["loudness"],
        evidence: { ref: "C", quote: "loudness appears as brightness" },
        explanation:
          "Bright parts of the picture show loudness. Pitch is wrong because it is shown by how high the shape is in the picture.",
        trap: "mentioned-not-answer",
      },
      {
        id: "r5-diagram-4",
        prompt: "Label 4: who checks the results",
        answer: ["expert"],
        evidence: { ref: "C", quote: "Finally, a human expert checks a sample of the results." },
        explanation:
          "The word human comes before expert in the text. Program is wrong because a program did the search, and a person checks it.",
        trap: "grammar-fit",
      },
      {
        id: "r5-diagram-5",
        prompt: "Label 5: how much of the results is checked",
        answer: ["sample"],
        evidence: { ref: "C", quote: "Finally, a human expert checks a sample of the results." },
        explanation:
          "A sample is a small part, so the expert does not check everything. The words a and of around the gap show that you need a singular noun.",
        trap: "grammar-fit",
      },
    ],
  },
  {
    id: "r5-short",
    module: "reading",
    type: "short-answer",
    sourceId: "r5",
    title: "Reading a Landscape by Ear: short answers",
    instructions:
      "Answer the questions below. Write NO MORE THAN THREE WORDS AND/OR A NUMBER from the passage for each answer.",
    maxWords: 3,
    allowNumber: true,
    questions: [
      {
        id: "r5-short-1",
        prompt: "What do acoustic ecologists call all the sound that can be heard in a place?",
        answer: ["soundscape", "a soundscape"],
        evidence: {
          ref: "A",
          quote: "a continuous record of everything audible in a place, which acoustic ecologists call a soundscape",
        },
        explanation:
          "Audible means that it can be heard, and the name for all of it is a soundscape. Biophony is wrong because it is only the animal part.",
        trap: "synonym-swap",
      },
      {
        id: "r5-short-2",
        prompt: "Which term is used for sounds made by water and weather?",
        answer: ["geophony"],
        evidence: {
          ref: "B",
          quote: "Noises from non-living sources, such as wind, rain and running water, are grouped together as geophony",
        },
        explanation:
          "Wind and rain are weather, and these sounds are called geophony. The other two terms are for animals and for people.",
        trap: "mentioned-not-answer",
      },
      {
        id: "r5-short-3",
        prompt: "At how many sites did Lindgren test the index method?",
        answer: ["52", "52 sites"],
        evidence: { ref: "D", quote: "Kofi Lindgren compared index scores with conventional bird counts at 52 sites." },
        explanation:
          "He compared scores with bird counts at 52 sites. A dozen is also in the paragraph, but it is a number of kinds of bird.",
        trap: "number-mix-up",
      },
      {
        id: "r5-short-4",
        prompt: "What equipment did Brennock use to play reef sounds under water?",
        answer: ["loudspeakers"],
        evidence: {
          ref: "E",
          quote: "installed loudspeakers and played recordings of a flourishing reef every evening for a month",
        },
        explanation:
          "The sounds came from loudspeakers. Recorders and microphones are wrong because they take in sound and do not play it.",
        trap: "mentioned-not-answer",
      },
      {
        id: "r5-short-5",
        prompt: "What must young fish find on a reef if they are going to stay there?",
        answer: ["food and shelter", "shelter and food"],
        evidence: { ref: "E", quote: "new arrivals will remain only if they find food and shelter" },
        explanation:
          "Remain means stay, and the fish need both food and shelter. If you write only one of them, the answer is not complete.",
        trap: "word-limit",
      },
      {
        id: "r5-short-6",
        prompt: "Who might use published recordings to find rare animals?",
        answer: ["poachers"],
        evidence: {
          ref: "F",
          quote: "poachers might consult published recordings in order to locate rare animals",
        },
        explanation:
          "Locate means find, and the danger comes from poachers, who hunt against the law. Walkers are in the same paragraph, but they are only recorded by accident.",
        trap: "mentioned-not-answer",
      },
    ],
  },
];
