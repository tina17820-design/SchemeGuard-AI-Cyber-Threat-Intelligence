document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('scheme-search');
    const resultsDropdown = document.getElementById('autocomplete-results');
    let debounceTimer;

    // Debounce function to limit API calls
    const debounce = (func, delay) => {
        return (...args) => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => func(...args), delay);
        };
    };

    const fetchSchemes = async (query) => {
        if (!query) {
            resultsDropdown.classList.add('hidden');
            resultsDropdown.innerHTML = '';
            return;
        }

        try {
            const response = await fetch(`/api/schemes?q=${encodeURIComponent(query)}`);
            const schemes = await response.json();

            if (schemes.length > 0) {
                renderDropdown(schemes);
            } else {
                renderNoResults();
            }
        } catch (error) {
            console.error('Error fetching schemes:', error);
        }
    };

    const renderDropdown = (schemes) => {
        resultsDropdown.innerHTML = '';
        schemes.forEach(scheme => {
            const li = document.createElement('li');
            li.innerHTML = `<span>🏛️</span> ${scheme} <span style="margin-left:auto;color:var(--accent-success);font-size:0.8rem;">Verified ✅</span>`;
            li.addEventListener('click', () => {
                searchInput.value = scheme;
                resultsDropdown.classList.add('hidden');
            });
            resultsDropdown.appendChild(li);
        });
        resultsDropdown.classList.remove('hidden');
    };

    const renderNoResults = () => {
        resultsDropdown.innerHTML = `<li style="color:var(--accent-danger)"><span>⚠️</span> No official scheme found matching your query. Please verify the source carefully.</li>`;
        resultsDropdown.classList.remove('hidden');
    };

    searchInput.addEventListener('input', debounce((e) => {
        fetchSchemes(e.target.value.trim());
    }, 300));

    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!searchInput.contains(e.target) && !resultsDropdown.contains(e.target)) {
            resultsDropdown.classList.add('hidden');
        }
    });
});
