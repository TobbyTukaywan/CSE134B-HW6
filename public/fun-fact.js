class FunFact extends HTMLElement {
    connectedCallback() {
        const header = document.createElement('h2');
        header.textContent = 'Fun Fact:';

        const factText = document.createElement('p');
        factText.textContent = 'No fact loaded.';
        factText.id = 'fact-text'
        
        const factButton = document.createElement('button');
        factButton.textContent = 'Give me a fun fact';
        factButton.id = 'fact-button';

        const factStatus = document.createElement('p');
        factStatus.textContent = 'Awaiting fetch request...';
        factStatus.id = 'fact-status'

        const frag = document.createDocumentFragment();
        frag.append(header, factText, factButton, factStatus);
        this.appendChild(frag);
        factStatus.setAttribute('role', 'status');

        let mode = 'expanded';
        try {
            const savedMode = localStorage.getItem('fun-fact-mode');
            if (savedMode === 'minimized' || savedMode === 'expanded') {
                mode = savedMode;
            }
        } catch (e) {
            console.error('Error reading fun fact preference:', e);
        }
        this.toggleAttribute('minimized', mode === 'minimized');
        this.updateMini();

        this.fetchFact();

        factButton.addEventListener('click', () => this.fetchFact());
        const minimizeButton = document.querySelector('#minimize-button');
        minimizeButton.addEventListener('click', () => this.minimizeToggle());
        minimizeButton.hidden = false;
    }

    minimizeToggle() {
        const isMinimized = this.toggleAttribute('minimized');
        try {
            localStorage.setItem('fun-fact-mode', isMinimized ? 'minimized' : 'expanded');
        } catch (e) {
            console.error('Error saving fun fact preference:', e);
        }
    }

    async fetchFact() {
        const factStatus = this.querySelector('#fact-status');
        const factButton = this.querySelector('#fact-button');
        factButton.disabled = true;
        factStatus.textContent = "Loading fun fact..."
        try {
            const response = await fetch('https://fact-juju.yorbel.workers.dev/facts/random', {
                signal: AbortSignal.timeout(8000)
            });
            if (!response.ok) {
                throw new Error(`HTTP status ${response.status}`);
            }

            const data = await response.json();
            if (typeof data !== 'string') {
                throw new Error('Expected a fact in the response.');
            }

            const factText = this.querySelector('#fact-text');
            factText.textContent = data;
            factStatus.textContent = "Fun fact successfully loaded!";
        } catch (error) {
            console.error("Could not load the fact.", error);
            factStatus.textContent = "Fun fact failed to load.";
        }
        factButton.disabled = false;
    }

    static get observedAttributes() {
        return ['minimized'];
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (name === 'minimized') {
            this.updateMini()
        }
    }

    updateMini() {
        const isMinimized = this.hasAttribute('minimized');
        this.querySelector('#fact-text').toggleAttribute('hidden', isMinimized);
        this.querySelector('#fact-button').toggleAttribute('hidden', isMinimized);
        this.querySelector('#fact-status').toggleAttribute('hidden', isMinimized);
        const minimizeButton = document.querySelector('#minimize-button');
        if (minimizeButton) {
            minimizeButton.textContent = isMinimized ? 'Show fun fact' : 'Hide fun fact';
        }
    }
}

customElements.define('fun-fact', FunFact);