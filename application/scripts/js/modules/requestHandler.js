const requestHandler = {
    async _fetchJson(url, options) {
        const response = await fetch(url, options);
        const data = await response.json();

        if (!response.ok || data.status === 'error') {
            throw new Error(data.message || 'The request could not be completed.');
        }

        return data;
    },

    async _fetchGetQuestions() {
        return this._fetchJson('scripts/php/get_questions.php');
    },

    async _fetchGetAnswers() {
        return this._fetchJson('scripts/php/get_answers.php');
    },

    async _fetchPostQuestions(data) {
        return this._fetchJson('scripts/php/post_user_response.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
    },

    async _fetchGetResults(username) {
        return this._fetchJson('scripts/php/get_results.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username })
        });
    },

    async getQuestionCards() {
        const questions = await this._fetchGetQuestions();
        const answers = await this._fetchGetAnswers();

        if (!Array.isArray(questions) || !Array.isArray(answers)) {
            throw new Error('The quiz data could not be loaded.');
        }

        return questions.map(q => ({
            ...q,
            options: answers.find(a => Number(a.question_id) === Number(q.question_id))
        }));
    },

    async sendAnswers(data) {
        return this._fetchPostQuestions(data);
    },

    async getResults(username) {
        return this._fetchGetResults(username);
    }
};

export default requestHandler;