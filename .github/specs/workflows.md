# Workflow Code in This Repository

**Status**: What's So
**Last audited**: 2026-12-28

## Scope

This file describes workflow-related code in the Business Infinity frontend.
The Azure Functions workflow handlers are not in this repository; their
implementation and tests belong to the backend repository.

## Frontend workflow surface

- `_data/workflows.yml` contains workflow names, labels, descriptions, and
  parameter metadata for browser UI.
- `assets/js/boardroom/workflow.js` defines the product-launch,
  funding-round, and market-analysis form flows and submits through
  `BoardroomAPI`.
- `assets/js/workflow-manager.js` defines a `WorkflowManager` web component
  that requests status and submits workflow requests to the configured API.
- These clients call external endpoints. Their presence does not establish
  that a workflow is deployed or that the backend implements the advertised
  behavior.

## Validation

This repository does not contain `src/business_infinity/workflows.py`,
`tests/test_workflows.py`, or a local Python lint target. Its current
validation commands are:

```bash
npm run test:agui
npm run validate
```

Backend workflow behavior must be audited in the repository that owns the
Azure Functions implementation.
