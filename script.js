let currentOperand = '0';
let previousOperand = '';
let operator = null;
let shouldResetScreen = false;

const currentDisplay = document.getElementById('current-operand');
const previousDisplay = document.getElementById('previous-operand');

function updateDisplay() {
    currentDisplay.innerText = currentOperand;
    previousDisplay.innerText = operator ? `${previousOperand} ${operator}` : '';
}

function appendNumber(number) {
    if (currentOperand === 'Error' || shouldResetScreen) {
        currentOperand = '';
        shouldResetScreen = false;
    }
    if (number === '.' && currentOperand.includes('.')) return;
    if (currentOperand === '0' && number !== '.') {
        currentOperand = number;
    } else {
        currentOperand += number;
    }
    updateDisplay();
}

function chooseOperator(selectedOperator) {
    if (currentOperand === 'Error') return;
    if (operator !== null && !shouldResetScreen) {
        calculate();
    }
    previousOperand = currentOperand;
    operator = selectedOperator;
    shouldResetScreen = true;
    updateDisplay();
}

function clearDisplay() {
    currentOperand = '0';
    previousOperand = '';
    operator = null;
    updateDisplay();
}

function deleteNumber() {
    if (currentOperand === 'Error' || shouldResetScreen) {
        clearDisplay();
        return;
    }
    currentOperand = currentOperand.toString().slice(0, -1);
    if (currentOperand === '' || currentOperand === '-') {
        currentOperand = '0';
    }
    updateDisplay();
}

// Send calculation request to Backend API
async function calculate() {
    if (operator === null || shouldResetScreen) return;

    const num1 = parseFloat(previousOperand);
    const num2 = parseFloat(currentOperand);

    try {
        const response = await fetch('/api/calculate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ num1, num2, operator })
        });

        const data = await response.json();

        if (!response.ok) {
            currentOperand = 'Error';
            previousDisplay.innerText = data.error || 'Server Error';
        } else {
            currentOperand = data.result.toString();
            previousDisplay.innerText = '';
        }
    } catch (error) {
        currentOperand = 'Error';
        previousDisplay.innerText = 'Backend offline';
    }

    operator = null;
    shouldResetScreen = true;
    currentDisplay.innerText = currentOperand;
}

// Keyboard Support
document.addEventListener('keydown', (e) => {
    if ((e.key >= '0' && e.key <= '9') || e.key === '.') appendNumber(e.key);
    if (['+', '-', '*', '/'].includes(e.key)) chooseOperator(e.key);
    if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        calculate();
    }
    if (e.key === 'Backspace') deleteNumber();
    if (e.key === 'Escape') clearDisplay();
});