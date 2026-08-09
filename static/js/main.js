document.addEventListener('DOMContentLoaded', () => {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const analyzeBtn = document.getElementById('analyze-btn');
    const btnText = analyzeBtn.querySelector('.btn-text');
    const loader = analyzeBtn.querySelector('.loader');
    const resultsContainer = document.getElementById('results-container');
    const resultStatus = document.getElementById('result-status');
    const resultConfidence = document.getElementById('result-confidence');
    const resultMessage = document.getElementById('result-message');
    const resultCard = resultsContainer.querySelector('.result-card');
    const confidenceFill = document.getElementById('confidence-fill');

    let currentTab = 'job';

    // Tab Switching Logic
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            currentTab = btn.getAttribute('data-tab');
            document.getElementById(`${currentTab}-tab`).classList.add('active');
            
            // Hide previous results
            resultsContainer.classList.add('hidden');
        });
    });

    // Analyze Button Logic
    analyzeBtn.addEventListener('click', async () => {
        let content = '';
        if (currentTab === 'job') content = document.getElementById('job-input').value;
        if (currentTab === 'url') content = document.getElementById('url-input').value;
        if (currentTab === 'message') content = document.getElementById('message-input').value;

        if (!content.trim()) {
            alert('Please enter some content to analyze.');
            return;
        }

        // Loading State
        analyzeBtn.disabled = true;
        btnText.classList.add('hidden');
        loader.classList.remove('hidden');
        resultsContainer.classList.add('hidden');
        resultCard.className = 'result-card'; // reset classes
        confidenceFill.style.width = '0%';

        try {
            const response = await fetch('/api/check', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ content, type: currentTab })
            });

            const data = await response.json();

            if (response.ok) {
                // Populate Results
                resultStatus.textContent = data.prediction;
                resultConfidence.textContent = data.confidence.toFixed(1);
                resultMessage.textContent = data.message;
                
                // Styling based on prediction
                if (data.prediction === 'FAKE') {
                    resultCard.classList.add('status-fake');
                } else {
                    resultCard.classList.add('status-genuine');
                }

                resultsContainer.classList.remove('hidden');
                
                // Animate progress bar
                setTimeout(() => {
                    confidenceFill.style.width = `${data.confidence}%`;
                }, 100);

            } else {
                alert('Error: ' + (data.error || 'Failed to analyze content.'));
            }
        } catch (error) {
            console.error('API Error:', error);
            alert('A network error occurred while connecting to the server.');
        } finally {
            // Reset Button
            analyzeBtn.disabled = false;
            btnText.classList.remove('hidden');
            loader.classList.add('hidden');
        }
    });
});
