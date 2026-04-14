// Randomised good luck messages — feel free to add your own!
const messages = [
  "Good morning! Today is going to be amazing — you've got this!",
  "Rise and shine! Wishing you a day full of wins and good vibes.",
  "Good morning! Whatever today throws at you, you're more than ready for it.",
  "Hey you! Hope today treats you as wonderfully as you deserve.",
  "Good morning! Sending you all the luck in the world for today.",
  "Today is a brand new day full of possibilities — make it yours!",
  "Good morning! You're brilliant, capable, and today is going to prove it.",
  "Wishing you a day as lovely as your smile. You've got this!",
  "Good morning! Go out there and absolutely crush it today.",
  "Another day, another chance to show the world how awesome you are!",
  "Good morning! I believe in you more than you know. Have a great day!",
  "Sending you a big virtual hug and all the good luck for today!",
  "Good morning! May today be filled with coffee, good vibes, and zero stress.",
  "Today's forecast: 100% chance of you doing great things.",
  "Good morning! You're going to do something amazing today — I just know it.",
  "Hey! Don't forget — you're kind, smart, and incredibly capable. Own today!",
  "Good morning! Whatever today brings, face it with that beautiful smile.",
  "Luck isn't something you need — you make your own. But I'm sending it anyway!",
  "Good morning! Take a deep breath. You're exactly where you need to be.",
  "Today is going to be a good day. I can feel it. Go get 'em!",
];

function getRandomMessage() {
  return messages[Math.floor(Math.random() * messages.length)];
}

module.exports = { getRandomMessage };
