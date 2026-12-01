(() => {
  "use strict";

  const gods = [
    { name: "Зевс", description: "Небо, гром и молнии, верховный владыка" },
    { name: "Аполлон", description: "Солнечный свет, покровитель искусств" },
    { name: "Арес", description: "Бог кровавой и жестокой войны" },
    { name: "Гера", description: "Покровительница брака и семьи" },
    { name: "Афина", description: "Мудрость, знания и справедливая война" },
    { name: "Гефест", description: "Бог огня, кузнечного дела и ремесел" },
    { name: "Посейдон", description: "Владыка моря, повелитель бурь" },
    { name: "Афродита", description: "Богиня красоты и любви" },
    { name: "Дионис", description: "Виноделие и растительность" },
    { name: "Деметра", description: "Богиня плодородия и земледелия" },
    { name: "Артемида", description: "Охота и все живое в лесах и поля" },
    { name: "Гестия", description: "Богиня домашнего очага и мира" },
  ];

  const questionText = document.querySelector("#question-text");
  const instruction = document.querySelector("#question-instruction");
  const answers = document.querySelector("#answers");
  const next = document.querySelector("#next");
  const status = document.querySelector("#quiz-status");
  const questionNumber = document.querySelector("#question-number");

  const recentGods = [];
  let round = 0;

  function shuffle(items) {
    const shuffled = [...items];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const other = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
    }
    return shuffled;
  }

  function markAnswer(button, isCorrect) {
    button.classList.add(isCorrect ? "is-correct" : "is-wrong");
    const label = document.createElement("span");
    label.className = "answer-status";
    label.textContent = isCorrect ? "Верно" : "Неверно";
    button.append(label);
  }

  function showQuestion() {
    const eligibleGods = gods.filter((god) => !recentGods.includes(god));
    const target = eligibleGods[Math.floor(Math.random() * eligibleGods.length)];
    recentGods.push(target);
    if (recentGods.length > 3) {
      recentGods.shift();
    }

    const askForDescription = Math.random() < 0.5;
    const promptKey = askForDescription ? "name" : "description";
    const answerKey = askForDescription ? "description" : "name";
    const distractors = shuffle(gods.filter((god) => god !== target)).slice(0, 3);
    const options = shuffle([target, ...distractors]);
    const correctIndex = options.indexOf(target);

    round += 1;
    questionNumber.textContent = String(round).padStart(2, "0");
    questionText.textContent = target[promptKey];
    instruction.textContent = askForDescription ? "Выберите описание" : "Выберите имя";
    next.hidden = true;
    status.textContent = "";

    const buttons = options.map((option, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "answer";

      const text = document.createElement("span");
      text.className = "answer-text";
      text.textContent = option[answerKey];
      button.append(text);

      button.addEventListener("click", () => {
        if (button.disabled) {
          return;
        }
        for (const answer of buttons) {
          answer.disabled = true;
        }

        markAnswer(buttons[correctIndex], true);
        if (index === correctIndex) {
          status.textContent = "Верно.";
        } else {
          markAnswer(button, false);
          status.textContent = `Неверно. Правильный ответ: ${target[answerKey]}.`;
        }
        next.hidden = false;
      });

      return button;
    });

    answers.replaceChildren(...buttons);
  }

  next.addEventListener("click", () => {
    if (next.hidden) {
      return;
    }
    showQuestion();
    questionText.focus();
  });

  showQuestion();
})();
