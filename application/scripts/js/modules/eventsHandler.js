'use strict';
import storageHandler from "./storageHandler.js";
import requestHandler from "./requestHandler.js";
import renderQuiz from "./renderQuiz.js";
import showResult from "./scoreModal.js";

const startQuiz = async () => {
    try {
        const questionsData = await requestHandler.getQuestionCards();
        const getResponses = renderQuiz(questionsData);

        document.getElementById('quizForm').addEventListener("submit", async (e) => {
            e.preventDefault();
            const submitButton = e.target.querySelector('button[type="submit"]');
            const responses = getResponses();

            if (responses.length !== questionsData.length) {
                alert('Please answer every question before finishing the quiz.');
                return;
            }

            submitButton.disabled = true;
            try {
                const result = await requestHandler.sendAnswers({
                    username: storageHandler.getUsername(),
                    responses
                });
                showResult({
                    score: result.score,
                    total: result.total,
                    attemptId: result.attempt_id
                });
            } catch (error) {
                alert(`Unable to save your result: ${error.message}`);
                submitButton.disabled = false;
            }
        });
    } catch (error) {
        alert(`Error loading questions: ${error.message}`);
    }
};
const init = ({ loginModal }) => {
    const showLoginOrStart = () => {
        if (storageHandler.getUsername()) {
            startQuiz();
        } else {
            loginModal.show();
        }
    };

    if (document.readyState === 'loading') {
        window.addEventListener('DOMContentLoaded', showLoginOrStart, { once: true });
    } else {
        showLoginOrStart();
    }

    document.getElementById('loginForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const username = e.target.elements.usernameInput.value.trim();
        if (username) {
            storageHandler.setUsername(username);
            loginModal.hide();
            startQuiz();
        } else {
            alert("Please enter valid username");
        }

    });

    document.querySelector('[data-guest-mode-btn]').addEventListener('click', () => {
        storageHandler.setGuest();
        loginModal.hide();
        startQuiz();
    });
}

export default init;