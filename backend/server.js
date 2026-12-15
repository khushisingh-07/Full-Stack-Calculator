const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

app.use(express.static(__dirname + '/..'));

// POST endpoint for calculation
app.post('/api/calculate', (req, res) => {
    const { num1, num2, operator } = req.body;

    // Validate inputs
    if (typeof num1 !== 'number' || typeof num2 !== 'number' || isNaN(num1) || isNaN(num2)) {
        return res.status(400).json({ error: 'Invalid numbers provided' });
    }

    let result;

    switch (operator) {
        case '+':
            result = num1 + num2;
            break;
        case '-':
            result = num1 - num2;
            break;
        case '*':
            result = num1 * num2;
            break;
        case '/':
            if (num2 === 0) {
                return res.status(400).json({ error: 'Cannot divide by zero' });
            }
            result = num1 / num2;
            break;
        default:
            return res.status(400).json({ error: 'Invalid operator' });
    }

    // Round to avoid floating point precision issues (e.g., 0.1 + 0.2)
    result = Math.round(result * 100000000) / 100000000;

    res.json({ result });
});

app.listen(PORT, () => {
    console.log(`Calculator backend running at http://localhost:${PORT}`);
});