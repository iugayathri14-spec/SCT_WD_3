// Quiz Questions Database
const quizData = [
  {
    type: 'single',
    question: 'Which planet is known as the Red Planet?',
    options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
    answer: 1
  },
  {
    type: 'multi',
    question: 'Which of these are primary colors?',
    options: ['Red', 'Green', 'Blue', 'Yellow'],
    answer: [0, 2, 3]
  },
  {
    type: 'fill',
    question: 'The largest ocean on Earth is the ___ Ocean',
    answer: 'Pacific'
  },
  {
    type: 'single',
    question: 'Who painted the Mona Lisa?',
    options: ['Vincent Van Gogh', 'Pablo Picasso', 'Leonardo da Vinci', 'Michelangelo'],
    answer: 2
  },
  {
    type: 'fill',
    question: 'The currency of Japan is the Japanese ___',
    answer: 'Yen'
  },
  {
    type: 'single',
    question: 'What is the tallest mountain in the world?',
    options: ['K2', 'Mount Everest', 'Kangchenjunga', 'Lhotse'],
    answer: 1
  },
  {
    type: 'multi',
    question: 'Which of these countries are in Europe?',
    options: ['Spain', 'Brazil', 'Italy', 'Canada'],
    answer: [0, 2]
  },
  {
    type: 'fill',
    question: 'The chemical symbol for gold is ___',
    answer: 'Au'
  },
  {
    type: 'single',
    question: 'How many continents are there on Earth?',
    options: ['5', '6', '7', '8'],
    answer: 2
  },
  {
    type: 'single',
    question: 'Which animal is known as the King of the Jungle?',
    options: ['Tiger', 'Elephant', 'Lion', 'Leopard'],
    answer: 2
  }
];

// Quiz State
let currentQuestion = 0;
let score = 0;
let userAnswers = [];

// DOM Elements
const qNum = document.getElementById('qNum');
const qTotal = document.getElementById('qTotal');
const qType = document.getElementById('qType');
const qTypeLabel = document.getElementById('qTypeLabel');
const question = document.getElementById('question');
const optionsContainer = document.getElementById('optionsContainer');
const nextBtn = document.getElementById('nextBtn');
const progress = document.getElementById('progress');
const quizScreen = document.getElementById('quizScreen');
const resultScreen = document.getElementById('resultScreen');
const restartBtn = document.getElementById('restartBtn');

qTotal.textContent = quizData.length;

// Load Question
function loadQuestion() {
  const q = quizData[currentQuestion];
  qNum.textContent = currentQuestion + 1;
  question.textContent = q.question;
  progress.style.width = ((currentQuestion / quizData.length) * 100) + '%';
  nextBtn.disabled = true;

  if (q.type === 'single') {
    qType.textContent = 'Single Choice';
    qTypeLabel.textContent = 'Single Choice';
    optionsContainer.innerHTML = q.options.map((opt, i) => `
      <div class="option">
        <input type="radio" name="q" id="opt${i}" value="${i}">
        <label for="opt${i}">${opt}</label>
      </div>
    `).join('');

    document.querySelectorAll('.option').forEach((opt, i) => {
      opt.addEventListener('click', () => selectOption(i, 'single'));
    });

  } else if (q.type === 'multi') {
    qType.textContent = 'Multiple Choice';
    qTypeLabel.textContent = 'Multiple Choice';
    optionsContainer.innerHTML = q.options.map((opt, i) => `
      <div class="option">
        <input type="checkbox" id="opt${i}" value="${i}">
        <label for="opt${i}">${opt}</label>
      </div>
    `).join('');

    document.querySelectorAll('.option').forEach((opt, i) => {
      opt.addEventListener('click', () => selectOption(i, 'multi'));
    });

  } else if (q.type === 'fill') {
    qType.textContent = 'Fill in the Blank';
    qTypeLabel.textContent = 'Fill in the Blank';
    optionsContainer.innerHTML = `<input type="text" class="fill-input" id="fillAns" placeholder="Type your answer here...">`;
    document.getElementById('fillAns').addEventListener('input', checkFill);
  }
}

