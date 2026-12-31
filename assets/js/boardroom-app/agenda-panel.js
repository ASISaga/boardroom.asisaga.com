/**
 * The owner's view of the Boardroom agenda (boardroom-orchestration spec 21,
 * issue #73): pending and recent decisions with their level, deciders,
 * times and status, and the consent digest. Opened from the admin-only
 * "Agenda" header button.
 *
 * Data comes from F (GET {api}/agenda) through
 * CopilotKitClient. Titles, decisions and reasons are untrusted CXO text:
 * they are only ever set as textContent, never parsed as HTML.
 */

import {
    AGENDA_HEADING,
    AGENDA_DECISIONS_HEADING,
    AGENDA_DIGEST_HEADING,
    AGENDA_EMPTY_DECISIONS,
    AGENDA_EMPTY_DIGEST,
    AGENDA_DISABLED,
    AGENDA_UNAVAILABLE,
    AGENDA_LOADING,
    AGENDA_STATUS_LABELS,
    AGENDA_LEVEL_LABELS,
} from './constants.js';
import {
    normalizeAgendaView,
    digestLine,
    digestMoreLine,
} from './agenda-model.js';

function el(tag, className, textValue) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (textValue !== undefined) node.textContent = textValue;
    return node;
}

function formatTime(value) {
    const ms = Date.parse(value);
    return Number.isFinite(ms) ? new Date(ms).toLocaleString() : (value || '—');
}

export class AgendaPanel {
    /** @param {HTMLElement} app - The BoardroomApp host element. */
    constructor(app) {
        this.app = app;
        this.root = null;
        this.view = null;
        this.loading = null;
    }

    get isOpen() {
        return !!this.root && !this.root.hidden;
    }

    toggle() {
        if (this.isOpen) this.close();
        else this.open();
    }

    async open() {
        if (!this.app.capabilities?.administer) return;
        this.ensureRoot();
        this.root.hidden = false;
        this.app.querySelector('[data-boardroom-agenda-toggle]')?.setAttribute('aria-expanded', 'true');
        await this.load();
    }

    close() {
        if (this.root) this.root.hidden = true;
        this.app.querySelector('[data-boardroom-agenda-toggle]')?.setAttribute('aria-expanded', 'false');
    }

    ensureRoot() {
        if (this.root) return;
        const root = el('section', 'boardroom-agenda');
        root.id = 'boardroom-agenda';
        root.hidden = true;
        root.setAttribute('aria-label', AGENDA_HEADING);

        const header = el('div', 'boardroom-agenda__header');
        header.appendChild(el('h2', 'boardroom-agenda__title', AGENDA_HEADING));
        const refresh = el('button', 'boardroom-agenda__action', 'Refresh');
        refresh.type = 'button';
        refresh.addEventListener('click', () => this.load());
        const close = el('button', 'boardroom-agenda__action', 'Close');
        close.type = 'button';
        close.addEventListener('click', () => this.close());
        header.append(refresh, close);

        this.statusEl = el('p', 'boardroom-agenda__status');
        this.statusEl.setAttribute('role', 'status');
        this.bodyEl = el('div', 'boardroom-agenda__body');
        root.append(header, this.statusEl, this.bodyEl);

        const messagesEl = this.app.elements?.messagesContainer;
        if (messagesEl?.parentNode) messagesEl.before(root);
        else this.app.appendChild(root);
        this.root = root;
    }

    setStatus(message) {
        if (!this.statusEl) return;
        this.statusEl.textContent = message || '';
        this.statusEl.hidden = !message;
    }

    /** Fetch the owner view; concurrent calls share one request. */
    load() {
        if (this.loading) return this.loading;
        const client = this.app.copilotKit;
        if (!client) {
            this.setStatus(AGENDA_UNAVAILABLE);
            return Promise.resolve();
        }
        this.setStatus(AGENDA_LOADING);
        this.loading = (async () => {
            try {
                const body = await client.fetchAgenda();
                this.view = normalizeAgendaView(body);
                this.setStatus(this.view.enabled ? '' : AGENDA_DISABLED);
                this.render();
            } catch (error) {
                this.view = null;
                this.render();
                this.handleError(error, AGENDA_UNAVAILABLE);
            }
        })().finally(() => { this.loading = null; });
        return this.loading;
    }

    handleError(error, fallback) {
        if (error?.status === 401 || error?.status === 403) {
            this.setStatus('');
            this.app.authGate.onRejected(error);
            return;
        }
        if (error?.code === 'agenda_disabled') {
            this.setStatus(AGENDA_DISABLED);
            return;
        }
        if (error?.status === 404 && !error?.code) {
            this.setStatus(AGENDA_UNAVAILABLE);
            return;
        }
        this.setStatus(fallback);
        this.app.chatLog?.errorNote?.(error);
    }

    render() {
        if (!this.bodyEl) return;
        const view = this.view;
        if (!view || !view.enabled) {
            this.bodyEl.replaceChildren();
            return;
        }
        const decisions = el('ol', 'boardroom-agenda__decisions');
        view.decisions.forEach((d) => decisions.appendChild(this.renderDecision(d)));

        const digest = el('ul', 'boardroom-agenda__digest');
        view.digest.decisions.forEach((d) => digest.appendChild(el('li', 'boardroom-agenda__digest-line', digestLine(d))));
        const more = digestMoreLine(view.digest.more);

        this.bodyEl.replaceChildren(
            el('h3', 'boardroom-agenda__heading', AGENDA_DECISIONS_HEADING),
            view.decisions.length ? decisions : el('p', 'boardroom-agenda__empty', AGENDA_EMPTY_DECISIONS),
            el('h3', 'boardroom-agenda__heading', AGENDA_DIGEST_HEADING),
            view.digest.decisions.length ? digest : el('p', 'boardroom-agenda__empty', AGENDA_EMPTY_DIGEST),
            ...(more ? [el('p', 'boardroom-agenda__digest-more', more)] : []),
        );
    }

    renderDecision(d) {
        const li = el('li', 'boardroom-agenda__decision');
        li.dataset.status = d.status;
        li.dataset.item = d.item;
        li.appendChild(el('div', 'boardroom-agenda__item', `[${d.item}] ${d.title}`));

        const fields = el('dl', 'boardroom-agenda__fields');
        [
            ['Decision', d.text],
            ['Reason', d.reason],
            ['Forecast', d.forecast],
            ['Level', AGENDA_LEVEL_LABELS[d.level] || d.level],
            ['Deciders', d.deciders.join(', ')],
            ['Decided', formatTime(d.decidedAt)],
            ['Effective', formatTime(d.effectiveAt)],
            ['Status', AGENDA_STATUS_LABELS[d.status] || d.status],
        ].forEach(([label, value]) => {
            const valueEl = el('dd', 'boardroom-agenda__value', value || '—');
            fields.append(el('dt', 'boardroom-agenda__label', label), valueEl);
        });
        li.appendChild(fields);

        const reversal = d.vetoed || d.calledIn;
        if (reversal) {
            const who = d.vetoed ? 'Vetoed' : 'Called in';
            const by = reversal.by ? ` by ${reversal.by}` : '';
            li.appendChild(el('p', 'boardroom-agenda__reversal', `${who}${by}: ${reversal.reason}`));
        }

        return li;
    }
}

export default AgendaPanel;
