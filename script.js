const display = document.getElementById("display");
const buttons = document.querySelectorAll(".buttons button");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistory");

let currentInput = "";

// localStorage se history load karo
let calculationHistory = JSON.parse(localStorage.getItem("calcHistory")) || [];
renderHistory();

buttons.forEach((button) => {
  button.addEventListener("click", () => {
    const value = button.dataset.value;
    playClickSound();
    handleInput(value);
  });
});

// keyboard support
document.addEventListener("keydown", (event) => {
  const key = event.key;

  if ((key >= "0" && key <= "9") || key === "." || key === "+" || key === "-" || key === "*" || key === "/" || key === "%") {
    handleInput(key);
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    handleInput("=");
  } else if (key === "Backspace") {
    handleInput("DEL");
  } else if (key === "Escape") {
    handleInput("AC");
  }
});

clearHistoryBtn.addEventListener("click", () => {
  calculationHistory = [];
  localStorage.setItem("calcHistory", JSON.stringify(calculationHistory));
  renderHistory();
});

function handleInput(value) {
  if (value === "AC") {
    currentInput = "";
    updateDisplay();
    return;
  }

  if (value === "DEL") {
    currentInput = currentInput.slice(0, -1);
    updateDisplay();
    return;
  }

  if (value === "=") {
    calculateResult();
    return;
  }

  if (isOperator(value)) {
    if (currentInput === "") return;

    const lastChar = currentInput[currentInput.length - 1];
    if (isOperator(lastChar)) {
      currentInput = currentInput.slice(0, -1) + value;
    } else {
      currentInput += value;
    }
  } else {
    currentInput += value;
  }

  updateDisplay();
}

function updateDisplay() {
  display.value = currentInput || "";
}

function isOperator(char) {
  return ["+", "-", "*", "/", "%"].includes(char);
}

// eval ke bina calculation
function calculateResult() {
  if (currentInput === "") return;

  const lastChar = currentInput[currentInput.length - 1];
  if (isOperator(lastChar)) return;

  try {
    const expression = currentInput;
    const tokens = tokenize(expression);
    const postfix = infixToPostfix(tokens);
    const result = evaluatePostfix(postfix);

    if (!isFinite(result)) {
      display.value = "Error";
      currentInput = "";
      return;
    }

    const finalResult = Number(result.toFixed(10)).toString();
    addToHistory(expression, finalResult);

    currentInput = finalResult;
    display.value = finalResult;
  } catch (error) {
    display.value = "Error";
    currentInput = "";
  }
}

function tokenize(expression) {
  const tokens = [];
  let number = "";

  for (let i = 0; i < expression.length; i++) {
    const char = expression[i];

    if ((char >= "0" && char <= "9") || char === ".") {
      number += char;
    } else if (isOperator(char)) {
      if (number !== "") {
        tokens.push(number);
        number = "";
      }
      tokens.push(char);
    }
  }

  if (number !== "") {
    tokens.push(number);
  }

  return tokens;
}

function precedence(operator) {
  if (operator === "+" || operator === "-") return 1;
  if (operator === "*" || operator === "/" || operator === "%") return 2;
  return 0;
}

function infixToPostfix(tokens) {
  const output = [];
  const operators = [];

  for (let token of tokens) {
    if (!isNaN(token)) {
      output.push(token);
    } else if (isOperator(token)) {
      while (
        operators.length &&
        precedence(operators[operators.length - 1]) >= precedence(token)
      ) {
        output.push(operators.pop());
      }
      operators.push(token);
    }
  }

  while (operators.length) {
    output.push(operators.pop());
  }

  return output;
}

function evaluatePostfix(postfix) {
  const stack = [];

  for (let token of postfix) {
    if (!isNaN(token)) {
      stack.push(parseFloat(token));
    } else {
      const b = stack.pop();
      const a = stack.pop();

      let result = 0;

      switch (token) {
        case "+":
          result = a + b;
          break;
        case "-":
          result = a - b;
          break;
        case "*":
          result = a * b;
          break;
        case "/":
          result = a / b;
          break;
        case "%":
          result = a % b;
          break;
      }

      stack.push(result);
    }
  }

  return stack[0];
}

function addToHistory(expression, result) {
  calculationHistory.unshift(`${expression} = ${result}`);

  if (calculationHistory.length > 10) {
    calculationHistory.pop();
  }

  localStorage.setItem("calcHistory", JSON.stringify(calculationHistory));
  renderHistory();
}

function renderHistory() {
  historyList.innerHTML = "";

  if (calculationHistory.length === 0) {
    historyList.innerHTML = `<li class="empty-history">No calculations yet</li>`;
    return;
  }

  calculationHistory.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    historyList.appendChild(li);
  });
}

// simple beep sound
function playClickSound() {
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();

  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(500, audioContext.currentTime);

  gainNode.gain.setValueAtTime(0.05, audioContext.currentTime);

  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.06);
}