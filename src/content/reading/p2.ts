import type { Drill, Passage } from "@/lib/types";

export const passage: Passage = {
  id: "r2",
  title: "Measuring the Invisible",
  subtitle: "A short history of the hygrometer, the instrument that measures damp air",
  topic: "History of science",
  paragraphs: [
    {
      label: "A",
      text: "Among the quantities that appear in a daily weather report, humidity was measured with confidence only long after temperature and pressure. Heat and pressure act on liquids in glass tubes in ways that the eye can follow; water vapour, by contrast, cannot be seen, and the amount that air can contain before it condenses alters with every change in temperature. For centuries, therefore, anyone who wished to know how damp the air was had to rely on its effects on other things: doors that swelled in their frames, strings that slipped out of tune, salt that turned to paste. Nearly every early hygrometer was an attempt to convert one of these everyday annoyances into a number.",
    },
    {
      label: "B",
      text: "The earliest known proposals relied on weight. In the middle of the fifteenth century the German scholar Nicholas of Cusa suggested hanging a quantity of dry wool on one side of a large balance and stones on the other; as the air grew damper, the wool would absorb moisture and sink. Leonardo da Vinci later sketched a comparable device. In the 1660s the Italian Francesco Folli substituted length for weight, constructing an instrument in which a ribbon of paper stretched in moist air and moved a pointer round a dial. Such inventions revealed whether the air was becoming wetter or drier. Since no two pieces of wool or paper behaved in quite the same way, however, a reading taken in one town could not be compared with a reading taken in another.",
    },
    {
      label: "C",
      text: "The Genevan naturalist Horace-Bénédict de Saussure transformed the subject in 1783, when he published an account of an instrument based on human hair. The hair was first boiled in a mild alkaline solution to remove its natural grease, which would otherwise have kept moisture out. One end was then fixed to a metal frame, while the other was wound round a small pulley and kept taut by a light weight. As the hair absorbed moisture it grew longer, the pulley turned, and a needle attached to it travelled across a scale. Since a hair lengthens by only about two and a half per cent between perfectly dry and saturated air, the purpose of the pulley was to make a tiny movement visible. Most importantly, Saussure established the limits of his scale by experiment, marking 0 in air that had been dried with chemicals and 100 in air saturated by water, so that separate instruments could be made to agree.",
    },
    {
      label: "D",
      text: "Not everyone was persuaded. Jean-André Deluc, also a native of Geneva, preferred a thin strip of whalebone, and insisted that hair was untrustworthy because, close to saturation, it might cease to lengthen or even contract slightly. The resulting quarrel was conducted in print and was frequently bitter. Neither man proved to be wholly right. Hair is indeed less sensitive when the air is very humid, but whalebone responds so slowly that rapid changes escape it altogether. Hair prevailed chiefly because it was cheap, quick to react and easy to obtain, and hair hygrometers were still being manufactured for museums and weather stations late in the twentieth century.",
    },
    {
      label: "E",
      text: "The nineteenth century brought a different principle to prominence. Rather than asking how a material reacted to damp, investigators cooled a surface until dew formed on it, since the temperature at which this happens reveals directly how much vapour is present. In 1820 the English chemist John Frederic Daniell described an elegant device consisting of two glass bulbs, joined by a bent tube and containing ether. When more ether was dripped onto the muslin that covered one bulb, its evaporation chilled the glass and caused the vapour inside to condense there; liquid in the other bulb evaporated in turn and grew cold, until a ring of dew appeared on the outside. The method was accurate, but it consumed costly ether and required a sharp-eyed observer, and it was better suited to the laboratory than to a mountainside or the deck of a ship.",
    },
    {
      label: "F",
      text: "A simpler solution used two ordinary thermometers. One was left dry, while the bulb of the other was wrapped in wet cloth. Because water evaporates faster in dry air, the wet bulb is cooled further below its neighbour when humidity is low, and a printed table converts the difference into a value for relative humidity. The great weakness of the arrangement was wind: readings taken in still air could differ markedly from those taken in a breeze. Towards the end of the century the German meteorologist Richard Assmann cured this defect by enclosing the bulbs in tubes of polished metal and drawing air past them at a constant speed with a small clockwork fan. Because the metal also reflected sunlight, the instrument could be trusted outdoors, and even balloonists adopted it.",
    },
    {
      label: "G",
      text: "Balloons without a crew demanded something else. The radiosondes introduced in the 1930s carried instruments aloft and transmitted the results by radio, but in the bitter cold of the upper air a hair was too sluggish to be of much use. In 1938 the American physicist Francis Dunmore described a sensor coated with lithium chloride, a salt whose electrical resistance falls as it takes up water. Many modern sensors, some no larger than a fingernail, detect moisture through changes in a thin film of polymer. Yet the old difficulty has not vanished. The film ages, contamination alters it, and each sensor must still be checked against a reference, frequently a chilled mirror on which dew is allowed to form. Even advanced laboratories thus continue to rely on an idea that Daniell would have recognised at once.",
    },
  ],
};

