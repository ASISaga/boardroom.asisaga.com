import { resolutionLines } from './resolution-model.js';

const EVENT_TYPES = new Set(['escalation', 'resolution']);

function text(value) {
    if (typeof value === 'string') return value;
    if (value && typeof value === 'object') return JSON.stringify(value);
    return '';
}

function el(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined) node.textContent = value;
    return node;
}

function addList(article, label, entries, format) {
    if (!Array.isArray(entries) || entries.length === 0) return;
    article.appendChild(el('h4', 'boardroom-board__section-heading', label));
    const list = el('ul', `boardroom-board__${label.toLowerCase().replace(/\s+/g, '-')}`);
    entries.forEach((entry) => list.appendChild(el('li', 'boardroom-board__field', format(entry))));
    article.appendChild(list);
}

export class BoardView {
    constructor(app) {
        this.app = app;
        this.root = null;
        this.list = null;
        this.events = new Map();
    }

    build() {
        if (this.root) return;
        const messages = this.app.elements?.messagesContainer;
        if (!messages?.parentNode) return;

        const root = el('section', 'boardroom-board');
        root.setAttribute('aria-label', 'Board');
        const heading = el('h2', 'boardroom-board__heading', 'Board');
        const list = el('ol', 'boardroom-board__events');
        root.append(heading, list);
        messages.parentNode.insertBefore(root, messages);
        this.root = root;
        this.list = list;
        this.render();
    }

    receive(event) {
        const kind = event?.type || event?.kind;
        const id = event?.id ?? event?.event_id;
        if (!EVENT_TYPES.has(kind) || id === undefined || id === null || String(id) === '') return false;
        if (this.events.has(String(id))) return false;

        const evidence = event.evidence && typeof event.evidence === 'object'
            ? { ...event, ...event.evidence }
            : event;
        this.events.set(String(id), { ...evidence, id: String(id), type: kind });
        this.render();
        return true;
    }

    render() {
        if (!this.list) return;
        const entries = [...this.events.values()].map((event) => this.renderEvent(event));
        this.list.replaceChildren(...entries);
    }

    renderEvent(event) {
        const article = el('li', `boardroom-board__event boardroom-board__event--${event.type}`);
        article.dataset.eventId = event.id;
        article.appendChild(el('h3', 'boardroom-board__event-heading',
            event.type === 'escalation' ? 'Escalation' : 'Resolution'));
        article.appendChild(el('p', 'boardroom-board__event-id', `Event ${event.id}`));

        addList(article, 'Presentations', event.presentations, (presentation) => {
            if (!presentation || typeof presentation !== 'object') return text(presentation);
            return `${text(presentation.seat) || 'Board member'}: ${text(presentation.text)}`;
        });

        if (event.type === 'escalation') {
            const fields = [
                ['Proposal id', event.proposal_id],
                ['Seat', event.seat],
                ['Matter', event.matter],
                ['Why escalated', event.why],
                ['Question', event.question],
                ['Proposal', event.proposal],
            ];
            fields.forEach(([label, value]) => {
                if (value !== undefined && value !== null && value !== '') {
                    article.appendChild(el('p', 'boardroom-board__field', `${label}: ${text(value)}`));
                }
            });
        } else {
            if (event.item) article.appendChild(el('p', 'boardroom-board__field', `Item: ${text(event.item)}`));
            if (event.resolution_id) {
                article.appendChild(el('p', 'boardroom-board__field', `Resolution: ${text(event.resolution_id)}`));
            }
            const evidence = event.resolution && typeof event.resolution === 'object'
                ? { ...event, ...event.resolution }
                : event;
            const lines = resolutionLines(evidence);
            if (lines.length) {
                const details = el('ul', 'boardroom-board__resolution');
                lines.forEach((line) => details.appendChild(el('li', 'boardroom-board__resolution-line', line)));
                article.appendChild(details);
            }
            addList(article, 'Mandate', evidence.mandate, (mandate) => {
                if (!mandate || typeof mandate !== 'object') return text(mandate);
                const actions = Array.isArray(mandate.actions) ? mandate.actions.map(text).join('; ') : text(mandate.actions);
                return `${text(mandate.seat) || 'Board member'}: ${actions}`;
            });
            addList(article, 'Addressed seats', evidence.addressed, text);
        }
        return article;
    }
}
