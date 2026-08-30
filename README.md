# ContextKeeper – AI GitHub Context Assistant

A Dockerized full-stack app that analyzes GitHub repositories and commit history to auto-generate and maintain versioned "developer context" — so onboarding a new contributor or picking a project back up after months away doesn't mean re-reading the whole codebase from scratch.

**Live Demo:** https://context-keeper-ten.vercel.app/
**GitHub:** [Add your repo link here]
**Stack:** React.js, Node.js, Socket.IO, MongoDB, Tailwind CSS, Docker, Nginx, Hugging Face Transformers

---

## Architecture

```mermaid
flowchart TD
    subgraph Client["React + Tailwind Frontend"]
        UI[Dashboard UI]
        WS_Client[Socket.IO Client]
    end

    subgraph Auth["Authentication"]
        OAuth[GitHub OAuth 2.0]
    end

    subgraph Backend["Node.js Backend"]
        API[Express API]
        WS_Server[Socket.IO Server]
        Analyzer[Repo & Commit Analyzer]
        VersionCtrl[Context Version Control<br/>diff + rollback]
    end

    subgraph AI["AI Layer"]
        HF[Hugging Face<br/>Transformer Models]
    end

    subgraph Data["Data Layer"]
        Mongo[(MongoDB<br/>versioned context docs)]
    end

    subgraph Infra["Deployment"]
        Docker[Docker<br/>multi-stage build]
        Nginx[Nginx]
    end

    GH[(GitHub Repo<br/>+ Commit History)]

    UI -->|Login + connect repo| OAuth
    OAuth -->|Secure token exchange| API
    API -->|Fetch repo & commits| GH
    API --> Analyzer
    Analyzer <-->|Analyze content / context summary| HF
    Analyzer --> VersionCtrl
    VersionCtrl -->|Store version + diff| Mongo
    VersionCtrl -->|New context ready| WS_Server
    WS_Server -.->|Live push| WS_Client
    Mongo -->|Serve history/diffs| API
    API -->|Serve data| UI
    Docker --> Nginx
    Nginx -->|Serves| Client
    Nginx -->|Reverse proxy| Backend

    classDef client fill:#E6F1FB,stroke:#185FA5,color:#0C447C
    classDef auth fill:#FAEEDA,stroke:#854F0B,color:#633806
    classDef backend fill:#E1F5EE,stroke:#0F6E56,color:#085041
    classDef ai fill:#EEEDFE,stroke:#534AB7,color:#3C3489
    classDef data fill:#FAECE7,stroke:#993C1D,color:#712B13
    classDef infra fill:#F1EFE8,stroke:#5F5E5A,color:#444441
    classDef ext fill:#FBEAF0,stroke:#993556,color:#72243E

    class UI,WS_Client client
    class OAuth auth
    class API,WS_Server,Analyzer,VersionCtrl backend
    class HF ai
    class Mongo data
    class Docker,Nginx infra
    class GH ext

    style Client fill:#E6F1FB33,stroke:#185FA5
    style Auth fill:#FAEEDA33,stroke:#854F0B
    style Backend fill:#E1F5EE33,stroke:#0F6E56
    style AI fill:#EEEDFE33,stroke:#534AB7
    style Data fill:#FAECE733,stroke:#993C1D
    style Infra fill:#F1EFE833,stroke:#5F5E5A
```
**Flow summary:**
1. User authenticates via **GitHub OAuth 2.0** — no credentials stored client-side.
2. Backend pulls the connected repo's structure and commit history from GitHub.
3. Content is sent to **Hugging Face transformer models**, which return a context summary.
4. Each summary is saved as a new **version** in MongoDB, with diffs against the previous version.
5. **Socket.IO** pushes the update to the client in real time — no manual refresh needed.
6. Everything runs in **Docker** (multi-stage build) behind **Nginx** in production.

---

## The Problem → The Fix

| Problem | Fix |
|---|---|
| New contributors spend hours re-reading commit history to understand "why" a codebase looks the way it does | Hugging Face transformer models analyze repo + commit history and auto-generate human-readable context summaries |
| Project context goes stale as the codebase evolves | Versioned context documents that update alongside the repo, with full diff history |
| No safe way to undo an incorrect or outdated context update | Built-in document version control with diff comparison and rollback |
| Connecting a GitHub account securely | GitHub OAuth 2.0 with secure token exchange, no credentials handled directly |

---

## How It Works

- **Repo analysis:** Hugging Face transformer models process a connected repo's structure and commit history to extract and summarize developer context automatically.
- **Auth:** GitHub OAuth 2.0 handles authentication via secure token exchange — no passwords or PATs stored client-side.
- **Version control for context:** Every context update is versioned like a document — you can view diffs between versions and roll back to a previous state if a generated summary drifts or is inaccurate.
- **Real-time updates:** Socket.IO pushes live updates as new commits are analyzed and context is regenerated, without needing a manual refresh.
- **Deployment:** The full app runs in Docker, built via multi-stage Docker builds and served through Nginx for a lean production image.

---

## Tech Stack

- **Frontend:** React.js, Tailwind CSS
- **Backend:** Node.js, Socket.IO
- **Database:** MongoDB
- **AI/ML:** Hugging Face Transformers
- **Auth:** GitHub OAuth 2.0
- **Infra:** Docker (multi-stage builds), Nginx
