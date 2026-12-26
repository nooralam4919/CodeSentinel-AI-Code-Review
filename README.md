# CodeSentinel AI | Agentic Code Intelligence & Review Platform

**An advanced Agentic RAG platform that combines multi-agent orchestration, hybrid code retrieval, and LLM-powered reasoning to deliver contextual repository intelligence and automated code analysis.**

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![LangGraph](https://img.shields.io/badge/LangGraph-Agent_Orchestration-1C3C3C)](https://www.langchain.com/langgraph)
[![LangChain](https://img.shields.io/badge/LangChain-LLM_Framework-1C3C3C)](https://www.langchain.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-pgvector-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-Async_Processing-DC382D?logo=redis&logoColor=white)](https://redis.io/)
[![Docker](https://img.shields.io/badge/Docker-Containerization-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)

## Overview

CodeSentinel is a multi-agent code intelligence system built using **TypeScript, LangChain, and LangGraph**. It ingests software repositories, constructs searchable code context, and orchestrates specialized AI agents to perform contextual code analysis.

## Problem It Solves

**Manual code reviews are time-consuming, difficult to scale, and often fragmented across multiple tools. Generic AI tools can also lack repository-level context, resulting in incomplete or less relevant code analysis.**

**CodeSentinel tackles these challenges by combining hybrid code retrieval with specialized AI agents to automate code review, security analysis, dependency assessment, testing analysis, and repository understanding—all within a unified workflow.**

## Core Capabilities

- **Multi-Agent Orchestration:** Five specialized agents for code review, security analysis, dependency analysis, testing, and repository understanding.
- **Agentic RAG:** Context-aware retrieval and LLM reasoning over repository-level code.
- **Hybrid Search:** Combines semantic similarity and keyword-based retrieval for relevant code context.
- **Vector Search:** 3072-dimensional Gemini embeddings with PostgreSQL and pgvector.
- **Asynchronous Processing:** Redis-backed workers for decoupled repository processing.
- **GitHub Integration:** Webhook-driven repository processing workflows.
- **LLM Integration:** Gemini, Groq (`gpt-oss-120b`), and Tavily search integration.

## Architecture

```mermaid
flowchart TD
    GH[GitHub Webhooks] --> API[Express.js Backend]
    UI[React Frontend] --> API

    API --> Q[Redis / Background Workers]
    Q --> ING[Repository Ingestion]
    ING --> PARSE[Docling Parsing]
    PARSE --> EMB[Gemini Embeddings]
    EMB --> DB[(PostgreSQL + pgvector)]

    API --> RET[Hybrid Retrieval]
    DB --> RET
    RET --> LG[LangGraph Orchestration]

    LG --> A1[Code Review]
    LG --> A2[Security Analysis]
    LG --> A3[Dependency Analysis]
    LG --> A4[Testing]
    LG --> A5[Repository Understanding]

    A1 --> OUT[Structured AI Analysis]
    A2 --> OUT
    A3 --> OUT
    A4 --> OUT
    A5 --> OUT
    OUT --> API
```

## Technology Stack

| Layer | Technologies |
|---|---|
| Backend | TypeScript, Node.js, Express.js |
| Frontend | React, TypeScript |
| Agent Orchestration | LangGraph |
| LLM Framework | LangChain |
| Models | Gemini, Groq (`gpt-oss-120b`) |
| Embeddings | Gemini Embedding API (`gemini-embedding-001`) |
| Retrieval | Hybrid Search, Semantic Search |
| Vector Database | PostgreSQL, pgvector |
| ORM | Prisma |
| Caching & Queues | Redis |
| Document Processing | Docling |
| External Search | Tavily |
| Infrastructure | Docker, Docker Compose |
| Integration | GitHub Webhooks |

## Project Structure

```text
CodeSentinel/
├── backend/          # REST APIs and orchestration
├── frontend/         # React application
├── review-engine/    # LangGraph agents and AI workflows
├── worker/           # Asynchronous processing
├── shared/           # Shared types and utilities
├── scripts/          # Automation scripts
└── docker-compose.yml
```

## Getting Started

```bash
git clone https://github.com/nooralam4919/CodeSentinel-AI-Code-Review.git

cd CodeSentinel-AI-Code-Review

docker compose up --build
```

Configure the required API keys, database credentials, and service environment variables before starting the application.

## Engineering Focus

**Agentic AI · Multi-Agent Systems · Retrieval-Augmented Generation · Hybrid Search · Vector Databases · LLM Orchestration · Distributed Background Processing · REST API Architecture**

---

**Developed by Noor Alam**

[GitHub](https://github.com/nooralam4919) · [LinkedIn](https://linkedin.com/in/noor-alam-webd)
