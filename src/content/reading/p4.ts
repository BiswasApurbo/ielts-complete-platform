import type { Drill, Passage } from "@/lib/types";

export const passage: Passage = {
  id: "r4",
  title: "The Return of the Repairer",
  subtitle: "Why mending almost disappeared from wealthy countries, and whether it can come back",
  topic: "Economics and society",
  paragraphs: [
    {
      label: "A",
      text: "In the middle of the last century, a household in an industrial country that owned a faulty radio or a worn pair of shoes would normally have had it mended. Repair was a routine trade, practised in small workshops on many shopping streets. By the 1990s a large proportion of these had closed. The popular explanation is that people became careless and wasteful, but economists generally point instead to relative prices. As goods came to be made in highly automated factories, and in countries where wages were lower, their cost fell steeply. Mending, by contrast, remained stubbornly dependent on skilled hands: each fault is different, so that little of the work can be given to a machine. When an hour of a technician's time costs more than a new toaster, replacement ceases to be a moral failing and becomes simple arithmetic.",
    },
    {
      label: "B",
      text: "Price is not the whole story, however. Products themselves have altered in ways that discourage repair. Cases once held together by screws are now frequently sealed with glue, partly to make them slimmer and more resistant to water, and components that used to be separate are combined in a single unit, so that the failure of a part worth a few cents condemns an assembly worth hundreds of times more. Manufacturers are sometimes accused of deliberately shortening the lives of their goods. The engineer Hanna Brodeur, who dismantled 140 failed kettles, vacuum cleaners and washing machines, found little support for the charge. In most cases, early failure could be traced to a cheaper component having been selected in order to meet a target price, not to any intention that it should break. The effect on the owner, she concedes, is much the same.",
    },
    {
      label: "C",
      text: "A third barrier is access. Many firms supply spare parts and service manuals only to authorised dealers, or write software that rejects any component not made by themselves. They defend these practices on the grounds of safety and the protection of trade secrets; independent repairers reply that the real purpose is to eliminate competition. Legislators have increasingly sided with the repairers. Since 2021, sellers of certain electrical goods in France have been obliged to display a score out of ten indicating how easily a product can be mended, and in 2024 the European Union adopted a directive under which makers of some household goods must offer repairs at a reasonable price even after the legal guarantee has expired.",
    },
    {
      label: "D",
      text: "While governments have concentrated on law, citizens have built institutions of their own. The first 'repair café' was held in Amsterdam in 2009, and the model has since spread to many other countries. At these gatherings, volunteers with technical skills help visitors to mend their belongings without charge. The sociologist Idris Calloway, who spent two years observing nine of them, estimates that roughly six in every ten objects left in working order, yet he considers this figure less significant than what the visitors told him. A majority said that they had come as much for company as for the repair, and many described a new confidence in dealing with technical things. What is being restored, in Calloway's view, is not primarily the toaster but the relationship between people and the objects they own.",
    },
    {
      label: "E",
      text: "Viewed from elsewhere, the notion that repair needs to be revived seems odd. In many cities of Africa, Asia and Latin America it never went away. The anthropologist Naledi Voss has studied a market in a West African port where some 400 telephone technicians work within a few hundred metres of one another. Few have attended a course; skills pass from master to apprentice, and a puzzling fault is carried from stall to stall until somebody recognises it. Voss argues that the crowded market functions as a kind of library, since knowledge that appears in no official manual is stored among the people who work there. She warns, however, against romanticising the scene. Incomes are unpredictable, and hardly any of the workers have protection from the fumes given off by hot solder.",
    },
    {
      label: "F",
      text: "Does mending actually benefit the environment? Usually, but not invariably. With small devices such as telephones, most of the damage is done during manufacture, so that keeping one in use for longer is nearly always worthwhile. With appliances that run day and night, the calculation is less clear. The analyst Pieter Oduya has compared the two courses of action for refrigerators, and concludes that a model more than about fifteen years old should often be replaced, because the electricity saved by an efficient successor outweighs the impact of producing it. He also draws attention to a less obvious effect: money saved by repairing an object may be spent on something considerably more harmful, such as a flight.",
    },
    {
      label: "G",
      text: "Whether repair can once again provide a living for large numbers of people in wealthy countries remains uncertain. Financial help has some effect: in Vienna, vouchers that cover half the cost of a repair have proved popular with residents. But demand is of little use without hands to meet it, and many of the remaining technicians are approaching retirement while vocational colleges have largely dropped the subject. Brodeur believes that the answer lies with designers. If products were assembled from standard modules that could be separated without special tools, she says, a task that now occupies an expert for an hour could be completed by the owner in minutes. Calloway is less convinced by technical solutions. Unless buyers learn to regard a mended object with pride rather than embarrassment, he maintains, even the best-designed product will still be thrown away.",
    },
  ],
};

