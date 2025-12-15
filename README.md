## Executive Overview

This project demonstrates a Retrieval-Augmented Generation (RAG) system, a modern AI pattern that allows language models to answer questions using real, external information instead of relying only on what they were trained on.

In simple terms, the system reads company documents, stores their meaning in a searchable format, and allows an AI assistant to look up the most relevant information before responding. This significantly reduces hallucinations and enables accurate, up-to-date answers grounded in real data.

Practical use cases include:
- internal knowledge assistants
- customer support copilots
- AI-powered document search
- automated question answering over company policies

This mirrors how AI systems are deployed in real-world, customer-facing environments where reliability and traceability matter.

---

# Vector Retrieval Pipeline Lab (RAG)

This lab implements an end-to-end Retrieval-Augmented Generation (RAG) pipeline using OpenAI embeddings and a vector database.

---

## What is RAG?

RAG (Retrieval-Augmented Generation) is an approach where an AI model retrieves relevant information from a knowledge source before generating an answer.

Instead of guessing, the model:
1. Searches for relevant documents
2. Uses those documents as context
3. Generates a response grounded in real data

This makes AI responses more accurate, explainable, and trustworthy.

---

## How this system works

1. **Document ingestion**
   - Text documents are loaded from disk
   - Documents are split into smaller chunks
   - Each chunk is converted into a numerical embedding

2. **Vector storage**
   - Embeddings are stored in a vector database (Chroma)
   - Metadata is stored alongside each chunk for traceability

3. **Semantic retrieval**
   - User questions are embedded
   - The system finds the most similar document chunks using vector search

4. **Grounded answer generation**
   - Retrieved content is injected into the AI prompt
   - The AI generates an answer using only the retrieved context

---

## Tech stack

- Node.js + TypeScript
- OpenAI embeddings
- Chroma vector database
- Local document ingestion
- CLI-based execution for fast demos

---

## Commands

```bash
pnpm ingest   # load and index documents
pnpm ask      # ask questions using retrieval
pnpm eval     # run basic retrieval evaluation
```

---

## Why this matters

This project demonstrates practical experience with:
- real-world RAG architectures
- vector databases and embeddings
- grounding AI outputs in external knowledge
- building AI systems suitable for production use

---

## Disclaimer

This is a demonstration project intended to showcase AI retrieval patterns and system design.
