# OPS.md

If `OPS.local.md` exists, read it after this file.

## Scope

An independent open-source Slack bot for community health. One Slack
identity serves three features: language guidance (private nudges and
moderator review), a glossary, and project and process Q&A. Spark Portfolio
is the first intended integration. `README.md` holds the product scope.
`IMPLEMENTATION-PLAN.md` holds the language-guidance pilot.

## Prior code

The bot continues earlier BU Spark work, a fork of the CHAOSS Slack bot
(`github.com/chaoss/chaoss-slack-bot`, MIT, CHAOSS 2022). The fork is
`github.com/BU-Spark/se-chaoss-slack-bot`. `OPS.local.md` names the local
checkouts. Read them; do not edit them. Keep the CHAOSS copyright notice in
code that you copy.

## Build and test

- Run tests with `node --test`. The tests use synthetic events and need no
  Slack account.
- Install, build, test, and run in this project's container. Add a
  `Containerfile` before you add dependencies. Do not install Node packages
  on the host.

## Secrets

Slack tokens and signing secrets come from Bitwarden Secrets Manager through
`agent-credential` (`credentials` skill). Never put them in files, source
code, or logs.
