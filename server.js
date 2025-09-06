const express = require('express');
const math = require('mathjs'); // For numerical calculations
const app = express();
const port = 3000;

// Middleware to parse JSON requests
app.use(express.json());

// POST endpoint for blankety
app.post('/blankety', (req, res) => {
    const { series } = req.body;
    const imputedSeries = series.map(imputeSeries);
    res.json({ answer: imputedSeries });
});

// Function to impute missing values in each series
function imputeSeries(series) {
    const result = [...series]; // Copy the original series
    const notNullIndices = result.map((value, index) => (value !== null ? index : null)).filter(index => index !== null);
    const notNullValues = result.filter(value => value !== null);

    // Use linear interpolation for missing values
    for (let i = 0; i < result.length; i++) {
        if (result[i] === null) {
            // Find indices of the nearest non-null values
            const leftIndex = notNullIndices.reduce((prev, curr) => (curr < i ? curr : prev), -1);
            const rightIndex = notNullIndices.reduce((prev, curr) => (curr > i ? curr : prev), Infinity);

            const leftValue = (leftIndex !== -1) ? result[leftIndex] : null;
            const rightValue = (rightIndex !== Infinity) ? result[rightIndex] : null;

            // Interpolate linearly between the two nearest non-null values
            if (leftValue !== null && rightValue !== null) {
                const slope = (rightValue - leftValue) / (rightIndex - leftIndex);
                result[i] = leftValue + slope * (i - leftIndex);
            } else if (leftValue !== null) {
                result[i] = leftValue; // Use left value if no right value
            } else if (rightValue !== null) {
                result[i] = rightValue; // Use right value if no left value
            }
        }
    }

    return result;
}

app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});

