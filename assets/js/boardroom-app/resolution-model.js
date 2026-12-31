function display(value) {
    if (typeof value === 'string') return value;
    if (value && typeof value === 'object') return JSON.stringify(value);
    return '';
}

export function resolutionText(value) {
    const lines = resolutionLines(value);
    return lines.length ? lines.join(' · ') : null;
}

export function resolutionLines(value) {
    if (!value || typeof value !== 'object' || !Array.isArray(value.proposals)) return [];

    const lines = [`Resolution${value.matter ? ` — ${value.matter}` : ''}`];
    value.proposals.forEach((proposal, index) => {
        lines.push(`Proposal ${index + 1} — ${proposal?.seat || 'Board member'}: ${display(proposal?.action)}`);
        for (const score of Array.isArray(value.scores) ? value.scores : []) {
            if (score?.proposal !== index) continue;
            const points = typeof score.score === 'number' && Number.isFinite(score.score) ? score.score : 'not reported';
            const weight = typeof score.weight === 'number' && Number.isFinite(score.weight) ? score.weight : 'not reported';
            lines.push(`  ${score.seat || 'Board member'}: score ${points}, weight ${weight}${score.reason ? ` — ${score.reason}` : ''}`);
        }
        const weighted = Array.isArray(value.weighted) ? value.weighted.find((entry) => entry?.proposal === index) : null;
        if (typeof weighted?.r === 'number' && Number.isFinite(weighted.r)) {
            lines.push(`  Weighted score: ${weighted.r}`);
        }
    });
    if (value.decision) lines.push(`Resolved proposal: ${display(value.decision)}`);
    if (value.tie_broken_by_chair === true && value.decision) {
        const pick = value.chair_pick;
        const chairPick = pick && typeof pick === 'object'
            ? [display(pick.proposal), pick.words].filter(Boolean).join(' — ')
            : display(pick) || display(value.decision);
        lines.push(`Chair's tie-break pick: ${chairPick}`);
    }
    for (const item of Array.isArray(value.set_aside) ? value.set_aside : []) {
        if (Number.isInteger(item?.proposal) && item.proposal >= 0 && item.proposal < value.proposals.length) {
            lines.push(`Set aside proposal ${item.proposal + 1}${item.why ? `: ${item.why}` : ''}`);
        }
    }
    return lines;
}
