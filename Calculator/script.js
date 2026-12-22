const currentDisplay = document.getElementById("current");
const previousDisplay = document.getElementById("previous");
const themeToggle = document.getElementById("themeToggle");
const historyList = document.getElementById("historyList");
const clearHistoryButton = document.getElementById("clearHistory");

let currentInput = "0";
let previousInput = "";
let operator = null;
let shouldReset = false;

let calculationHistory = [];

try {
    calculationHistory = JSON.parse(
        localStorage.getItem("eliteCalculatorHistory") || "[]"
    );

    if (!Array.isArray(calculationHistory)) {
        calculationHistory = [];
    }
} catch {
    calculationHistory = [];
}

// Theme management
function applyTheme(isLight) {
    document.body.classList.toggle("light-mode", isLight);

    themeToggle.textContent = isLight ? "☾" : "☀";
    themeToggle.setAttribute(
        "aria-label",
        isLight ? "Switch to dark mode" : "Switch to light mode"
    );
    themeToggle.title = isLight
        ? "Switch to dark mode"
        : "Switch to light mode";

    localStorage.setItem("eliteCalculatorTheme", isLight ? "light" : "dark");
}

const savedTheme = localStorage.getItem("eliteCalculatorTheme");
applyTheme(savedTheme === "light");

themeToggle.addEventListener("click", () => {
    const isLight = !document.body.classList.contains("light-mode");
    applyTheme(isLight);
});

// Display
function updateDisplay() {
    currentDisplay.textContent = currentInput;

    previousDisplay.textContent = operator
        ? `${previousInput} ${operator}`
        : "";
}

// Add numbers
function addNumber(number) {
    if (currentInput === "Error") clearAll();

    if (shouldReset) {
        currentInput = number === "." ? "0." : number;
        shouldReset = false;
        updateDisplay();
        return;
    }

    if (number === "." && currentInput.includes(".")) return;

    if (currentInput === "0" && number !== ".") {
        currentInput = number;
    } else if (currentInput.length < 15) {
        currentInput += number;
    }

    updateDisplay();
}

// Select operator
function chooseOperator(selectedOperator) {
    if (currentInput === "Error") return;

    if (operator && !shouldReset) {
        calculate();
    }

    previousInput = currentInput;
    operator = selectedOperator;
    shouldReset = true;

    updateDisplay();
}

// Save calculation to history
function saveToHistory(expression, result) {
    calculationHistory.unshift({
        expression: expression,
        result: String(result)
    });

    // Keep only the latest 10 calculations
    calculationHistory = calculationHistory.slice(0, 10);

    try {
        localStorage.setItem(
            "eliteCalculatorHistory",
            JSON.stringify(calculationHistory)
        );
    } catch (error) {
        console.warn("Could not save calculation history.", error);
    }

    renderHistory();
}

// Display history
function renderHistory() {
    historyList.innerHTML = "";

    if (calculationHistory.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "empty-history";
        emptyMessage.textContent =
            "Your calculations will appear here.";

        historyList.appendChild(emptyMessage);
        return;
    }

    calculationHistory.forEach(item => {
        const row = document.createElement("div");
        row.className = "history-item";

        const expression = document.createElement("span");
        expression.className = "history-expression";
        expression.textContent = item.expression;

        const result = document.createElement("span");
        result.className = "history-result";
        result.textContent = `= ${item.result}`;

        row.append(expression, result);
        historyList.appendChild(row);
    });
}

// Clear history
clearHistoryButton.addEventListener("click", () => {
    calculationHistory = [];

    localStorage.removeItem("eliteCalculatorHistory");
    renderHistory();
});

// Calculate
function calculate() {
    if (!operator || shouldReset) return;

    const first = parseFloat(previousInput);
    const second = parseFloat(currentInput);
    const expression = `${previousInput} ${operator} ${currentInput}`;

    let result;

    switch (operator) {
        case "+":
            result = first + second;
            break;

        case "−":
            result = first - second;
            break;

        case "×":
            result = first * second;
            break;

        case "÷":
            if (second === 0) {
                currentInput = "Error";
                previousInput = "";
                operator = null;
                shouldReset = true;
                updateDisplay();
                return;
            }

            result = first / second;
            break;
    }

    result = Number(result.toPrecision(12));

    if (!Number.isFinite(result)) {
        currentInput = "Error";
        previousInput = "";
        operator = null;
        shouldReset = true;
        updateDisplay();
        return;
    }

    saveToHistory(expression, result);

    previousInput = "";
    operator = null;
    currentInput = String(result);
    shouldReset = true;

    updateDisplay();
}

// Clear calculator
function clearAll() {
    currentInput = "0";
    previousInput = "";
    operator = null;
    shouldReset = false;

    updateDisplay();
}

// Delete last digit
function deleteNumber() {
    if (currentInput === "Error" || shouldReset) {
        currentInput = "0";
        shouldReset = false;
    } else {
        currentInput = currentInput.length > 1
            ? currentInput.slice(0, -1)
            : "0";

        if (currentInput === "-") currentInput = "0";
    }

    updateDisplay();
}

// Percentage
function percentage() {
    if (currentInput === "Error") return;

    currentInput = String(
        Number((parseFloat(currentInput) / 100).toPrecision(12))
    );

    shouldReset = true;
    updateDisplay();
}

// Positive / Negative
function changeSign() {
    if (currentInput === "Error" || currentInput === "0") return;

    currentInput = currentInput.startsWith("-")
        ? currentInput.slice(1)
        : "-" + currentInput;

    updateDisplay();
}

// Number buttons
document.querySelectorAll("[data-number]").forEach(button => {
    button.addEventListener("click", () => {
        addNumber(button.dataset.number);
    });
});

// Operator buttons
document.querySelectorAll("[data-operator]").forEach(button => {
    button.addEventListener("click", () => {
        chooseOperator(button.dataset.operator);
    });
});

// Action buttons
document.querySelectorAll("[data-action]").forEach(button => {
    button.addEventListener("click", () => {
        const action = button.dataset.action;

        if (action === "clear") clearAll();
        if (action === "delete") deleteNumber();
        if (action === "equals") calculate();
        if (action === "percent") percentage();
        if (action === "sign") changeSign();
    });
});

// Keyboard support
document.addEventListener("keydown", event => {
    const key = event.key;

    if (/^[0-9.]$/.test(key)) {
        addNumber(key);
    } else if (key === "+") {
        chooseOperator("+");
    } else if (key === "-") {
        chooseOperator("−");
    } else if (key === "*") {
        chooseOperator("×");
    } else if (key === "/") {
        event.preventDefault();
        chooseOperator("÷");
    } else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
    } else if (key === "Backspace") {
        deleteNumber();
    } else if (key === "Escape") {
        clearAll();
    } else if (key === "%") {
        percentage();
    }
});

// Initial setup
renderHistory();
updateDisplay();