// Select Option
function selectOption(idx, type) {
  const q = quizData[currentQuestion];
  const options = document.querySelectorAll('.option');
  const opt = options[idx];

  if (type === 'single') {
    options.forEach(o => o.classList.remove('selected'));
    opt.classList.add('selected');
    opt.querySelector('input').checked = true;
    userAnswers[currentQuestion] = idx;
    nextBtn.disabled = false;
  } else if (type === 'multi') {
    opt.classList.toggle('selected');
    const checkbox = opt.querySelector('input');
    checkbox.checked =!checkbox.checked;
    const selected = Array.from(document.querySelectorAll('.option.selected')).map(o =>
      Array.from(options).indexOf(o)
    );
    userAnswers[currentQuestion] = selected;
    nextBtn.disabled = selected.length === 0;
  }
}

// Check Fill Answer
function checkFill() {
  const val = document.getElementById('fillAns').value.trim();
  userAnswers[currentQuestion] = val;
  nextBtn.disabled = val === '';
}

// Next Question
function nextQuestion() {
  currentQuestion++;
  if (currentQuestion < quizData.length) {
    loadQuestion();
  } else {
    showResults();
  }
}

// Show Results
function showResults() {
  quizData.forEach((q, i) => {
    let correct = false;
    if (q.type === 'single') {
      correct = userAnswers[i] === q.answer;
    } else if (q.type === 'multi') {
      const user = (userAnswers[i] || []).sort();
      const ans = [...q.answer].sort();
      correct = JSON.stringify(user) === JSON.stringify(ans);
    } else if (q.type === 'fill') {
      correct = (userAnswers[i] || '').toLowerCase().trim() === q.answer.toLowerCase().trim();
    }
    if (correct) score++;
  });

  progress.style.width = '100%';
  quizScreen.classList.add('hide');
  resultScreen.classList.remove('hide');

  document.getElementById('scoreNum').textContent = score;
  document.getElementById('totalQ').textContent = quizData.length;

  const pct = (score / quizData.length) * 100;
  let msg = pct === 100? 'Perfect Score! 🏆' :
            pct >= 80? 'Excellent! 🌟' :
            pct >= 60? 'Good Job! 👍' :
            pct >= 40? 'Keep Practicing! 📚' : 'Try Again! 💪';
  document.getElementById('resultMsg').textContent = msg;

  const review = document.getElementById('review');
  review.innerHTML = '<div class="review-title">Review Your Answers:</div>' +
    quizData.map((q, i) => {
      let correct = false;
      let userAns = '';
      let correctAns = '';

      if (q.type === 'single') {
        correct = userAnswers[i] === q.answer;
        userAns = q.options[userAnswers[i]] || 'No answer';
        correctAns = q.options[q.answer];
      } else if (q.type === 'multi') {
        const user = (userAnswers[i] || []).sort();
        const ans = [...q.answer].sort();
        correct = JSON.stringify(user) === JSON.stringify(ans);
        userAns = user.map(idx => q.options[idx]).join(', ') || 'No answer';
        correctAns = q.answer.map(idx => q.options[idx]).join(', ');
      } else if (q.type === 'fill') {
        correct = (userAnswers[i] || '').toLowerCase().trim() === q.answer.toLowerCase().trim();
        userAns = userAnswers[i] || 'No answer';
        correctAns = q.answer;
      }

      return `
        <div class="review-item ${correct? 'correct' : 'wrong'}">
          <div class="review-q">Q${i + 1}: ${q.question}</div>
          <div class="review-a">Your answer: ${userAns}</div>
          ${!correct? `<div class="review-a">Correct answer: ${correctAns}</div>` : ''}
        </div>
      `;
    }).join('');
}

// Restart Quiz
function restartQuiz() {
  currentQuestion = 0;
  score = 0;
  userAnswers = [];
  resultScreen.classList.add('hide');
  quizScreen.classList.remove('hide');
  loadQuestion();
}

// Event Listeners
nextBtn.addEventListener('click', nextQuestion);
restartBtn.addEventListener('click', restartQuiz);

// Start Quiz
loadQuestion();