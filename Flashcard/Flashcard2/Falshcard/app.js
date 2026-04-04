const STORAGE_KEY = "linguaCards.v1";

const state = {
  cards: [],
  editingId: null,
  study: {
    deck: [],
    index: 0,
    showBack: false,
    correct: 0,
    incorrect: 0,
  },
  test: {
    deck: [],
    index: 0,
    score: 0,
    checked: false,
  },
};

const elements = {};

const createId = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const shuffle = (array) => {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const loadCards = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    state.cards = raw ? JSON.parse(raw) : [];
  } catch (error) {
    state.cards = [];
  }
};

const saveCards = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cards));
};

const setTabs = (targetId) => {
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.view === targetId);
  });
  document.querySelectorAll(".view").forEach((view) => {
    view.classList.toggle("active", view.id === targetId);
  });
};

const renderCardList = () => {
  const list = elements.cardList;
  list.innerHTML = "";

  if (state.cards.length === 0) {
    elements.emptyHint.style.display = "block";
    return;
  }

  elements.emptyHint.style.display = "none";

  state.cards.forEach((card) => {
    const cardEl = document.createElement("div");
    cardEl.className = "card-item";
    cardEl.innerHTML = `
      <h3>${card.front}</h3>
      <p><strong>${card.back}</strong></p>
      ${card.example ? `<p class="muted">${card.example}</p>` : ""}
      <div class="card-actions">
        <button class="ghost" data-action="edit" data-id="${card.id}">Edit</button>
        <button class="ghost" data-action="delete" data-id="${card.id}">Delete</button>
      </div>
    `;
    list.appendChild(cardEl);
  });
};

const updateHeaderStats = () => {
  elements.totalCards.textContent = state.cards.length;
};

const resetForm = () => {
  elements.cardForm.reset();
  state.editingId = null;
  elements.saveBtn.textContent = "Save card";
  elements.cancelEdit.hidden = true;
};

const handleFormSubmit = (event) => {
  event.preventDefault();
  const front = elements.frontInput.value.trim();
  const back = elements.backInput.value.trim();
  const example = elements.exampleInput.value.trim();

  if (!front || !back) return;

  if (state.editingId) {
    state.cards = state.cards.map((card) =>
      card.id === state.editingId
        ? { ...card, front, back, example }
        : card
    );
  } else {
    state.cards.unshift({
      id: createId(),
      front,
      back,
      example,
      createdAt: new Date().toISOString(),
    });
  }

  saveCards();
  renderAll();
  resetForm();
};

const handleCardListClick = (event) => {
  const action = event.target.dataset.action;
  const cardId = event.target.dataset.id;
  if (!action || !cardId) return;

  if (action === "delete") {
    const confirmed = window.confirm("Delete this card?");
    if (!confirmed) return;
    state.cards = state.cards.filter((card) => card.id !== cardId);
    saveCards();
    renderAll();
    return;
  }

  if (action === "edit") {
    const card = state.cards.find((item) => item.id === cardId);
    if (!card) return;
    state.editingId = card.id;
    elements.frontInput.value = card.front;
    elements.backInput.value = card.back;
    elements.exampleInput.value = card.example || "";
    elements.saveBtn.textContent = "Update card";
    elements.cancelEdit.hidden = false;
  }
};

const setupStudyDeck = () => {
  state.study.deck = shuffle(state.cards);
  state.study.index = 0;
  state.study.correct = 0;
  state.study.incorrect = 0;
  state.study.showBack = false;
};

const renderStudyCard = () => {
  if (state.cards.length === 0) {
    elements.studyFront.textContent = "Add cards to begin.";
    elements.studyBackWrap.classList.add("hidden");
    elements.studyProgress.textContent = "0 / 0";
    elements.studyCorrect.textContent = "0";
    elements.studyIncorrect.textContent = "0";
    return;
  }

  if (state.study.deck.length === 0 || state.study.index >= state.study.deck.length) {
    setupStudyDeck();
  }

  const current = state.study.deck[state.study.index];
  elements.studyFront.textContent = current.front;
  elements.studyBack.textContent = current.back;
  elements.studyExample.textContent = current.example || "";
  elements.studyBackWrap.classList.toggle("hidden", !state.study.showBack);
  elements.studyProgress.textContent = `${state.study.index + 1} / ${state.study.deck.length}`;
  elements.studyCorrect.textContent = state.study.correct;
  elements.studyIncorrect.textContent = state.study.incorrect;
};

const revealStudyBack = () => {
  if (state.cards.length === 0) return;
  state.study.showBack = true;
  renderStudyCard();
};

const markStudy = (isCorrect) => {
  if (state.cards.length === 0) return;
  if (isCorrect) {
    state.study.correct += 1;
  } else {
    state.study.incorrect += 1;
  }
  state.study.index += 1;
  state.study.showBack = false;
  renderStudyCard();
};

const startTest = () => {
  if (state.cards.length === 0) return;
  state.test.deck = shuffle(state.cards);
  state.test.index = 0;
  state.test.score = 0;
  state.test.checked = false;
  elements.testIntro.classList.add("hidden");
  elements.testForm.classList.remove("hidden");
  renderTest();
};

const normalize = (value) => value.trim().toLowerCase();

