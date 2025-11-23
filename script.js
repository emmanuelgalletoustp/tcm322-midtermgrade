// Grade conversion table (VLOOKUP equivalent)
// Format: [minGradePoint, letterGrade]
const GRADE_TABLE = [
    [4.5, 'A+'],
    [4.0, 'A'],
    [3.5, 'B+'],
    [3.0, 'B'],
    [2.5, 'C+'],
    [2.0, 'C'],
    [1.5, 'D+'],
    [1.0, 'D'],
    [0.0, 'F']
];

// Maximum values
const MAX_VALUES = {
    assignments: 15,
    attendance: 5,
    quiz1: 25,
    quiz2: 15,
    midterm: 100,
    pit1: 50,
    pit2: 50
};

// Get all input elements
const inputs = {
    assignments: document.getElementById('assignments'),
    attendance: document.getElementById('attendance'),
    quiz1: document.getElementById('quiz1'),
    quiz2: document.getElementById('quiz2'),
    midterm: document.getElementById('midterm'),
    pit1: document.getElementById('pit1'),
    pit2: document.getElementById('pit2')
};

// Get all result display elements
const displays = {
    srcTotal: document.getElementById('src-total'),
    cpaPercent: document.getElementById('cpa-percent'),
    srqTotal: document.getElementById('srq-total'),
    qaPercent: document.getElementById('qa-percent'),
    mPercent: document.getElementById('m-percent'),
    pitTotal: document.getElementById('pit-total'),
    pitPercent: document.getElementById('pit-percent'),
    weightedAvg: document.getElementById('weighted-avg'),
    lecGradePoint: document.getElementById('lec-grade-point'),
    finalGrade: document.getElementById('final-grade'),
    midtermGradeDisplay: document.getElementById('midterm-grade-display')
};

// Get the midterm grade cell element for color coding
const midtermGradeCell = document.querySelector('.midterm-grade-highlight');

// Get the grading note element
const gradingNote = document.getElementById('grading-note');

// Validate input against maximum
function validateInput(inputName, value) {
    const maxValue = MAX_VALUES[inputName];
    const inputElement = inputs[inputName];
    
    if (value > maxValue) {
        inputElement.classList.add('error');
        inputElement.value = maxValue;
        return maxValue;
    } else if (value < 0) {
        inputElement.classList.add('error');
        inputElement.value = 0;
        return 0;
    } else {
        inputElement.classList.remove('error');
        return value;
    }
}

// Calculate Class Standing (I)
// H = F + G (Assignments + Attendance), max = 20
// I = H / 20 * 100%
function calculateClassStanding() {
    const assignments = parseFloat(inputs.assignments.value) || 0;
    const attendance = parseFloat(inputs.attendance.value) || 0;
    
    const validatedAssignments = validateInput('assignments', assignments);
    const validatedAttendance = validateInput('attendance', attendance);
    
    const h = validatedAssignments + validatedAttendance; // Total score (SRC)
    const i = (h / 20) * 100; // CPA percentage
    
    displays.srcTotal.textContent = h.toFixed(2);
    displays.cpaPercent.textContent = i.toFixed(2) + '%';
    
    return i / 100; // Return as decimal (0-1)
}

// Calculate Quiz/Prelim (N)
// L = J + K (Quiz1 + Quiz2), max = 40
// N = L / 40 * 100%
function calculateQuizPrelim() {
    const quiz1 = parseFloat(inputs.quiz1.value) || 0;
    const quiz2 = parseFloat(inputs.quiz2.value) || 0;
    
    const validatedQuiz1 = validateInput('quiz1', quiz1);
    const validatedQuiz2 = validateInput('quiz2', quiz2);
    
    const l = validatedQuiz1 + validatedQuiz2; // Total score (SRQ)
    const n = (l / 40) * 100; // QA percentage
    
    displays.srqTotal.textContent = l.toFixed(2);
    displays.qaPercent.textContent = n.toFixed(2) + '%';
    
    return n / 100; // Return as decimal (0-1)
}

// Calculate Midterm Exam (P)
// O = Midterm Exam, max = 100
// P = O / 100 * 100%
function calculateMidtermExam() {
    const midterm = parseFloat(inputs.midterm.value) || 0;
    
    const validatedMidterm = validateInput('midterm', midterm);
    
    const p = (validatedMidterm / 100) * 100; // M percentage
    
    displays.mPercent.textContent = p.toFixed(2) + '%';
    
    return p / 100; // Return as decimal (0-1)
}

// Calculate PIT (T)
// S = Q + R (PIT1 + PIT2), max = 100
// T = S / 100 * 100%
function calculatePIT() {
    const pit1 = parseFloat(inputs.pit1.value) || 0;
    const pit2 = parseFloat(inputs.pit2.value) || 0;
    
    const validatedPIT1 = validateInput('pit1', pit1);
    const validatedPIT2 = validateInput('pit2', pit2);
    
    const s = validatedPIT1 + validatedPIT2; // Total score (PIT)
    const t = (s / 100) * 100; // PIT percentage
    
    displays.pitTotal.textContent = s.toFixed(2);
    displays.pitPercent.textContent = t.toFixed(2) + '%';
    
    return t / 100; // Return as decimal (0-1)
}

// Calculate Weighted Average (U)
// U = I*0.1 + N*0.4 + P*0.3 + T*0.2
function calculateWeightedAverage(i, n, p, t) {
    const u = (i * 0.1) + (n * 0.4) + (p * 0.3) + (t * 0.2);
    return u;
}

