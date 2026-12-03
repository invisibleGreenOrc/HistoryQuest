(() => {
  "use strict";

  const questionText = document.querySelector("#question-text");
  const questionContext = document.querySelector("#question-context");
  const instruction = document.querySelector("#question-instruction");
  const answers = document.querySelector("#answers");
  const next = document.querySelector("#next");
  const status = document.querySelector("#quiz-status");
  const questionNumber = document.querySelector("#question-number");

  const recentSubjects = [];
  let round = 0;

  function pick(items) {
    return items[Math.floor(Math.random() * items.length)];
  }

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

  function makeOptions(subject, item, askForItem) {
    const correct = askForItem ? item.label : subject.name;
    const options = [correct];
    const usedTitles = new Set(subject.items.map((entry) => entry.title));
    const others = shuffle(quizTopic.subjects.filter((other) => other !== subject));

    for (const other of others) {
      if (askForItem) {
        // A shared title cannot serve as a distractor for one of its authors.
        const available = other.items.filter((entry) => !usedTitles.has(entry.title));
        if (!available.length) continue;
        const distractor = pick(available);
        usedTitles.add(distractor.title);
        options.push(distractor.label);
      } else {
        if (other.items.some((entry) => entry.title === item.title)) continue;
        options.push(other.name);
      }
      if (options.length === 4) break;
    }
    return shuffle(options);
  }

  function makePairQuestion(subject) {
    const askForItem = Math.random() < 0.5;
    const item = pick(subject.items);
    const correct = askForItem ? item.label : subject.name;
    return {
      text: askForItem ? subject.name : item.label,
      instruction: askForItem ? quizTopic.chooseItem : quizTopic.chooseSubject,
      correct,
      options: makeOptions(subject, item, askForItem),
    };
  }

  const makeQuestion = quizTopic.makeQuestion ?? makePairQuestion;

  function showQuestion() {
    const eligible = quizTopic.subjects.filter((subject) => !recentSubjects.includes(subject));
    const subject = pick(eligible);
    recentSubjects.push(subject);
    if (recentSubjects.length > 3) recentSubjects.shift();

    const question = makeQuestion(subject, { pick, shuffle });
    const { options, correct } = question;
    const correctIndex = options.indexOf(correct);

    round += 1;
    questionNumber.textContent = String(round).padStart(2, "0");
    if (questionContext) {
      questionContext.textContent = question.context;
      questionContext.hidden = !question.context;
    }
    questionText.textContent = question.text;
    instruction.textContent = question.instruction;
    next.hidden = true;
    status.textContent = "";

    const buttons = options.map((option, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "answer";

      const text = document.createElement("span");
      text.className = "answer-text";
      text.textContent = option;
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
          status.textContent = `Неверно. Правильный ответ: ${correct}.`;
        }
        if (questionContext && question.source) {
          questionContext.textContent = question.source;
          questionContext.hidden = false;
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