export const drills: Drill[] = [
  {
    id: "r4-information",
    module: "reading",
    type: "matching-information",
    sourceId: "r4",
    title: "The Return of the Repairer: find the information",
    instructions:
      "Which paragraph contains the following information? Choose the correct letter, A-G. You may use any letter more than once.",
    options: ["A", "B", "C", "D", "E", "F", "G"].map((key) => ({ key, text: `Paragraph ${key}` })),
    reuse: true,
    questions: [
      {
        id: "r4-information-1",
        prompt: "a case in which buying a new product may be better for the planet",
        answer: ["F"],
        evidence: { ref: "F", quote: "a model more than about fifteen years old should often be replaced" },
        explanation:
          "An old refrigerator should often be replaced because a new one saves so much electricity. Paragraph A also talks about replacing things, but there the reason is price, not the planet.",
        trap: "mentioned-not-answer",
      },
      {
        id: "r4-information-2",
        prompt: "a mention of a danger to the health of people who repair things",
        answer: ["E"],
        evidence: { ref: "E", quote: "hardly any of the workers have protection from the fumes given off by hot solder" },
        explanation:
          "Fumes from hot solder can harm workers, and they have no protection. Paragraph C uses the word safety, but only as a reason that companies give.",
        trap: "mentioned-not-answer",
      },
      {
        id: "r4-information-3",
        prompt: "the reasons companies give for controlling who can repair their goods",
        answer: ["C"],
        evidence: {
          ref: "C",
          quote: "They defend these practices on the grounds of safety and the protection of trade secrets",
        },
        explanation:
          "On the grounds of means for the reason of. The reasons are safety and trade secrets. Paragraph B also talks about manufacturers, but about design, not control.",
        trap: "synonym-swap",
      },
      {
        id: "r4-information-4",
        prompt: "an explanation of why the work of repairing is hard to automate",
        answer: ["A"],
        evidence: {
          ref: "A",
          quote: "each fault is different, so that little of the work can be given to a machine",
        },
        explanation:
          "To automate means to give work to machines. The text says this is hard because every fault is different. Paragraph G says an expert needs an hour, but not why machines cannot help.",
        trap: "synonym-swap",
      },
      {
        id: "r4-information-5",
        prompt: "a rough figure for how often attempts at repair were successful",
        answer: ["D"],
        evidence: { ref: "D", quote: "roughly six in every ten objects left in working order" },
        explanation:
          "Left in working order means the repair worked, and six in ten is the rough figure. The 140 machines in paragraph B were taken apart to study them, not to mend them.",
        trap: "number-mix-up",
      },
      {
        id: "r4-information-6",
        prompt: "a description of people working together to find out what is wrong with an object",
        answer: ["E"],
        evidence: {
          ref: "E",
          quote: "a puzzling fault is carried from stall to stall until somebody recognises it",
        },
        explanation:
          "Workers at different stalls help until one of them knows the problem. In paragraph D volunteers help visitors, but the text does not describe a group looking for the fault.",
        trap: "synonym-swap",
      },
    ],
  },
  {
    id: "r4-features",
    module: "reading",
    type: "matching-features",
    sourceId: "r4",
    title: "The Return of the Repairer: match the researcher",
    instructions:
      "Look at the following statements and the list of researchers below. Match each statement with the correct researcher, A-D. You may use any letter more than once.",
    reuse: true,
    options: [
      { key: "A", text: "Hanna Brodeur" },
      { key: "B", text: "Idris Calloway" },
      { key: "C", text: "Naledi Voss" },
      { key: "D", text: "Pieter Oduya" },
    ],
    questions: [
      {
        id: "r4-features-1",
        prompt: "The number of objects that are fixed is not the most important result.",
        answer: ["B"],
        evidence: { ref: "D", quote: "yet he considers this figure less significant than what the visitors told him" },
        explanation:
          "Less significant means less important, and he is Calloway. Brodeur also worked with numbers of machines, but she studied why they failed.",
        trap: "wrong-person",
      },
      {
        id: "r4-features-2",
        prompt: "Saving money in one way may lead people to do more damage in another.",
        answer: ["D"],
        evidence: {
          ref: "F",
          quote: "money saved by repairing an object may be spent on something considerably more harmful, such as a flight",
        },
        explanation:
          "Oduya says the saved money may pay for something worse, such as a flight. Brodeur talks about cheap parts, but that is money saved by companies, not by buyers.",
        trap: "wrong-person",
      },
      {
        id: "r4-features-3",
        prompt: "Goods usually break early because of a wish to keep costs down.",
        answer: ["A"],
        evidence: {
          ref: "B",
          quote:
            "early failure could be traced to a cheaper component having been selected in order to meet a target price",
        },
        explanation:
          "Brodeur found that cheaper parts, chosen to reach a price, were the cause. She did not find that firms wanted the goods to break.",
        trap: "synonym-swap",
      },
      {
        id: "r4-features-4",
        prompt: "People in a busy workplace can hold knowledge that has not been officially recorded.",
        answer: ["C"],
        evidence: {
          ref: "E",
          quote: "knowledge that appears in no official manual is stored among the people who work there",
        },
        explanation:
          "Voss compares the crowded market to a library made of people. Calloway also watched groups of people, but he wrote about confidence and company.",
        trap: "wrong-person",
      },
      {
        id: "r4-features-5",
        prompt: "Changes in the way goods are made would allow owners to carry out repairs quickly.",
        answer: ["A"],
        evidence: {
          ref: "G",
          quote: "a task that now occupies an expert for an hour could be completed by the owner in minutes",
        },
        explanation:
          "Brodeur thinks better design, with parts that come apart, would let owners do the job fast. Calloway is named just after this, but he doubts technical answers.",
        trap: "wrong-person",
      },
      {
        id: "r4-features-6",
        prompt: "Good design will not reduce waste if people's attitudes stay the same.",
        answer: ["B"],
        evidence: {
          ref: "G",
          quote:
            "Unless buyers learn to regard a mended object with pride rather than embarrassment, he maintains, even the best-designed product will still be thrown away.",
        },
        explanation:
          "Calloway says buyers must feel proud of mended things first. Brodeur is a trap here, because she believes that design is the answer.",
        trap: "wrong-person",
      },
    ],
  },
  {
    id: "r4-mcq",
    module: "reading",
    type: "multiple-choice",
    sourceId: "r4",
    title: "The Return of the Repairer: multiple choice",
    instructions: "Choose the correct letter or letters. Choose ONE answer unless the question asks for TWO.",
    questions: [
      {
        id: "r4-mcq-1",
        prompt: "How do economists usually explain the closure of repair workshops?",
        options: [
          { key: "A", text: "The public became less careful with its possessions." },
          { key: "B", text: "Workshops could not afford to stay on shopping streets." },
          { key: "C", text: "New goods became cheap in comparison with skilled labour." },
          { key: "D", text: "Technicians left to take better-paid jobs in automated factories." },
        ],
        answer: ["C"],
        evidence: {
          ref: "A",
          quote:
            "The popular explanation is that people became careless and wasteful, but economists generally point instead to relative prices.",
        },
        explanation:
          "Relative prices means one price compared with another: goods got cheap, but repair work did not. A is the popular view, not the view of economists.",
        trap: "wrong-person",
      },
      {
        id: "r4-mcq-2",
        prompt: "Which TWO changes in products does the writer say have made repair harder?",
        choose: 2,
        options: [
          { key: "A", text: "Cases are closed in a different way." },
          { key: "B", text: "Machines contain a larger number of separate parts." },
          { key: "C", text: "Water gets into modern products more easily." },
          { key: "D", text: "Several components are joined to form one unit." },
          { key: "E", text: "Goods are planned to stop working after a fixed time." },
        ],
        answer: ["A", "D"],
        evidence: {
          ref: "B",
          quote:
            "Cases once held together by screws are now frequently sealed with glue, partly to make them slimmer and more resistant to water, and components that used to be separate are combined in a single unit",
        },
        explanation:
          "Glue has replaced screws, which is A, and parts are combined, which is D. E is a claim that some people make, but Brodeur found little support for it.",
        trap: "mentioned-not-answer",
      },
      {
        id: "r4-mcq-3",
        prompt: "What have some sellers in France had to do since 2021?",
        options: [
          { key: "A", text: "offer repairs after the guarantee has ended" },
          { key: "B", text: "show buyers a rating for ease of repair" },
          { key: "C", text: "give service manuals to independent repairers" },
          { key: "D", text: "stop selling goods that reject other firms' parts" },
        ],
        answer: ["B"],
        evidence: {
          ref: "C",
          quote:
            "sellers of certain electrical goods in France have been obliged to display a score out of ten indicating how easily a product can be mended",
        },
        explanation:
          "A score out of ten is a rating, and sellers must display it. A is a real rule in the text, but it is the European Union rule from 2024.",
        trap: "mentioned-not-answer",
      },
      {
        id: "r4-mcq-4",
        prompt: "What does Oduya conclude about refrigerators?",
        options: [
          { key: "A", text: "An old one may waste so much power that a new one is the better choice." },
          { key: "B", text: "Like telephones, they do most of their damage while they are being made." },
          { key: "C", text: "Any refrigerator less than fifteen years old should be repaired, whatever the cost." },
          { key: "D", text: "Producing an efficient model has no real impact on the environment." },
        ],
        answer: ["A"],
        evidence: {
          ref: "F",
          quote: "the electricity saved by an efficient successor outweighs the impact of producing it",
        },
        explanation:
          "A new refrigerator can save more than it costs the planet to make. D is too strong: there is an impact, but the saving is bigger.",
        trap: "extreme-word",
      },
    ],
  },
  {
    id: "r4-sentence",
    module: "reading",
    type: "sentence-completion",
    sourceId: "r4",
    title: "The Return of the Repairer: complete the sentences",
    instructions: "Complete the sentences below. Write NO MORE THAN TWO WORDS from the passage for each answer.",
    maxWords: 2,
    questions: [
      {
        id: "r4-sentence-1",
        prompt: "Products can be thinner when they are closed with ____ and not with screws.",
        answer: ["glue"],
        evidence: { ref: "B", quote: "now frequently sealed with glue, partly to make them slimmer" },
        explanation:
          "Sealed means closed and slimmer means thinner, so the answer is glue. Water is in the same sentence, but it is something the case must keep out.",
        trap: "synonym-swap",
      },
      {
        id: "r4-sentence-2",
        prompt: "Some companies create ____ that will not accept parts from other makers.",
        answer: ["software"],
        evidence: { ref: "C", quote: "write software that rejects any component not made by themselves" },
        explanation:
          "Rejects means will not accept, and the thing that does this is software. Service manuals are limited too, but they cannot reject a part.",
        trap: "synonym-swap",
      },
      {
        id: "r4-sentence-3",
        prompt: "At a repair café, visitors receive free help from skilled ____.",
        answer: ["volunteers"],
        evidence: {
          ref: "D",
          quote: "volunteers with technical skills help visitors to mend their belongings without charge",
        },
        explanation:
          "Without charge means free, and the helpers are volunteers. Technicians is a trap from other paragraphs, because they are paid workers.",
        trap: "mentioned-not-answer",
      },
      {
        id: "r4-sentence-4",
        prompt: "In the West African market, a master teaches the trade to an ____.",
        answer: ["apprentice"],
        evidence: { ref: "E", quote: "skills pass from master to apprentice" },
        explanation:
          "An apprentice is a person who learns a job by working with a master. The word an shows that you need one person and a word that starts with a vowel sound.",
        trap: "grammar-fit",
      },
      {
        id: "r4-sentence-5",
        prompt: "Few new technicians are being trained, as repair is no longer taught at most ____.",
        answer: ["vocational colleges", "colleges"],
        evidence: { ref: "G", quote: "vocational colleges have largely dropped the subject" },
        explanation:
          "Largely dropped means most have stopped teaching it. You need the plural colleges because the word most comes before the gap.",
        trap: "singular-plural",
      },
    ],
  },
  {
    id: "r4-summary",
    module: "reading",
    type: "summary-completion",
    sourceId: "r4",
    title: "Is it always right to repair?",
    instructions: "Complete the summary below. Write ONE WORD ONLY from the passage for each answer.",
    maxWords: 1,
    body: "Telephones and other small devices cause most of their environmental harm during [[1]], so it is nearly always sensible to use them for longer. Large appliances are different. Oduya found that replacing an old refrigerator can be right because of the [[2]] that a modern one saves. He also notes that people who save money on repairs may use it to pay for a [[3]], which does more harm. In Vienna, the use of [[4]] to pay half of the bill has been welcomed. For the future, Brodeur would like products to be built from standard [[5]] that come apart easily.",
    questions: [
      {
        id: "r4-summary-1",
        prompt: "Gap 1: when small devices do most harm",
        answer: ["manufacture"],
        evidence: { ref: "F", quote: "most of the damage is done during manufacture" },
        explanation:
          "Damage means harm, and it happens during manufacture, which means when the thing is made. Use is wrong because using a phone for longer is the good choice.",
        trap: "synonym-swap",
      },
      {
        id: "r4-summary-2",
        prompt: "Gap 2: what a modern refrigerator saves",
        answer: ["electricity"],
        evidence: { ref: "F", quote: "the electricity saved by an efficient successor outweighs the impact of producing it" },
        explanation:
          "The successor is the new refrigerator, and it saves electricity. Money is saved by repairing, not by buying the new model, so it is wrong here.",
        trap: "mentioned-not-answer",
      },
      {
        id: "r4-summary-3",
        prompt: "Gap 3: what the saved money may pay for",
        answer: ["flight"],
        evidence: {
          ref: "F",
          quote: "may be spent on something considerably more harmful, such as a flight",
        },
        explanation:
          "The text gives a flight as the example of something more harmful. The word a before the gap shows that you need a singular noun.",
        trap: "grammar-fit",
      },
      {
        id: "r4-summary-4",
        prompt: "Gap 4: what pays half of the bill in Vienna",
        answer: ["vouchers"],
        evidence: { ref: "G", quote: "vouchers that cover half the cost of a repair have proved popular with residents" },
        explanation:
          "Cover half the cost means pay half of the bill, and vouchers do this. Copy the plural form from the text, because the city uses many of them.",
        trap: "singular-plural",
      },
      {
        id: "r4-summary-5",
        prompt: "Gap 5: what products should be built from",
        answer: ["modules"],
        evidence: { ref: "G", quote: "If products were assembled from standard modules that could be separated without special tools" },
        explanation:
          "Assembled means built, and the parts are called standard modules. Tools is wrong because the idea is that you would not need special ones.",
        trap: "synonym-swap",
      },
    ],
  },
];