// Calculate Grade Point (V)
// V = IF(U >= 0.7, 23/3 - (20/3)*(U/1.0), 5 - (20/7)*(U/1.0))
function calculateGradePoint(u) {
    let v;
    if (u >= 0.7) {
        v = (23/3) - ((20/3) * (u / 1.0));
    } else {
        v = 5 - ((20/7) * (u / 1.0));
    }
    return v;
}

// Round to nearest 0.25 increment (for Midterm Grade display)
// Grades are: 1.00, 1.25, 1.50, 1.75, 2.00, 2.25, 2.50, 2.75, 3.00, 3.25, 3.50, 3.75, 4.00, 5.00
function roundToNearestQuarter(grade) {
    // Round to nearest 0.25
    const rounded = Math.round(grade * 4) / 4;
    
    // Clamp to valid grade range (1.0 to 5.0)
    if (rounded < 1.0) return 1.0;
    if (rounded > 5.0) return 5.0;
    
    // Special case: if between 3.0 and 3.25, round to 3.0 (passing)
    if (rounded > 3.0 && rounded < 3.25) return 3.0;
    
    return rounded;
}

// VLOOKUP equivalent for letter grade
// Finds the letter grade based on grade point
function lookupLetterGrade(gradePoint) {
    // Sort table by grade point descending for lookup
    for (let i = 0; i < GRADE_TABLE.length; i++) {
        if (gradePoint >= GRADE_TABLE[i][0]) {
            return GRADE_TABLE[i][1];
        }
    }
    return 'F'; // Default to F if below all thresholds
}

// Check if all input fields have been filled
function areAllFieldsFilled() {
    return Object.values(inputs).every(input => {
        const value = input.value.trim();
        return value !== '' && !isNaN(parseFloat(value));
    });
}

// Main calculation function
function calculateGrade() {
    // Calculate each component
    const i = calculateClassStanding(); // Class Standing (decimal)
    const n = calculateQuizPrelim(); // Quiz/Prelim (decimal)
    const p = calculateMidtermExam(); // Midterm Exam (decimal)
    const t = calculatePIT(); // PIT (decimal)
    
    // Calculate weighted average
    const u = calculateWeightedAverage(i, n, p, t);
    displays.weightedAvg.textContent = (u * 100).toFixed(2) + '%';
    
    // Calculate grade point
    const v = calculateGradePoint(u);
    displays.lecGradePoint.textContent = v.toFixed(3);
    displays.finalGrade.textContent = v.toFixed(2);
    
    // Round to nearest 0.25 increment for Midterm Grade display
    const roundedGrade = roundToNearestQuarter(v);
    displays.midtermGradeDisplay.textContent = roundedGrade.toFixed(2);
    
    // Color code the midterm grade based on rounded value
    // Green: 1.0 to 3.0 (inclusive)
    // Red: 3.25 to 5.0 (inclusive)
    if (midtermGradeCell) {
        midtermGradeCell.classList.remove('grade-green', 'grade-red');
        if (roundedGrade >= 1.0 && roundedGrade <= 3.0) {
            midtermGradeCell.classList.add('grade-green');
        } else if (roundedGrade >= 3.25 && roundedGrade <= 5.0) {
            midtermGradeCell.classList.add('grade-red');
        }
    }
    
    // Highlight the corresponding grade item in the grading scale reference
    const gradeItems = document.querySelectorAll('.grade-item');
    gradeItems.forEach(item => {
        item.classList.remove('active');
        const itemGrade = parseFloat(item.getAttribute('data-grade'));
        if (itemGrade === roundedGrade) {
            item.classList.add('active');
        }
    });
    
    // Grading note is always visible for reference
}

// Get the compute button, reset button, and results section
const computeButton = document.getElementById('compute-button');
const resetButton = document.getElementById('reset-button');
const resultsSection = document.getElementById('results-section');

// Function to reset results
function resetResults() {
    // Hide results section
    if (resultsSection) {
        resultsSection.style.display = 'none';
    }
    // Hide reset button
    if (resetButton) {
        resetButton.style.display = 'none';
    }
    // Reset display values
    displays.weightedAvg.textContent = '-';
    displays.lecGradePoint.textContent = '-';
    displays.finalGrade.textContent = '-';
    displays.midtermGradeDisplay.textContent = '-';
    // Remove color coding
    if (midtermGradeCell) {
        midtermGradeCell.classList.remove('grade-green', 'grade-red');
    }
    // Remove active highlight from grading scale
    const gradeItems = document.querySelectorAll('.grade-item');
    gradeItems.forEach(item => {
        item.classList.remove('active');
    });
}

// Add event listeners to all inputs for validation only (no calculation)
Object.values(inputs).forEach(input => {
    input.addEventListener('blur', function() {
        const value = parseFloat(this.value) || 0;
        const inputName = this.id;
        validateInput(inputName, value);
    });
});

// Add click event listener to compute button
if (computeButton) {
    computeButton.addEventListener('click', function() {
        // Show results section
        if (resultsSection) {
            resultsSection.style.display = 'block';
        }
        // Show reset button
        if (resetButton) {
            resetButton.style.display = 'inline-block';
        }
        // Calculate and display grades
        calculateGrade();
    });
}

// Add click event listener to reset button
if (resetButton) {
    resetButton.addEventListener('click', function() {
        resetResults();
    });
}