export const drills: Drill[] = [
  {
    id: "r2-features",
    module: "reading",
    type: "matching-features",
    sourceId: "r2",
    title: "Measuring the Invisible: match the inventor",
    instructions:
      "Look at the following statements and the list of people below. Match each statement with the correct person, A-G. There is one more name than you need, and no name is used more than once.",
    options: [
      { key: "A", text: "Nicholas of Cusa" },
      { key: "B", text: "Francesco Folli" },
      { key: "C", text: "Horace-Bénédict de Saussure" },
      { key: "D", text: "Jean-André Deluc" },
      { key: "E", text: "John Frederic Daniell" },
      { key: "F", text: "Richard Assmann" },
      { key: "G", text: "Francis Dunmore" },
    ],
    questions: [
      {
        id: "r2-features-1",
        prompt: "He set both ends of his measuring scale by carrying out tests.",
        answer: ["C"],
        evidence: { ref: "C", quote: "Saussure established the limits of his scale by experiment" },
        explanation:
          "The limits are the two ends of the scale, 0 and 100, and Saussure found them by experiment. Folli had a dial, but the text does not say how he marked it.",
        trap: "synonym-swap",
      },
      {
        id: "r2-features-2",
        prompt: "He prevented differences in air movement from affecting the readings.",
        answer: ["F"],
        evidence: {
          ref: "F",
          quote:
            "Richard Assmann cured this defect by enclosing the bulbs in tubes of polished metal and drawing air past them at a constant speed with a small clockwork fan",
        },
        explanation:
          "The defect was wind, and Assmann solved it by moving air at one steady speed. Dunmore also dealt with outdoor problems, but his problem was cold, not wind.",
        trap: "wrong-person",
      },
      {
        id: "r2-features-3",
        prompt: "He suggested that damp air could be detected because a material would become heavier.",
        answer: ["A"],
        evidence: {
          ref: "B",
          quote: "as the air grew damper, the wool would absorb moisture and sink",
        },
        explanation:
          "Nicholas of Cusa put wool on a balance, and the wool sank because it became heavier. Folli is in the same paragraph, but he used length and not weight.",
        trap: "wrong-person",
      },
      {
        id: "r2-features-4",
        prompt: "He used a substance that electricity passes through more easily when it is damp.",
        answer: ["G"],
        evidence: {
          ref: "G",
          quote:
            "Francis Dunmore described a sensor coated with lithium chloride, a salt whose electrical resistance falls as it takes up water",
        },
        explanation:
          "When resistance falls, electricity passes more easily. This was the salt in Dunmore's sensor. Daniell is named in the same paragraph, but he worked with dew.",
        trap: "synonym-swap",
      },
      {
        id: "r2-features-5",
        prompt: "He claimed that a rival's material could not be relied on in very damp conditions.",
        answer: ["D"],
        evidence: {
          ref: "D",
          quote:
            "insisted that hair was untrustworthy because, close to saturation, it might cease to lengthen or even contract slightly",
        },
        explanation:
          "Deluc said hair was not reliable when the air was nearly full of water. Saussure is the rival here, because he was the one who used hair.",
        trap: "wrong-person",
      },
      {
        id: "r2-features-6",
        prompt: "He described a device in which moisture appeared on a cooled surface.",
        answer: ["E"],
        evidence: {
          ref: "E",
          quote:
            "liquid in the other bulb evaporated in turn and grew cold, until a ring of dew appeared on the outside",
        },
        explanation:
          "Dew is water that forms on a cold surface, and this is how Daniell's glass bulbs worked. Assmann also cooled a bulb, but he used wet cloth and compared two temperatures.",
        trap: "wrong-person",
      },
    ],
  },
  {
    id: "r2-tfng",
    module: "reading",
    type: "tfng",
    sourceId: "r2",
    title: "Measuring the Invisible: true, false or not given",
    instructions:
      "Do the following statements agree with the information given in the passage? Choose TRUE if the statement agrees with the information, FALSE if the statement contradicts the information, or NOT GIVEN if there is no information on this.",
    questions: [
      {
        id: "r2-tfng-1",
        prompt: "People could measure air pressure reliably before they could measure humidity reliably.",
        answer: ["TRUE"],
        evidence: { ref: "A", quote: "humidity was measured with confidence only long after temperature and pressure" },
        explanation:
          "Humidity came long after pressure, so pressure came first. With confidence has the same meaning as reliably here.",
        trap: "reversed-meaning",
      },
      {
        id: "r2-tfng-2",
        prompt: "Leonardo da Vinci built and tested the device that he drew.",
        answer: ["NOT GIVEN"],
        evidence: { ref: "B", quote: "Leonardo da Vinci later sketched a comparable device." },
        explanation:
          "Sketched means he drew it. The text does not tell us if he ever built it, so we cannot say True or False.",
        trap: "false-vs-not-given",
      },
      {
        id: "r2-tfng-3",
        prompt: "Early wool and paper instruments made it possible to compare the humidity of different towns.",
        answer: ["FALSE"],
        evidence: {
          ref: "B",
          quote: "a reading taken in one town could not be compared with a reading taken in another",
        },
        explanation:
          "The text says clearly that readings from two towns could not be compared. These tools only showed if the air was getting wetter or drier.",
        trap: "reversed-meaning",
      },
      {
        id: "r2-tfng-4",
        prompt: "Everything that Deluc said about hair and whalebone turned out to be correct.",
        answer: ["FALSE"],
        evidence: { ref: "D", quote: "Neither man proved to be wholly right." },
        explanation:
          "Neither man means not Saussure and not Deluc, so Deluc was only partly right. The word everything is too strong for this text.",
        trap: "extreme-word",
      },
      {
        id: "r2-tfng-5",
        prompt: "Assmann's instrument could give dependable results in sunny conditions.",
        answer: ["TRUE"],
        evidence: { ref: "F", quote: "Because the metal also reflected sunlight, the instrument could be trusted outdoors" },
        explanation:
          "The metal sent the sunlight away, so the readings could be trusted outside. Trusted and dependable have the same meaning.",
        trap: "synonym-swap",
      },
      {
        id: "r2-tfng-6",
        prompt: "Modern polymer sensors are cheaper to make than hair hygrometers.",
        answer: ["NOT GIVEN"],
        evidence: {
          ref: "G",
          quote:
            "Many modern sensors, some no larger than a fingernail, detect moisture through changes in a thin film of polymer.",
        },
        explanation:
          "The text tells us the size of modern sensors and how they work, but not their price. Hair is called cheap in another paragraph, but it is never compared with polymer.",
        trap: "false-vs-not-given",
      },
    ],
  },
  {
    id: "r2-diagram",
    module: "reading",
    type: "diagram-labelling",
    sourceId: "r2",
    title: "Saussure's hair hygrometer",
    instructions: "Label the diagram below. Write ONE WORD ONLY from the passage for each answer.",
    maxWords: 1,
    diagram: {
      caption: "The parts of Saussure's instrument, from top to bottom",
      layout: "layers",
      parts: [
        { label: "Frame", text: "Made of metal. It holds one end of the hair still." },
        { label: "Human hair", text: "Boiled first to take away its [[1]]. It becomes longer in damp air." },
        { label: "Pulley", text: "The other end of the hair goes round it. A light [[2]] keeps the hair tight." },
        { label: "Pointer", text: "A [[3]] is joined to the pulley and moves when it turns." },
        { label: "Scale", text: "0 was marked in air dried with [[4]]. 100 was marked in fully damp air." },
      ],
    },
    questions: [
      {
        id: "r2-diagram-1",
        prompt: "Label 1: what boiling takes away from the hair",
        answer: ["grease"],
        evidence: { ref: "C", quote: "The hair was first boiled in a mild alkaline solution to remove its natural grease" },
        explanation:
          "Remove means take away, and the thing removed is grease. Moisture is wrong because the hair must be able to take in moisture.",
        trap: "mentioned-not-answer",
      },
      {
        id: "r2-diagram-2",
        prompt: "Label 2: what keeps the hair tight",
        answer: ["weight"],
        evidence: { ref: "C", quote: "the other was wound round a small pulley and kept taut by a light weight" },
        explanation:
          "Taut means tight, and a light weight does this job. The word light before the gap shows that you need a noun.",
        trap: "grammar-fit",
      },
      {
        id: "r2-diagram-3",
        prompt: "Label 3: the part that moves with the pulley",
        answer: ["needle"],
        evidence: { ref: "C", quote: "a needle attached to it travelled across a scale" },
        explanation:
          "Attached means joined, so the part is the needle. The word pointer belongs to Folli's instrument in another paragraph.",
        trap: "mentioned-not-answer",
      },
      {
        id: "r2-diagram-4",
        prompt: "Label 4: what was used to dry the air",
        answer: ["chemicals"],
        evidence: { ref: "C", quote: "marking 0 in air that had been dried with chemicals and 100 in air saturated by water" },
        explanation:
          "The 0 mark was made in air dried with chemicals. Water is wrong because it belongs to the 100 mark.",
        trap: "number-mix-up",
      },
    ],
  },
  {
    id: "r2-sentence",
    module: "reading",
    type: "sentence-completion",
    sourceId: "r2",
    title: "Measuring the Invisible: complete the sentences",
    instructions:
      "Complete the sentences below. Write NO MORE THAN TWO WORDS from the passage for each answer.",
    maxWords: 2,
    questions: [
      {
        id: "r2-sentence-1",
        prompt: "The moving pointer in Folli's instrument was controlled by a ribbon made of ____.",
        answer: ["paper"],
        evidence: { ref: "B", quote: "a ribbon of paper stretched in moist air and moved a pointer round a dial" },
        explanation:
          "Folli used a ribbon of paper. Wool is in the same paragraph, but it belongs to the older idea of Nicholas of Cusa.",
        trap: "mentioned-not-answer",
      },
      {
        id: "r2-sentence-2",
        prompt: "In Daniell's device, ether was dropped onto a covering of ____.",
        answer: ["muslin"],
        evidence: { ref: "E", quote: "When more ether was dripped onto the muslin that covered one bulb" },
        explanation:
          "The ether was dripped onto the muslin, which is a thin cloth. Glass is wrong because it is what the bulb is made of, not its cover.",
        trap: "synonym-swap",
      },
      {
        id: "r2-sentence-3",
        prompt:
          "When two thermometers are used, the gap between their readings is turned into relative humidity with the help of a ____.",
        answer: ["printed table", "table"],
        evidence: { ref: "F", quote: "a printed table converts the difference into a value for relative humidity" },
        explanation:
          "Converts means turns into, and the printed table does this. Wet cloth is part of the instrument, but it does not change the numbers.",
        trap: "synonym-swap",
      },
      {
        id: "r2-sentence-4",
        prompt: "Assmann kept air moving at an even speed by using a small ____.",
        answer: ["clockwork fan", "fan"],
        evidence: { ref: "F", quote: "drawing air past them at a constant speed with a small clockwork fan" },
        explanation:
          "Constant means even, and the clockwork fan moved the air. The metal tubes covered the bulbs, but they did not move the air.",
        trap: "word-limit",
      },
      {
        id: "r2-sentence-5",
        prompt: "Modern sensors are often tested by comparing them with a ____ where dew can form.",
        answer: ["chilled mirror", "mirror"],
        evidence: {
          ref: "G",
          quote:
            "each sensor must still be checked against a reference, frequently a chilled mirror on which dew is allowed to form",
        },
        explanation:
          "Checked means tested, and the thing used for checking is a chilled mirror. Reference is too general, because dew forms on the mirror.",
        trap: "mentioned-not-answer",
      },
    ],
  },
  {
    id: "r2-short",
    module: "reading",
    type: "short-answer",
    sourceId: "r2",
    title: "Measuring the Invisible: short answers",
    instructions:
      "Answer the questions below. Write NO MORE THAN TWO WORDS AND/OR A NUMBER from the passage for each answer.",
    maxWords: 2,
    allowNumber: true,
    questions: [
      {
        id: "r2-short-1",
        prompt: "Which everyday substance became a paste when the air was damp?",
        answer: ["salt"],
        evidence: { ref: "A", quote: "salt that turned to paste" },
        explanation:
          "The text says salt turned to paste, and turned to means became. Doors and strings were also changed by damp air, but in other ways.",
        trap: "mentioned-not-answer",
      },
      {
        id: "r2-short-2",
        prompt: "Which part of Saussure's instrument made very small changes easy to see?",
        answer: ["pulley", "small pulley"],
        evidence: { ref: "C", quote: "the purpose of the pulley was to make a tiny movement visible" },
        explanation:
          "Tiny means very small and visible means easy to see, so the answer is the pulley. The needle also moves, but the text gives this job to the pulley.",
        trap: "synonym-swap",
      },
      {
        id: "r2-short-3",
        prompt: "What material did Deluc prefer to use?",
        answer: ["whalebone"],
        evidence: { ref: "D", quote: "preferred a thin strip of whalebone" },
        explanation:
          "Deluc preferred whalebone. Hair is wrong because it was Saussure's material, and Deluc did not trust it.",
        trap: "wrong-person",
      },
      {
        id: "r2-short-4",
        prompt: "Which group of travellers began to use Assmann's instrument?",
        answer: ["balloonists"],
        evidence: { ref: "F", quote: "the instrument could be trusted outdoors, and even balloonists adopted it" },
        explanation:
          "Adopted means began to use, so the answer is balloonists. Meteorologist describes Assmann himself, not a group of travellers.",
        trap: "singular-plural",
      },
      {
        id: "r2-short-5",
        prompt: "In which decade did radiosondes first come into use?",
        answer: ["1930s", "nineteen thirties"],
        evidence: { ref: "G", quote: "The radiosondes introduced in the 1930s carried instruments aloft" },
        explanation:
          "Introduced means first used, and the time given is the 1930s. The year 1938 is for Dunmore's sensor, and a decade is ten years, not one.",
        trap: "number-mix-up",
      },
    ],
  },
];
