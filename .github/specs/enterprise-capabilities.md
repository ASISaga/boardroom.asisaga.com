# Enterprise Capability Integration Boundary

**Status**: What's So
**Last audited**: 2026-12-28

## Scope

This repository contains the Business Infinity website and browser clients; it
does not contain the Azure Functions handlers or an AOS SDK implementation
for enterprise workflows. The previously documented Python delegate examples
and `pytest`/`pylint` commands do not describe code or tests in this checkout.

The browser-side API documentation consists of the checked-in OpenAPI files
(`api/openapi.json` and `assets/data/openapi.json`) and the
`assets/js/openapi-loader.js` client, which fetches the configured OpenAPI
document and falls back to the bundled copy. This documents discovery/display
of an API schema; it does not prove that the endpoints or enterprise
capabilities are deployed.

## Backend ownership

Knowledge search, risk governance, decision logging, covenants, agent
invocation, and MCP tool execution must be verified against the backend
repository that implements them. No backend request/response examples in this
file are asserted as current behavior until that source is audited.

## Local validation

The local checks are the repository's existing npm scripts:

```bash
npm run test:agui
npm run validate
```

They validate frontend AG-UI contracts and SCSS, not Azure Functions
enterprise workflows.
