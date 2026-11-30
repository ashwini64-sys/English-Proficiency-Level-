(() => {
  const questions = window.quizQuestions;
  const welcome = document.querySelector("#welcome");
  const quiz = document.querySelector("#quiz");
  const results = document.querySelector("#results");
  const questionText = document.querySelector("#question-text");
  const questionCount = document.querySelector("#question-count");
  const questionCategory = document.querySelector("#question-category");
  const answerOptions = document.querySelector("#answer-options");
  const answerHint = document.querySelector("#answer-hint");
  const questionGrid = document.querySelector("#question-grid");
  const progressFill = document.querySelector("#progress-fill");
  const progressTrack = document.querySelector(".progress-track");
  const answeredCount = document.querySelector("#answered-count");
  const previousButton = document.querySelector("#previous-button");
  const nextButton = document.querySelector("#next-button");
  const finishButton = document.querySelector("#finish-button");
  const answers = Array(questions.length).fill(null);
  let currentQuestion = 0;

  function renderGrid() {
    questionGrid.replaceChildren();
    questions.forEach((_, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "grid-button";
      button.textContent = String(index + 1);
      button.setAttribute("aria-label", `Go to question ${index + 1}${answers[index] === null ? ", unanswered" : ", answered"}`);
      if (answers[index] !== null) button.classList.add("is-answered");
      if (index === currentQuestion) {
        button.classList.add("is-current");
        button.setAttribute("aria-current", "step");
      }
      button.addEventListener("click", () => {
        currentQuestion = index;
        renderQuestion();
      });
      questionGrid.append(button);
    });
  }

  function renderQuestion() {
    const question = questions[currentQuestion];
    questionText.textContent = question.text;
    questionCategory.textContent = question.category;
    questionCount.textContent = `Question ${currentQuestion + 1} of ${questions.length}`;
    progressFill.style.width = `${((currentQuestion + 1) / questions.length) * 100}%`;
    progressTrack.setAttribute("aria-valuenow", String(currentQuestion + 1));
    answeredCount.textContent = `${answers.filter((answer) => answer !== null).length}/${questions.length}`;
    answerHint.textContent = "";
    answerOptions.replaceChildren(answerOptions.querySelector("legend"));
    question.options.forEach((optionText, index) => {
      const label = document.createElement("label");
      label.className = "option";
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "answer";
      input.value = String(index);
      input.checked = answers[currentQuestion] === index;
      input.setAttribute("aria-label", `${String.fromCharCode(65 + index)}: ${optionText}`);
      input.addEventListener("change", () => {
        answers[currentQuestion] = index;
        answeredCount.textContent = `${answers.filter((answer) => answer !== null).length}/${questions.length}`;
        renderGrid();
      });
      const card = document.createElement("span");
      card.className = "option-card";
      const key = document.createElement("span");
      key.className = "option-key";
      key.textContent = String.fromCharCode(65 + index);
      const text = document.createElement("span");
      text.className = "option-text";
      text.textContent = optionText;
      card.append(key, text);
      label.append(input, card);
      answerOptions.append(label);
    });
    previousButton.disabled = currentQuestion === 0;
    previousButton.style.opacity = currentQuestion === 0 ? ".5" : "1";
    nextButton.hidden = currentQuestion === questions.length - 1;
    finishButton.hidden = currentQuestion !== questions.length - 1;
    renderGrid();
  }

  function getLevel(score) {
    if (score <= 20) return { code: "A1", name: "Beginner", range: "0–20%" };
    if (score <= 40) return { code: "A2", name: "Elementary", range: "21–40%" };
    if (score <= 60) return { code: "B1", name: "Intermediate", range: "41–60%" };
    if (score <= 80) return { code: "B2", name: "Upper intermediate", range: "61–80%" };
    if (score <= 90) return { code: "C1", name: "Advanced", range: "81–90%" };
    return { code: "C2", name: "Proficient", range: "91–100%" };
  }

  function finishQuiz() {
    const unanswered = answers.filter((answer) => answer === null).length;
    if (unanswered > 0) {
      const firstUnanswered = answers.indexOf(null);
      answerHint.textContent = `${unanswered} question${unanswered === 1 ? "" : "s"} left unanswered. Jump to the first one to finish the quiz.`;
      currentQuestion = firstUnanswered;
      renderQuestion();
      answerHint.textContent = `${unanswered} question${unanswered === 1 ? "" : "s"} left unanswered. Choose an answer to continue.`;
      questionText.focus();
      return;
    }

    const correct = questions.reduce((total, question, index) => total + Number(answers[index] === question.answer), 0);
    const level = getLevel(correct);
    const percentage = Math.round((correct / questions.length) * 100);
    const categoryScores = questions.reduce((scores, question, index) => {
      const category = question.category.split(" · ")[0];
      scores[category] ??= { correct: 0, total: 0 };
      scores[category].total += 1;
      scores[category].correct += Number(answers[index] === question.answer);
      return scores;
    }, {});

    results.innerHTML = "";
    const header = document.createElement("div");
    header.className = "result-header";
    header.innerHTML = `<div class="eyebrow" style="justify-content:center"><span class="eyebrow-dot"></span> Your result</div>
      <div class="result-score">${percentage}%<small>${correct} out of ${questions.length} correct</small></div>
      <h1>${level.name}</h1>
      <span class="level-badge">${level.code} · ${level.range}</span>
      <p>This is an indicative estimate based on this quiz. A formal CEFR assessment tests additional skills, including speaking and listening.</p>`;
    const breakdown = document.createElement("div");
    breakdown.className = "result-breakdown";
    Object.entries(categoryScores).forEach(([category, score]) => {
      const item = document.createElement("div");
      item.className = "breakdown-item";
      item.innerHTML = `<strong>${score.correct}/${score.total}</strong><span>${category}</span>`;
      breakdown.append(item);
    });
    const reviewHeading = document.createElement("h2");
    reviewHeading.className = "review-heading";
    reviewHeading.textContent = "Answer review";
    const reviewList = document.createElement("div");
    reviewList.className = "review-list";
    questions.forEach((question, index) => {
      const isCorrect = answers[index] === question.answer;
      const item = document.createElement("article");
      item.className = `review-item ${isCorrect ? "is-correct" : "is-wrong"}`;
      const prompt = document.createElement("p");
      prompt.className = "review-question";
      prompt.textContent = `${index + 1}. ${question.text}`;
      const yourAnswer = document.createElement("p");
      yourAnswer.className = "review-answer";
      yourAnswer.textContent = `Your answer: ${question.options[answers[index]]}${isCorrect ? " ✓" : ""}`;
      item.append(prompt, yourAnswer);
      if (!isCorrect) {
        const correctAnswer = document.createElement("p");
        correctAnswer.className = "review-answer";
        correctAnswer.textContent = `Correct answer: ${question.options[question.answer]}`;
        item.append(correctAnswer);
      }
      reviewList.append(item);
    });
    const actions = document.createElement("div");
    actions.className = "results-actions";
    const retake = document.createElement("button");
    retake.className = "button button-primary";
    retake.type = "button";
    retake.textContent = "Take the quiz again";
    retake.addEventListener("click", () => {
      answers.fill(null);
      currentQuestion = 0;
      results.hidden = true;
      welcome.hidden = false;
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    actions.append(retake);
    results.append(header, breakdown, reviewHeading, reviewList, actions);
    quiz.hidden = true;
    results.hidden = false;
    results.focus?.();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelector("#start-button").addEventListener("click", () => {
    welcome.hidden = true;
    results.hidden = true;
    quiz.hidden = false;
    currentQuestion = 0;
    renderQuestion();
    questionText.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  previousButton.addEventListener("click", () => {
    if (currentQuestion > 0) {
      currentQuestion -= 1;
      renderQuestion();
      questionText.focus();
    }
  });
  nextButton.addEventListener("click", () => {
    if (answers[currentQuestion] === null) {
      answerHint.textContent = "Choose an answer before continuing.";
      answerOptions.querySelector("input")?.focus();
      return;
    }
    currentQuestion += 1;
    renderQuestion();
    questionText.focus();
  });
  finishButton.addEventListener("click", finishQuiz);
  document.querySelector("#exit-button").addEventListener("click", () => {
    if (window.confirm("Exit the quiz? Your answers will be cleared.")) {
      answers.fill(null);
      currentQuestion = 0;
      quiz.hidden = true;
      welcome.hidden = false;
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  });
})();
