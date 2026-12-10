import requestHandler from './modules/requestHandler.js';

const status = document.getElementById('resultsStatus');
const resultsList = document.getElementById('resultsList');
const username = sessionStorage.getItem('username');

const renderResult = (result, currentAttemptId) => {
    const isCurrent = String(result.attempt_id) === currentAttemptId;
    const card = document.createElement('article');
    card.className = `card result-card shadow-sm${isCurrent ? ' is-current' : ''}`;

    const body = document.createElement('div');
    body.className = 'card-body d-flex justify-content-between align-items-center gap-3';

    const details = document.createElement('div');
    const heading = document.createElement('h2');
    heading.className = 'h5 mb-1';
    heading.textContent = `${result.score} / ${result.total}`;

    const date = document.createElement('p');
    date.className = 'mb-0 text-body-secondary';
    const submittedAt = new Date(String(result.submitted_at).replace(' ', 'T'));
    date.textContent = Number.isNaN(submittedAt.getTime())
        ? result.submitted_at
        : submittedAt.toLocaleString();
    details.append(heading, date);
    body.append(details);

    if (isCurrent) {
        const badge = document.createElement('span');
        badge.className = 'badge text-bg-success';
        badge.textContent = 'Just completed';
        body.append(badge);
    }

    card.append(body);
    return card;
};

const showError = (message) => {
    status.textContent = message;
    status.classList.add('text-danger');
};

if (!username) {
    showError('Your quiz session was not found. Start a quiz to save and view results.');
} else {
    try {
        const { results } = await requestHandler.getResults(username);

        if (!results.length) {
            status.textContent = 'No quiz results have been saved yet.';
        } else {
            status.textContent = `${results.length} saved ${results.length === 1 ? 'result' : 'results'}`;
            const currentAttemptId = new URLSearchParams(window.location.search).get('attempt');
            results.forEach(result => {
                resultsList.append(renderResult(result, currentAttemptId));
            });
        }
    } catch (error) {
        showError(`Unable to load your results: ${error.message}`);
    }
}
