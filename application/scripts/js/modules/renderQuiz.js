import generateQuestions from "./questionCardService.js";

let currentPage = 1;
let limit = 1;
let savedAnswers = Object.create(null);
const renderQuiz = (questions) => {
    document.body.innerHTML = `
        <main class="quiz-shell">
        <h1 class="h3 mb-4">Simple Quiz</h1>
        <form id="quizForm">
            <div id="questionsContainer"></div>
            <div id="paginationContainer" class="mt-3 d-flex justify-content-around"></div>
            <button type="button" id="nextQuestionBtn" class="btn btn-outline-primary mt-4">Next question</button>
            <button type="submit" class="btn btn-success mt-4">Finish Quiz</button>
        </form>
        </main>
    `;

    const questionsContainer = document.getElementById('questionsContainer');
    const paginationContainer = document.getElementById('paginationContainer');
    const nextQuestionButton = document.getElementById('nextQuestionBtn');

    const renderPage = () => {
        const start = (currentPage - 1) * limit;
        const end = start + limit;

        const currentQuestions = questions.slice(start, end);

        questionsContainer.innerHTML = generateQuestions(currentQuestions);

        const totalPages = Math.ceil(questions.length / limit);
        nextQuestionButton.hidden = currentPage === totalPages;
        for (const name in savedAnswers) {
            const input = document.querySelector(`input[name = "${name}"][value="${savedAnswers[name]}"]`);
            if(input) input.checked = true;
        }
        renderPagination(totalPages);
    };
    const renderPagination = (totalPages) => {
        const pages = [];
        for (let page = 1; page <= totalPages; page++) {
            if (page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1) {
                pages.push(page);
            } else if (pages[pages.length - 1] !== '...') {
                pages.push('...');
            }
        }

        let html = `<a id="prev" class="pagination ${currentPage === 1 ? 'disabled' : ''}">&laquo;</a>`;

        html += pages.map(p => {
            if (p === '...') return `<span>...</span>`;
            return `<a class="pagination page-link ${p === currentPage ? 'active' : ''}" data-page="${p}">${p}</a>`;
        }).join('');

        html += `<a id="next" class="pagination ${currentPage === totalPages ? 'disabled' : ''}">&raquo;</a>`;

        paginationContainer.innerHTML = html;
    };

    paginationContainer.addEventListener('click', (e) => {
        const target = e.target;

        if (!(target instanceof Element) || target.classList.contains('disabled')) return;

        if (target.id === 'prev' && currentPage > 1) {
            currentPage--;
        } else if (target.id === 'next' && currentPage < Math.ceil(questions.length / limit)) {
            currentPage++;
        } else if (target.dataset.page) {
            currentPage = parseInt(target.dataset.page);
        }

        renderPage();
    });

    nextQuestionButton.addEventListener('click', () => {
        if (currentPage < Math.ceil(questions.length / limit)) {
            currentPage++;
            renderPage();
        }
    });

    questionsContainer.addEventListener('change', (e) => {
        const input = e.target;
        if (input instanceof HTMLInputElement && input.checked) {
            savedAnswers[input.name] = input.value;
        }
    });

    renderPage();

    return () => Object.entries(savedAnswers).map(([name, selected_option]) => ({
        question_id: name.replace('question_', ''),
        selected_option
    }));
};

export default renderQuiz;