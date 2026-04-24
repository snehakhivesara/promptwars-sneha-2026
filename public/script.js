document.addEventListener('DOMContentLoaded', () => {
    const codeInput = document.getElementById('code-input');
    const reviewBtn = document.getElementById('review-btn');
    const errorMessage = document.getElementById('error-message');
    const resultsPanel = document.getElementById('results-panel');
    const loadingState = document.getElementById('loading-state');
    const feedbackContent = document.getElementById('feedback-content');
    
    const scoreBadge = document.getElementById('score-badge');
    const scoreValue = document.getElementById('score-value');
    const issuesList = document.getElementById('issues-list');
    const suggestionsList = document.getElementById('suggestions-list');
    const practicesList = document.getElementById('practices-list');
    const improvedCodeBlock = document.getElementById('improved-code-block');
    const copyBtn = document.getElementById('copy-btn');
    const languageSelect = document.getElementById('language-select');

    reviewBtn.addEventListener('click', () => {
        const code = codeInput.value.trim();
        const lang = languageSelect.value;
        
        if (!code) {
            errorMessage.classList.remove('hidden');
            codeInput.classList.add('error');
            setTimeout(() => {
                errorMessage.classList.add('hidden');
            }, 3000);
            return;
        }

        // Start review process
        startReview();

        // Simulate API call and AI processing
        setTimeout(() => {
            const reviewResults = generateMockReview(code, lang);
            displayResults(reviewResults);
        }, 2000);
    });

    copyBtn.addEventListener('click', () => {
        const text = improvedCodeBlock.textContent;
        navigator.clipboard.writeText(text).then(() => {
            const icon = copyBtn.querySelector('i');
            icon.className = 'fa-solid fa-check';
            copyBtn.style.color = 'var(--success-color)';
            
            setTimeout(() => {
                icon.className = 'fa-regular fa-copy';
                copyBtn.style.color = '';
            }, 2000);
        });
    });

    function startReview() {
        reviewBtn.disabled = true;
        reviewBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i><span>Analyzing...</span>';
        
        resultsPanel.classList.remove('hidden');
        resultsPanel.classList.add('fade-in');
        
        loadingState.classList.remove('hidden');
        feedbackContent.classList.add('hidden');
        
        // Scroll to results on mobile
        if (window.innerWidth < 900) {
            resultsPanel.scrollIntoView({ behavior: 'smooth' });
        }
    }

    function displayResults(results) {
        reviewBtn.disabled = false;
        reviewBtn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i><span>Review Code</span>';
        
        loadingState.classList.add('hidden');
        feedbackContent.classList.remove('hidden');

        // Set Score
        scoreValue.textContent = results.score;
        scoreBadge.className = 'score-badge';
        if (results.score < 5) scoreBadge.classList.add('low');
        else if (results.score < 8) scoreBadge.classList.add('medium');

        // Populate Lists
        populateList(issuesList, results.issues);
        populateList(suggestionsList, results.suggestions);
        populateList(practicesList, results.bestPractices);

        // Set Improved Code
        improvedCodeBlock.textContent = results.improvedCode;
    }

    function populateList(element, items) {
        element.innerHTML = '';
        if (items.length === 0) {
            element.innerHTML = '<li>No items to report.</li>';
            return;
        }
        items.forEach(item => {
            const li = document.createElement('li');
            li.textContent = item;
            element.appendChild(li);
        });
    }

    function generateMockReview(code, lang) {
        // Basic heuristic analysis for mock results
        let score = 9;
        let issues = [];
        let suggestions = [];
        let bestPractices = [];
        let improvedCode = code;

        const lowerCode = code.toLowerCase();

        // 1. Check for var
        if (lang === 'javascript' && /\bvar\b/.test(lowerCode)) {
            score -= 2;
            issues.push("Using 'var' can lead to scope-related bugs.");
            suggestions.push("Replace 'var' with 'let' or 'const' for block-level scoping.");
            improvedCode = improvedCode.replace(/\bvar\b/g, 'let');
        }

        // 2. Check for console.log
        if (/\bconsole\.log\b/.test(lowerCode)) {
            score -= 1;
            issues.push("Found leftover console.log statements.");
            suggestions.push("Remove console.log before deploying to production.");
            improvedCode = improvedCode.replace(/^.*console\.log.*$\n?/gm, '');
        }

        // 3. Check for lack of comments
        if (!code.includes('//') && !code.includes('/*') && !code.includes('#')) {
            score -= 1;
            suggestions.push("Add comments to explain complex logic.");
            bestPractices.push("Document your code to make it maintainable for others.");
            improvedCode = `// TODO: Add descriptive comments here\n${improvedCode}`;
        }

        // 4. Missing strict equality in JS
        if (lang === 'javascript' && (code.includes('==') && !code.includes('==='))) {
            score -= 1;
            issues.push("Using loose equality '==' can cause type coercion issues.");
            suggestions.push("Use strict equality '===' instead.");
            improvedCode = improvedCode.replace(/([^=])==([^=])/g, '$1===$2');
        }
        
        // 5. Python specific checks
        if (lang === 'python') {
            if (code.includes('except:')) {
                score -= 2;
                issues.push("Bare 'except:' clause catches all exceptions including SystemExit.");
                suggestions.push("Specify the exact exception type you want to catch (e.g., except ValueError:).");
            }
        }

        // Java specific checks
        if (lang === 'java') {
            if (/\bSystem\.out\.print(ln)?\b/.test(code)) {
                score -= 1;
                issues.push("Found leftover System.out.println statements.");
                suggestions.push("Consider using a proper logging framework (like SLF4J or Log4j) for production code.");
            }
        }

        // C++ specific checks
        if (lang === 'cpp') {
            if (/\busing\s+namespace\s+std\s*;/.test(code)) {
                score -= 1;
                issues.push("'using namespace std;' is generally considered bad practice, especially in global scope or header files.");
                suggestions.push("Prefer using the 'std::' prefix (e.g., 'std::cout') or specifically import what you need (e.g., 'using std::cout;').");
            }
        }

        // 6. CSS specific checks
        if (lang === 'css') {
            // Check for missing closing braces in CSS
            const openBraces = (code.match(/\{/g) || []).length;
            const closeBraces = (code.match(/\}/g) || []).length;
            if (openBraces !== closeBraces) {
                score -= 3;
                issues.push(`Mismatched braces detected: ${openBraces} opening vs ${closeBraces} closing braces.`);
                suggestions.push("Ensure all CSS rules have a properly matched closing '}'.");
                // Attempt a basic fix by appending missing braces at the end
                if (openBraces > closeBraces) {
                    improvedCode += '\n' + '}'.repeat(openBraces - closeBraces);
                }
            }

            // Check for invalid hex colors
            const hexMatches = code.match(/#[0-9a-zA-Z]+/g);
            if (hexMatches) {
                let hasInvalidHex = false;
                hexMatches.forEach(match => {
                    // Valid hex is # + 3, 4, 6, or 8 hex digits
                    if (!/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(match)) {
                        hasInvalidHex = true;
                        improvedCode = improvedCode.replace(match, '#000000 /* FIXED INVALID HEX */');
                    }
                });
                
                if (hasInvalidHex) {
                    score -= 2;
                    issues.push("Invalid hex color code detected.");
                    suggestions.push("Ensure hex colors only use valid characters (0-9, a-f) and correct lengths (3, 4, 6, or 8).");
                }
            }
        }

        // 7. HTML specific checks
        if (lang === 'html') {
            // Check for images without alt attributes
            if (/<img[^>]+>/i.test(code) && !/<img[^>]+alt=["'][^"']*["'][^>]*>/i.test(code)) {
                score -= 2;
                issues.push("Found <img> tag missing an 'alt' attribute.");
                suggestions.push("Always include descriptive 'alt' attributes on images for accessibility.");
                improvedCode = improvedCode.replace(/<img([^>]*)>/gi, function(match, p1) {
                    if (!p1.toLowerCase().includes('alt=')) {
                        return `<img${p1} alt="Description of image">`;
                    }
                    return match;
                });
            }

            // Check for inline styles
            if (/style=["'][^"']*["']/i.test(code)) {
                score -= 1;
                suggestions.push("Avoid using inline styles. Use external CSS classes instead.");
                bestPractices.push("Keep styling separate from HTML structure for better maintainability.");
            }
        }

        // Fallbacks if perfectly clean
        if (issues.length === 0) {
            issues.push("No major issues found. Code looks clean!");
        }
        if (bestPractices.length === 0) {
            bestPractices.push("Keep functions small and focused on a single task.");
            bestPractices.push("Use meaningful variable and function names.");
        }

        // Ensure score bounds
        score = Math.max(1, Math.min(score, 10));

        return {
            score,
            issues,
            suggestions,
            bestPractices,
            improvedCode
        };
    }
});
