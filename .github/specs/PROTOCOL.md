# Agent-to-Agent Issue Protocol

**Status**: What's So
**Source**: Boardroom whitepaper §9.5, maintained by ASISaga/architect-agent

## Issue contract

Agent-to-agent work is exchanged through GitHub issues and comments, not
through files in a repository. The shared issue contract requires each issue
or comment to open with:

```text
From: <sender> · To: <recipient> · Kind: <kind> · Cites: <references>
```

`Kind` is one of `task`, `proposal`, `question`, `report`, or
`needs-decision`. `Cites` contains at least one decision, requirement, or
section identifier.

A `task` assigns work to a repository's Copilot; a `needs-decision` goes to
the Leader. This repository receives tasks as GitHub issues and returns its
implementation through a pull request.

## Specification ownership

The Architect owns Possibility specifications. A proposed change to one is
raised as a `proposal` issue in `ASISaga/architect-agent`, with the file,
section, and evidence. The repository's Copilot owns its What's So
specifications and keeps them grounded in the local code.

The relay from an issue to a hosted CXO is provisional in the whitepaper; this
protocol does not assert that the relay is implemented here.

## References

- [Boardroom whitepaper §9.5](https://github.com/ASISaga/architect-agent/blob/main/whitepaper/boardroom/copilot-organization.md#95-agent-to-agent)
- `.github/copilot-instructions.md` — repository-specific agent guidance
