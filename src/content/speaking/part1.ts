import type { SpeakingSet } from "@/lib/types";

/**
 * Part 1 sets. The speakers are made up. Their stories are examples to adapt, not to memorise.
 *
 * Rafi: engineering student, 22, from a small river town, shares a flat with two friends.
 * Nila: nurse, 27, lives with parents in a busy city, grows plants on the roof.
 * Tomas: office accountant, 34, married, has a five-year-old son called Leo.
 * Hana: first-year design student, 19, new in the capital, plays badminton.
 */
export const PART1_SETS: SpeakingSet[] = [
  {
    id: "s1-home",
    part: 1,
    topic: "The place where you live",
    persona: "Demo speaker: Rafi (made-up person)",
    questions: [
      {
        id: "s1-home-1",
        question: "Can you describe the building you live in?",
        sample:
          "Yes, I live on the fourth floor of an old yellow building near my university. I share the flat with two friends from my class. It has two bedrooms and a tiny kitchen, and there's no lift, so carrying a bag of rice upstairs is real exercise.",
        tip: "Say where it is, who you live with, and one small detail that people will remember.",
      },
      {
        id: "s1-home-2",
        question: "Which room do you spend the most time in?",
        sample:
          "Probably the kitchen, even though it's the smallest room. We have a little table there, and the internet is strongest next to the fridge. So we eat there, study there, and usually end up talking until midnight.",
        tip: "Name the room first, then give a reason and say what you do there.",
      },
      {
        id: "s1-home-3",
        question: "What would you like to change about your home?",
        sample:
          "I'd love to have a balcony. My room only has one narrow window, and it looks straight at another wall. If I had even a small balcony, I'd put a chair there and read in the evening.",
        tip: "Use would and if to talk about something that is not real yet.",
      },
      {
        id: "s1-home-4",
        question: "Do you plan to stay there for a long time?",
        sample:
          "Not really. I finish my degree in about a year, and then I'll go wherever I find a job. I'll miss it, though, because it's the first place where I paid my own rent.",
        tip: "Answer yes or no, give your plan, and add how you feel about it.",
      },
    ],
  },
  {
    id: "s1-mornings",
    part: 1,
    topic: "Mornings",
    persona: "Demo speaker: Nila (made-up person)",
    questions: [
      {
        id: "s1-mornings-1",
        question: "What do you usually do in the first hour after you wake up?",
        sample:
          "I get up at about half past five because my hospital shift starts at seven. First I go up to the roof and water my plants, which takes ten minutes. After that I have tea and a boiled egg with my mother, and then I run for the bus.",
        tip: "Use the present simple and put the actions in order with first, after that and then.",
      },
      {
        id: "s1-mornings-2",
        question: "Is your morning different on a day off?",
        sample:
          "Very different. On a day off I don't set an alarm, so I sleep until eight or even nine. Then I make flat bread with my father, which we never have time for during the week.",
        tip: "Show the difference clearly by comparing one normal habit with one free day habit.",
      },
      {
        id: "s1-mornings-3",
        question: "Did you find it easy to get up early when you were a child?",
        sample:
          "No, I was terrible at it. My mother used to open the curtains and play the radio very loudly to get me out of bed. I only changed when I started nursing school, because the first class was at seven thirty.",
        tip: "Use used to for a past habit, then say when it changed.",
      },
      {
        id: "s1-mornings-4",
        question: "What helps you feel ready for the day?",
        sample:
          "A few quiet minutes, more than anything. If I sit on the roof with my tea before the traffic gets noisy, I feel calm at work. If I skip that, I'm a bit rushed all day.",
        tip: "Give one thing and explain what happens with it and without it.",
      },
    ],
  },
  {
    id: "s1-buses",
    part: 1,
    topic: "Travelling around your town",
    persona: "Demo speaker: Tomas (made-up person)",
    questions: [
      {
        id: "s1-buses-1",
        question: "How do you normally get to work or school?",
        sample:
          "I cycle, unless it's raining hard. It's about six kilometres, and I drop my son Leo at nursery on the way, so he sits on the back and tells me which dogs he can see. By car it would take longer because of the traffic.",
        tip: "Say how, how long or how far, and one thing that happens on the way.",
      },
      {
        id: "s1-buses-2",
        question: "What do you think of the public transport where you live?",
        sample:
          "It's quite good in the centre but weak in the outer areas. Trams come every eight minutes near my office, but my parents live on the edge of town and wait half an hour for a bus. I'd say it needs more evening buses.",
        tip: "Give one good point and one bad point, so your answer sounds balanced.",
      },
      {
        id: "s1-buses-3",
        question: "Do you ever talk to strangers when you travel?",
        sample:
          "Not on purpose, but it happens because of Leo. He says hello to everyone on the tram. Last month he told an old man about his new shoes, and we chatted for five stops.",
        tip: "A very short true story makes a simple answer more interesting.",
      },
      {
        id: "s1-buses-4",
        question: "Would you like to travel around your town in a different way?",
        sample:
          "Yes, I'd like to go by boat, actually. There's a river right through the middle of town, but nobody uses it for transport. I think a small ferry would be a lovely way to get to the office.",
        tip: "Use would like to and explain why your idea is better or more fun.",
      },
    ],
  },
  {
    id: "s1-drawing",
    part: 1,
    topic: "Drawing and making things",
    persona: "Demo speaker: Hana (made-up person)",
    questions: [
      {
        id: "s1-drawing-1",
        question: "Do you enjoy making things with your hands?",
        sample:
          "Yes, a lot. I'm studying design, so I cut and glue paper almost every day. At the moment I'm making a lamp out of old newspaper, and there is glue on nearly everything I own.",
        tip: "Add what you are doing at the moment to show another tense.",
      },
      {
        id: "s1-drawing-2",
        question: "Did you have art lessons at school?",
        sample:
          "We did, but only once every two weeks. The teacher, a very quiet woman, let us draw anything we wanted, so I drew shoes for a whole year. I think that's when I decided to be a designer.",
        tip: "Use the past simple and link the past to who you are now.",
      },
      {
        id: "s1-drawing-3",
        question: "Would you rather receive a handmade gift or one from a shop?",
        sample:
          "Handmade, definitely. My grandmother knitted me a green scarf when I moved to the capital, and it's a little too long, but I wear it every winter. A scarf from a shop would be perfect, but I wouldn't think of her.",
        tip: "Choose one side at once and support it with a real object.",
      },
      {
        id: "s1-drawing-4",
        question: "Is it important for children to draw?",
        sample:
          "I think so, because small children can't always explain their feelings in words. My little cousin drew our family with one very small person in the corner, and it was him after an argument. So a picture can tell you a lot.",
        tip: "Give your opinion, one reason, and one example from a child you know.",
      },
    ],
  },
  {
    id: "s1-weather",
    part: 1,
    topic: "Rain and weather",
    persona: "Demo speaker: Rafi (made-up person)",
    questions: [
      {
        id: "s1-weather-1",
        question: "What kind of weather is common in your home town?",
        sample:
          "It's hot and wet for a large part of the year. My town is next to a river, so from June to September the water comes very close to the road. Winter is short and dry, and that's when everybody is in a good mood.",
        tip: "Describe two seasons, so you can compare them.",
      },
      {
        id: "s1-weather-2",
        question: "What do you like to do on a rainy day?",
        sample:
          "I like to stay in and cook something fried, usually onion snacks, with my flatmates. We open the kitchen window and listen to the rain. It's the only time when nobody looks at a phone.",
        tip: "Describe a small scene, so the examiner can picture it.",
      },
      {
        id: "s1-weather-3",
        question: "Has bad weather ever changed your plans?",
        sample:
          "Yes, last year. I was going to visit my parents for a holiday, but there was a storm and all the boats stopped for two days. In the end I spent the holiday in the bus station and then went back to my flat.",
        tip: "Use was going to for a plan that did not happen.",
      },
      {
        id: "s1-weather-4",
        question: "Would you prefer to live in a colder country?",
        sample:
          "Maybe for a year or two, just to see real snow. But I don't think I could do it for ever, because I feel cold even in a room with a strong fan. I'd probably wear three jackets in the house.",
        tip: "Show both sides with maybe and but, and use a little humour if it feels natural.",
      },
    ],
  },
  {
    id: "s1-phone",
    part: 1,
    topic: "Messages and calls",
    persona: "Demo speaker: Nila (made-up person)",
    questions: [
      {
        id: "s1-phone-1",
        question: "Do you prefer to call people or send them messages?",
        sample:
          "It depends on the person. With friends I send short voice messages, because I'm often walking between two wards at the hospital. But I always call my grandmother, since she says that messages have no face.",
        tip: "It depends is a good start if you then explain both cases.",
      },
      {
        id: "s1-phone-2",
        question: "When do you switch your phone off?",
        sample:
          "During my shift it stays in my locker, so that's about eight hours. I also turn it off at dinner, because my father made a rule about it. At first I was annoyed, but now I quite like the peace.",
        tip: "Give exact times or places, not only sometimes.",
      },
      {
        id: "s1-phone-3",
        question: "Have you ever sent a message to the wrong person?",
        sample:
          "Oh yes, and it was embarrassing. I once sent my shopping list, with the words don't forget the onions, to my head nurse. The next day there was an onion on my desk, so luckily it became a joke.",
        tip: "Tell the story in two steps: the mistake, and what happened next.",
      },
      {
        id: "s1-phone-4",
        question: "How did your family keep in touch when you were young?",
        sample:
          "We had one phone at home, and it was in the living room, so everybody could hear you. My aunt lived abroad and called every Friday at eight. We used to stand in a line to speak to her for one minute each.",
        tip: "Use used to and one clear memory to describe life in the past.",
      },
    ],
  },
  {
    id: "s1-weekend-food",
    part: 1,
    topic: "Eating with other people",
    persona: "Demo speaker: Tomas (made-up person)",
    questions: [
      {
        id: "s1-weekend-food-1",
        question: "Who do you usually eat with?",
        sample:
          "In the evening I eat with my wife and our son. Lunch is different, because I just have a sandwich at my desk or sit with two people from my office. Dinner is the meal I look forward to.",
        tip: "Compare two meals to make a short question into a fuller answer.",
      },
      {
        id: "s1-weekend-food-2",
        question: "Is there a dish that you cook well?",
        sample:
          "I make a good potato soup with a lot of black pepper. The recipe is from my father's old cookbook, and I've changed only one thing, which is that I add garlic. It's cheap, it's quick, and even Leo eats it.",
        tip: "Say what it is, where the recipe comes from, and why you like it.",
      },
      {
        id: "s1-weekend-food-3",
        question: "Do you prefer eating at home or in a restaurant?",
        sample:
          "At home, at least while my son is small. Last time we went out, he hid under the table with a spoon and wouldn't come out. For birthdays, though, we go to a little fish place by the river.",
        tip: "Choose one, give a real reason, then add an exception with though.",
      },
      {
        id: "s1-weekend-food-4",
        question: "What food did you dislike as a child?",
        sample:
          "I couldn't stand mushrooms, because of the way they felt in my mouth. I used to hide them in my pocket and give them to our dog. Funnily enough, I love them now and put them on almost everything.",
        tip: "Compare then and now to show two tenses in one answer.",
      },
    ],
  },
  {
    id: "s1-sport",
    part: 1,
    topic: "Staying active",
    persona: "Demo speaker: Hana (made-up person)",
    questions: [
      {
        id: "s1-sport-1",
        question: "What do you do to keep fit?",
        sample:
          "I play badminton twice a week in the sports hall next to my college. I also walk a lot, because I'm new in the capital and I keep getting lost. My phone said I did fourteen thousand steps last Sunday.",
        tip: "Say what, how often and where, then add one detail.",
      },
      {
        id: "s1-sport-2",
        question: "Did you like sports lessons when you were at school?",
        sample:
          "Not at first, because we only ran around a field, and I was always near the back. Then a new teacher brought some badminton rackets, and suddenly I was good at something. After that I never missed a lesson.",
        tip: "Use then and after that to show how your feeling changed.",
      },
      {
        id: "s1-sport-3",
        question: "Do you like watching sport?",
        sample:
          "Only if I know someone in the team. I find football on TV quite slow, to be honest. But when my roommate plays basketball, I shout so much that I lose my voice.",
        tip: "Be honest, because a clear no with a reason is as good as a yes.",
      },
      {
        id: "s1-sport-4",
        question: "Is there a sport you want to try in the future?",
        sample:
          "I'd like to try climbing. There's an indoor wall near the train station, and people look so calm when they get to the top. I'm a bit afraid of heights, so I'll start with the children's wall.",
        tip: "Name the sport, say why, and say what might be difficult.",
      },
    ],
  },
];