const renderTest = () => {
  if (state.test.index >= state.test.deck.length) {
    elements.testPrompt.textContent = "Test complete!";
    elements.testFeedback.textContent = `Final score: ${state.test.score} / ${state.test.deck.length}`;
    elements.checkAnswer.disabled = true;
    elements.nextQuestion.hidden = true;
    return;
  }

  const current = state.test.deck[state.test.index];
  elements.testPrompt.textContent = current.front;
  elements.testProgress.textContent = `${state.test.index + 1} / ${state.test.deck.length}`;
  elements.testScore.textContent = state.test.score;
  elements.testAnswer.value = "";
  elements.testFeedback.textContent = "";
  elements.testExample.textContent = "";
  elements.testExample.classList.add("hidden");
  elements.checkAnswer.disabled = false;
  elements.nextQuestion.hidden = true;
  state.test.checked = false;
};

const handleTestSubmit = (event) => {
  event.preventDefault();
  if (state.test.checked) return;
  const current = state.test.deck[state.test.index];
  const answer = normalize(elements.testAnswer.value);
  if (!answer) return;

  const correct = normalize(current.back);
  if (answer === correct) {
    state.test.score += 1;
    elements.testFeedback.textContent = "✅ Correct!";
  } else {
    elements.testFeedback.textContent = `❌ Correct answer: ${current.back}`;
  }
  if (current.example) {
    elements.testExample.textContent = `Example: ${current.example}`;
    elements.testExample.classList.remove("hidden");
  } else {
    elements.testExample.textContent = "";
    elements.testExample.classList.add("hidden");
  }
  elements.testScore.textContent = state.test.score;
  elements.checkAnswer.disabled = true;
  elements.nextQuestion.hidden = false;
  state.test.checked = true;
};

const nextTestQuestion = () => {
  if (!state.test.checked) return;
  state.test.index += 1;
  renderTest();
};

const exportCards = () => {
  const data = JSON.stringify(state.cards, null, 2);
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `lingua-cards-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
};

const importCards = () => {
  const file = elements.importFile.files[0];
  if (!file) {
    elements.importStatus.textContent = "Choose a JSON file first.";
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (!Array.isArray(parsed)) {
        throw new Error("Invalid format");
      }
      state.cards = parsed.map((card) => ({
        id: card.id || createId(),
        front: card.front || "",
        back: card.back || "",
        example: card.example || "",
        createdAt: card.createdAt || new Date().toISOString(),
      }));
      saveCards();
      renderAll();
      elements.importStatus.textContent = "Import successful.";
    } catch (error) {
      elements.importStatus.textContent = "Could not read that file.";
    }
  };
  reader.readAsText(file);
};

const bindEvents = () => {
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => setTabs(tab.dataset.view));
  });

  elements.cardForm.addEventListener("submit", handleFormSubmit);
  elements.cardList.addEventListener("click", handleCardListClick);
  elements.cancelEdit.addEventListener("click", resetForm);

  elements.showAnswer.addEventListener("click", revealStudyBack);
  elements.markCorrect.addEventListener("click", () => markStudy(true));
  elements.markIncorrect.addEventListener("click", () => markStudy(false));

  elements.startTest.addEventListener("click", startTest);
  elements.testForm.addEventListener("submit", handleTestSubmit);
  elements.nextQuestion.addEventListener("click", nextTestQuestion);

  elements.exportCards.addEventListener("click", exportCards);
  elements.exportTop.addEventListener("click", exportCards);
  elements.importCards.addEventListener("click", importCards);
};

const renderAll = () => {
  renderCardList();
  updateHeaderStats();
  renderStudyCard();
  if (state.test.deck.length) {
    renderTest();
  }
};

const cacheElements = () => {
  elements.cardForm = document.getElementById("cardForm");
  elements.frontInput = document.getElementById("frontInput");
  elements.backInput = document.getElementById("backInput");
  elements.exampleInput = document.getElementById("exampleInput");
  elements.saveBtn = document.getElementById("saveBtn");
  elements.cancelEdit = document.getElementById("cancelEdit");
  elements.cardList = document.getElementById("cardList");
  elements.emptyHint = document.getElementById("emptyHint");
  elements.totalCards = document.getElementById("totalCards");
  elements.studyFront = document.getElementById("studyFront");
  elements.studyBack = document.getElementById("studyBack");
  elements.studyExample = document.getElementById("studyExample");
  elements.studyBackWrap = document.getElementById("studyBackWrap");
  elements.showAnswer = document.getElementById("showAnswer");
  elements.markCorrect = document.getElementById("markCorrect");
  elements.markIncorrect = document.getElementById("markIncorrect");
  elements.studyProgress = document.getElementById("studyProgress");
  elements.studyCorrect = document.getElementById("studyCorrect");
  elements.studyIncorrect = document.getElementById("studyIncorrect");
  elements.startTest = document.getElementById("startTest");
  elements.testForm = document.getElementById("testForm");
  elements.testPrompt = document.getElementById("testPrompt");
  elements.testAnswer = document.getElementById("testAnswer");
  elements.checkAnswer = document.getElementById("checkAnswer");
  elements.nextQuestion = document.getElementById("nextQuestion");
  elements.testFeedback = document.getElementById("testFeedback");
  elements.testExample = document.getElementById("testExample");
  elements.testProgress = document.getElementById("testProgress");
  elements.testScore = document.getElementById("testScore");
  elements.testIntro = document.getElementById("testIntro");
  elements.exportCards = document.getElementById("exportCards");
  elements.exportTop = document.getElementById("exportTop");
  elements.importFile = document.getElementById("importFile");
  elements.importCards = document.getElementById("importCards");
  elements.importStatus = document.getElementById("importStatus");
};

const init = () => {
  cacheElements();
  loadCards();
  setupStudyDeck();
  renderAll();
  bindEvents();
};

document.addEventListener("DOMContentLoaded", init);
