import createModal from "./modalGenerator.js";

const showResult = ({ score, total, attemptId }) => {

    const resultModal = createModal({
        id: 'resultModal',
        title: 'Quiz Finished!',
        body: `
            <div class="text-center">
                <h2 class="mb-3">Your Score</h2>
                <div class="display-1 fw-bold text-primary mb-3">${score} / ${total}</div>
                <p class="lead">You answered ${Math.round((score / total) * 100)}% of questions correctly!</p>
            </div>
        `,
        footer: `
            <a href="./results.html?attempt=${encodeURIComponent(attemptId)}" class="btn btn-primary">View results</a>
            <a href="./index.html" class="btn btn-outline-secondary">Try again</a>
        `
    });

    resultModal.show();
}
export default showResult;