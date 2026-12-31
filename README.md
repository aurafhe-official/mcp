<p align="center"><img src="https://raw.githubusercontent.com/aurafhe-official/mcp/main/docs/assets/aura.png" width="76" alt="AURA"></p>

# AURA MCP

Connect an MCP assistant to AURA's encrypted computation tools. Start with a guided example, inspect supported operations and check whether the coprocessor is available.

**Developer preview** · Node.js 20+ · Synthetic examples only

[Quickstart](docs/QUICKSTART.md) · [Tool reference](docs/PROTOCOL.md) · [Security model](docs/SECURITY-MODEL.md) · [中文](README.zh-CN.md)

| Start here | What you can verify |
| --- | --- |
| [Install the adapter](#install-and-connect) | Generate configuration and discover tools locally. |
| [Run a numeric lesson](#try-the-optional-learning-lesson) | Request an encrypted calculation when the coprocessor is available. The demo service controls its keys. |
| [Inspect the 13 decision cases](https://github.com/genevaprojects/aura-sdk/tree/main/benchmarks) | Reproduce the separate order and lending workload. MCP does not run this benchmark. |

> **Use public samples only.** The adapter does not establish client-only key custody. Keep wallet secrets, customer data, private keys and engine implementations outside MCP prompts and public issues.

For the separate AI application, visit [AURA Chat](https://chat.afhe.io) or [request an evaluation](mailto:gen@afhe.io). Model inference and database evaluation are separate from this package.

## Install and connect

[![Cursor](https://img.shields.io/badge/Cursor-Setup-111827?style=for-the-badge)](https://github.com/aurafhe-official/mcp/blob/main/docs/QUICKSTART.md#cursor)
[![Claude Desktop](https://img.shields.io/badge/Claude_Desktop-Setup-D97757?style=for-the-badge)](https://github.com/aurafhe-official/mcp/blob/main/docs/QUICKSTART.md#claude-desktop)
[![VS Code](https://img.shields.io/badge/VS_Code-Setup-007ACC?style=for-the-badge)](https://github.com/aurafhe-official/mcp/blob/main/docs/QUICKSTART.md#vs-code)
[![Other MCP clients](https://img.shields.io/badge/Other_MCP_clients-Setup-475569?style=for-the-badge)](https://github.com/aurafhe-official/mcp/blob/main/docs/QUICKSTART.md#other-mcp-clients)

These buttons open instructions. Install [Node.js 20+](https://nodejs.org/en/download),
then run these two commands in Terminal (macOS/Linux) or PowerShell (Windows):

```sh
npm install -g @aurafhe/mcp@0.5.0-rc.8
aura-fhe-mcp --config cursor --demo
```

Use `claude` or `vscode` instead of `cursor` for those apps. Paste the generated
settings into your app's MCP configuration and reconnect.
[Exact steps and paste locations](docs/QUICKSTART.md). No Git, npm account, local
computation engine or demo key setup is needed. Settings must be generated on the
machine that runs the MCP; paths from a cloud workspace do not work on your laptop.

Try this prompt in the connected assistant.

> What can I do with Aura? Show me the AI application first, then explain what I can run here.

Your assistant explains the published AI benchmark and the three experiences:
the separate AI application, application evaluations, and the MCP integration.
Within MCP, choose the optional public-sample lesson or the developer tools.
Connecting alone does not start a chat or
calculation. In clients with MCP prompts, choose **What can I do with Aura?**
(`aura_demo`). The overview works without a backend connection; a separate status
check or learning lesson checks the service.

This is release **0.5.0-rc.8**, an explicitly labelled preview. To pin it, install
`@aurafhe/mcp@0.5.0-rc.8`. To update an existing installation, run the installation
command again, regenerate settings and fully restart your client.

## Operations that require a working coprocessor

- Add, subtract, multiply and divide encrypted integers and floats.
- Compose sums, products, float averages and weighted sums on the coprocessor.
- Discover available operations, measure request latency and save encrypted results.
- Explore application access and distinguish published benchmarks from live observations.

Numeric arithmetic is a core FHE use case. Binary operations are planned.
An application uses these building blocks with its own input, key and output
workflow. SQL, retrieval and model inference are not current MCP tools.
[Tool reference](docs/PROTOCOL.md).

## Try the optional learning lesson

> Teach me encrypted computation using Aura's public sample lesson.

The assistant calls `aura_start` with `experience: "learn"`, explains FHE, prepares
encrypted public samples, requests a calculation and saves the encrypted result.
It handles identifiers for you. Ask questions or say “one step at a time.”
The `aura_learn` MCP prompt starts this same lesson.

The first example combines public totals 25 and 17. Expected sum: 42. The MCP
returns encrypted data. The separate synthetic verifier checks actual numerical
results outside the conversation. Follow-up samples 7.5, 2.5 and 2 support an
encrypted average. [Observed checks and reproduction](docs/VERIFICATION.md).

**Demo key custody** — AURA manages the demo keys and can decrypt demo data.
Use public examples here. Confidential deployments need a verified key-custody
and authorization design. Anything entered in your host assistant is visible to
that assistant provider. [Security model](docs/SECURITY-MODEL.md).

## Build with Aura

Describe your application to the assistant using public or invented information.
It can help map your task to available operations and explain the client/server
configuration you need. [Integration steps and the path to simpler setup](docs/BUILD-WITH-AURA.md).

The package contains the connection adapter. It accepts no custom plaintext, secret keys or arbitrary file paths in
tool arguments. Operator-provisioned encrypted bundles require an authenticated
compute-only deployment and separate recipient processing. This path has no verified production designation.

[Application walkthrough](docs/AI-DEMO.md) · [Release checks](https://github.com/aurafhe-official/mcp/blob/main/PUBLIC-RELEASE.md) ·
[Architecture](docs/ARCHITECTURE.md) · [Verification](docs/VERIFICATION.md) ·
[Security](SECURITY.md)
