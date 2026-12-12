const quiz = document.querySelector('#game-recommender');
const quizHeading = document.querySelector('#quiz-heading');
const quizButton = document.querySelector('#recommender-button');
const quizStatus = document.querySelector('#recommender-status');
const result = document.querySelector('#recommender-result');
const resultHeading = document.querySelector('#result-heading');
const retakeButton = document.querySelector('#retake-button');
const gameCards = document.querySelectorAll('game-card');

function showQuiz() {
    quiz.hidden = false;
    result.hidden = true;

    for (const card of gameCards) {
        card.style.display = '';
    }
}

function showResult(game) {
    quiz.hidden = true;
    result.hidden = false;

    for (const card of gameCards) {
        if (card.dataset.game === game) {
            card.style.display = '';
        } else {
            card.style.display = 'none';
        }
    }
}

function refreshView() {
    const params = new URLSearchParams(window.location.search);
    const game = params.get('game');

    let isValidGame = false;
    for (const card of gameCards) {
        if (card.dataset.game === game) {
            isValidGame = true;
        }
    }

    quizStatus.textContent = '';
    if (isValidGame) {
        showResult(game);
    } else {
        showQuiz();
    }
}

function pickWinner(answers) {
    const scores = { tak1: 0, tak2: 0, tak3: 0 };
    for (const answer of answers) {
        scores[answer] += 1;
    }

    let winner = 'tak1';
    if (scores.tak3 > scores[winner]) {
        winner = 'tak3';
    }
    if (scores.tak2 > scores[winner]) {
        winner = 'tak2';
    }
    return winner;
}

quiz.addEventListener('submit', async (event) => {
    event.preventDefault();
    quizButton.disabled = true;
    quizStatus.textContent = 'Finding your game...';

    try {
        const answers = [];
        for (const option of quiz.querySelectorAll('input:checked')) {
            answers.push(option.value);
        }

        const response = await fetch('https://api.oq-134b.site/validate-inputs', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ inputs: { answers: answers } }),
            signal: AbortSignal.timeout(8000)
        });
        if (!response.ok) {
            throw new Error(`HTTP status ${response.status}`);
        }

        const data = await response.json();
        if (!Array.isArray(data?.inputs?.answers)) {
            throw new Error('Expected a list of answers in the response.');
        }

        const url = new URL(window.location);
        url.searchParams.set('game', pickWinner(data.inputs.answers));
        history.pushState(null, '', url);

        refreshView();
        resultHeading.focus();
    } catch (error) {
        console.error('Could not get a recommendation.', error);
        quizStatus.textContent = `Could not get a recommendation. Please try again. (${error.message})`;
    }
    quizButton.disabled = false;
});

retakeButton.addEventListener('click', () => {
    const url = new URL(window.location);
    url.searchParams.delete('game');
    history.pushState(null, '', url);

    quiz.reset();
    refreshView();
    quizHeading.focus();
});

window.addEventListener('popstate', () => {
    refreshView();
});

refreshView();
