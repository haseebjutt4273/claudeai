// DOM Elements
const tabButtons = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');
const singlePrompt = document.getElementById('single-prompt');
const singleModel = document.getElementById('single-model');
const generateSingleBtn = document.getElementById('generate-single-btn');
const bulkPrompts = document.getElementById('bulk-prompts');
const bulkModel = document.getElementById('bulk-model');
const generateBulkBtn = document.getElementById('generate-bulk-btn');
const promptCount = document.getElementById('prompt-count');
const progressSection = document.getElementById('progress-section');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const resultsContainer = document.getElementById('results-container');
const clearResultsBtn = document.getElementById('clear-results-btn');

// State
let isGenerating = false;

// Tab Switching
tabButtons.forEach(button => {
    button.addEventListener('click', () => {
        const targetTab = button.dataset.tab;

        // Update active states
        tabButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');

        tabContents.forEach(content => {
            content.classList.remove('active');
            if (content.id === `${targetTab}-tab`) {
                content.classList.add('active');
            }
        });
    });
});

// Update prompt count
bulkPrompts.addEventListener('input', () => {
    const prompts = getPromptsFromTextarea();
    promptCount.textContent = prompts.length;
});

// Get prompts from textarea
function getPromptsFromTextarea() {
    const text = bulkPrompts.value.trim();
    if (!text) return [];
    return text.split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0);
}

// Show progress
function showProgress(current, total) {
    progressSection.style.display = 'block';
    const percentage = (current / total) * 100;
    progressFill.style.width = `${percentage}%`;
    progressText.textContent = `Processing ${current} of ${total}...`;
}

// Hide progress
function hideProgress() {
    progressSection.style.display = 'none';
    progressFill.style.width = '0%';
}

// Clear results
function clearResults() {
    resultsContainer.innerHTML = '<div class="empty-state"><p>No results yet. Generate some content to see them here!</p></div>';
    clearResultsBtn.style.display = 'none';
}

// Add result card
function addResultCard(result, index = null) {
    // Remove empty state if present
    const emptyState = resultsContainer.querySelector('.empty-state');
    if (emptyState) {
        emptyState.remove();
    }

    clearResultsBtn.style.display = 'block';

    const card = document.createElement('div');
    card.className = 'result-card';

    const displayIndex = index !== null ? index + 1 : '';
    const statusClass = result.success ? 'success' : 'error';
    const statusText = result.success ? 'Success' : 'Error';

    card.innerHTML = `
        <div class="result-header">
            ${displayIndex ? `<span class="result-index">#${displayIndex}</span>` : ''}
            <span class="result-status ${statusClass}">${statusText}</span>
        </div>
        <div class="result-prompt">
            <div class="result-prompt-label">Prompt:</div>
            <div class="result-prompt-text">${escapeHtml(result.prompt)}</div>
        </div>
        ${result.success ? `
            <div class="result-content">
                <div class="result-content-label">Generated Content:</div>
                <div class="result-content-text">${escapeHtml(result.response)}</div>
            </div>
        ` : `
            <div class="result-error">
                <strong>Error:</strong> ${escapeHtml(result.error)}
            </div>
        `}
        ${result.timestamp ? `
            <div class="result-timestamp">
                Generated at: ${new Date(result.timestamp).toLocaleString()}
            </div>
        ` : ''}
    `;

    resultsContainer.insertBefore(card, resultsContainer.firstChild);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Generate single image
async function generateSingle() {
    const prompt = singlePrompt.value.trim();

    if (!prompt) {
        alert('Please enter a prompt');
        return;
    }

    if (isGenerating) return;

    isGenerating = true;
    generateSingleBtn.disabled = true;
    generateSingleBtn.textContent = 'Generating...';

    showProgress(0, 1);

    try {
        const response = await fetch('/api/generate-image', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                prompt,
                model: singleModel.value
            })
        });

        const data = await response.json();

        if (data.success) {
            addResultCard(data);
            singlePrompt.value = '';
        } else {
            addResultCard({
                prompt,
                success: false,
                error: data.error || 'Unknown error occurred'
            });
        }

        showProgress(1, 1);
        setTimeout(hideProgress, 1000);

    } catch (error) {
        console.error('Error:', error);
        addResultCard({
            prompt,
            success: false,
            error: error.message || 'Failed to connect to server'
        });
        hideProgress();
    } finally {
        isGenerating = false;
        generateSingleBtn.disabled = false;
        generateSingleBtn.textContent = 'Generate';
    }
}

// Generate bulk images
async function generateBulk() {
    const prompts = getPromptsFromTextarea();

    if (prompts.length === 0) {
        alert('Please enter at least one prompt');
        return;
    }

    if (isGenerating) return;

    if (!confirm(`Generate content for ${prompts.length} prompts? This may take a while.`)) {
        return;
    }

    isGenerating = true;
    generateBulkBtn.disabled = true;
    generateBulkBtn.textContent = 'Generating...';

    showProgress(0, prompts.length);

    try {
        const response = await fetch('/api/generate-bulk', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                prompts,
                model: bulkModel.value
            })
        });

        const data = await response.json();

        if (data.success && data.results) {
            // Add results in reverse order so newest appears first
            for (let i = data.results.length - 1; i >= 0; i--) {
                addResultCard(data.results[i], data.results[i].index);
            }

            bulkPrompts.value = '';
            promptCount.textContent = '0';

            const successCount = data.results.filter(r => r.success).length;
            const failCount = data.results.length - successCount;

            alert(`Bulk generation complete!\nSuccessful: ${successCount}\nFailed: ${failCount}`);
        } else {
            alert('Bulk generation failed: ' + (data.error || 'Unknown error'));
        }

        hideProgress();

    } catch (error) {
        console.error('Error:', error);
        alert('Failed to connect to server: ' + error.message);
        hideProgress();
    } finally {
        isGenerating = false;
        generateBulkBtn.disabled = false;
        generateBulkBtn.textContent = 'Generate All';
    }
}

// Event Listeners
generateSingleBtn.addEventListener('click', generateSingle);
generateBulkBtn.addEventListener('click', generateBulk);
clearResultsBtn.addEventListener('click', clearResults);

// Allow Enter key in single prompt (with Shift for new line)
singlePrompt.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        generateSingle();
    }
});

// Check server health on load
async function checkServerHealth() {
    try {
        const response = await fetch('/api/health');
        const data = await response.json();
        console.log('Server status:', data);
    } catch (error) {
        console.error('Server health check failed:', error);
    }
}

checkServerHealth();
