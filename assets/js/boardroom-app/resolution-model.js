function display(value) {
    if (typeof value === 'string') return value;
    if (value && typeof value === 'object') return JSON.stringify(value);
    return '';
}

export function resolutionText(value) {
    if (!value || typeof value !== 'object' || !Array.isArray(value.proposals)) return null;

    const lines = [`Resolution${value.matter ? ` — ${value.matter}` : ''}`];
    value.proposals.forEach((proposal, index) => {
        lines.push(`Proposal ${index + 1} — ${proposal?.seat || 'Board member'}: ${display(proposal?.action)}`);
        for (const score of Array.isArray(value.scores) ? value.scores : []) {
            if (score?.proposal !== index) continue;
            lines.push(`  ${score.seat}: score ${score.score}, weight ${score.weight}${score.reason ? ` — ${score.reason}` : ''}`);
        }
        const weighted = Array.isArray(value.weighted) ? value.weighted.find((entry) => entry?.proposal === index) : null;
        if (typeof weighted?.r === 'number' && Number.isFinite(weighted.r)) {
            lines.push(`  Weighted score: ${weighted.r}`);
        }
    });
    if (value.decision) lines.push(`Resolved proposal: ${display(value.decision)}`);
    if (value.tie_broken_by_chair === true && value.decision) {
        lines.push(`Chair's tie-break pick: ${display(value.decision)}`);
    }
    for (const item of Array.isArray(value.set_aside) ? value.set_aside : []) {
        if (Number.isInteger(item?.proposal) && item.proposal >= 0) {
            lines.push(`Set aside proposal ${item.proposal + 1}${item.why ? `: ${item.why}` : ''}`);
        }
    }
    return lines.join(' · ');
}
