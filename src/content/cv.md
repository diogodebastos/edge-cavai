# Diogo de Bastos

Lisbon, Portugal | [diogodebastos.com](https://diogodebastos.com) | [diogodebastos18@gmail.com](mailto:diogodebastos18@gmail.com) | [linkedin.com/in/diogodebastos](https://www.linkedin.com/in/diogodebastos) | [github.com/diogodebastos](https://github.com/diogodebastos) | [Google Scholar](https://scholar.google.com/citations?user=6f2lV5YAAAAJ&hl=en)

[try talking with my CV](https://diogodebastos.com/)

## Summary
AI/ML engineer with a Ph.D. in Physics (research in the CMS experiment at CERN) and hands-on machine learning since 2018 across research and industry. At EY-Parthenon I am tech lead at platform level and line manager of 3-5 engineers: I built the firm's Model Context Protocol (MCP) server from prototype to a supported service with 50 users, and I deploy production agents with evaluation harnesses and guardrails. At EDP I cut short-term price forecast error from 15% to 5% with deep-learning models and designed trading frameworks that improved gross margin by 30% in live trading. In my own time I build open-source agent tools on Cloudflare's developer platform.

## Experience
### [EY-Parthenon](https://www.ey.com/en_gl/services/strategy/parthenon)
Lisbon, 2026/05 - present | Manager, Lead AI/ML Engineer, AI Hub (Europe West)

- Built the firm's MCP server in Python (FastMCP) and took it from prototype to a supported internal service with 50 users, mostly consultants: governed SQL data retrieval, document and knowledge search, financial-model automation and deliverable generation, with single sign-on and automated tests, on Databricks Apps. Used from Claude, Cursor, Codex and GitHub Copilot.
- Designed and deployed production agents that automate research, document analysis and client deliverables, with tool use, retrieval, evaluation harnesses, and guardrails for reliability and cost control.
- Building an AI platform: it records meetings and turns them into tasks that agents and people work on together, hosts the applications the team develops, respects internal and client data-access permissions, and orchestrates multiple agents.
- Building an end-to-end agentic data application on Databricks (Lakehouse, Lakeflow, Genie, notebooks): a client uploads any data, data-quality agents check it and design the pipelines, then data-scientist and data-analyst agents run the analysis and write up the insights. The human picks the level of control: fully automatic, verify each step, or edit the notebook code.
- Tech lead at platform level and line manager of 3-5 engineers: agentic systems, LLM integrations and data pipelines that other teams depend on, full-stack React and Node.js (TypeScript) client applications, technical direction, code and model review, interviewing, formal performance reviews and 1:1s.
- Applied causal inference (difference-in-differences, synthetic control, uplift modelling) for clients where experimentation is impossible, and built Bayesian models and hypothesis tests that give estimates with credible intervals from sparse data.
- Client-facing on engagements with a global automotive manufacturer and a multinational consumer-goods company, onsite included: scoped requirements, presented solutions to stakeholders, built pitch demos and proofs of concept, and helped other EY consultants prepare their pre-sales.

### [EDP](https://www.edp.com)
Lisbon, 2025/09 - 2026/05 | Market Modeling Senior Specialist, Global Energy Management Trading Modelling

- Applied machine learning to systematic trading: production code, data pipelines, model deployment and evaluation, and the design of new trading strategies.

Lisbon, 2022/09 - 2025/08 | Senior Data Scientist & Quantitative Analyst

- Reduced short-term price forecast error (sMAPE) from 15% to 5% with LSTM, CNN and Temporal Fusion Transformer models trained in PyTorch on SQL-backed data pipelines, and supervised a [master's thesis](https://fenix.tecnico.ulisboa.pt/cursos/mecd/dissertacao/283828618791187) on the Temporal Fusion Transformer.
- Designed portfolio-optimisation and algorithmic-trading frameworks that improved gross margin by 30% in live trading, integrating ML outputs into trading and risk workflows. When strategies that were very profitable in backtest overfitted the past and failed live, introduced shadow booking and faster live adaptation.
- Cut manual review time by more than 40% with LLM assistants for report generation and data interpretation (Azure OpenAI, Llama 2, Retrieval-Augmented Generation, Weaviate, LangChain), ending the daily overtime the work used to take; some at proof-of-concept stage.
- Deployed predictive services and analytical applications on Databricks, migrated analytics from MATLAB and R to Python for globally distributed stakeholders, and built Power BI reports and dashboards on semantic models.
- Reviewed colleagues in EDP's formal performance cycle, mentored colleagues on MLOps, and was product lead for ML, optimisation and trading initiatives.

### [CMS Experiment at CERN](https://home.cern/)
Lisbon, 2018/01 - 2023/07 | Ph.D. Researcher (LIP Lisbon)

- Built C++ analysis frameworks, boosted decision trees (ROOT TMVA) and TensorFlow neural networks to classify LHC-scale proton-proton collision data in a search for supersymmetry, published as JHEP06(2023)060.
- Performed Bayesian statistical analyses to set limits on top-squark pair production at low masses, managing class imbalance and detector noise; the analysis ended in a null-hypothesis test.
- Experimented with Variational Quantum Classifiers and Quantum GANs (Python, PennyLane, Qiskit) for Monte Carlo data augmentation.
- Took CMS computing-operations shifts (monitoring grid jobs and data transfers, ticketing, incident follow-up) and supported the Lisbon WLCG Tier-2 site.
- Tested and calibrated ASICs for the CMS Timing Detector upgrade, mentored junior researchers and organised STEM outreach.

### Qold
Coimbra, 2016/10 - 2017/06 | Co-founder, Hardware & Business Development

- Co-founded a cold-chain IoT startup spun out of M.Sc. thesis R&D at [Whitesmith](https://www.whitesmith.co/), covering product strategy, client acquisition and market validation.
- Built sensor-to-cloud monitoring across 24 devices (2.1 GHz/433 MHz; Arduino, Raspberry Pi; SQLite, MATLAB) and designed low-power PCBs in Altium.

### [jeKnowledge](https://jeknowledge.pt/)
Coimbra, 2014/01 - 2016/02 | Chief Executive and Innovation Officer, earlier Communications Manager

- Grew the organisation from 10 to 30 members, rebranded it, launched a summer academy and ran hackathons.

## [Projects](https://diogodebastos.com/vibe-coding)

Built AI-native with Claude Code; most run on Cloudflare's developer platform.

- [FisicAI](https://fisicai.diogobastos.workers.dev/): open-source agentic harness for high-energy physics that searches INSPIRE-HEP and arXiv, downloads published HEPData likelihoods and reruns pyhf inference; it reproduces the published CLs of an ATLAS search exactly.
- [Lax](https://lax.diogodebastos.com/demo): open-source pixel companion for Claude Code on a phone: shows every session live, relays permission prompts and takes voice commands, reached through a Cloudflare Tunnel behind Cloudflare Access. It turns what it could not do into issues and builds them as pull requests that wait for a human merge.
- [binding-doctor](https://github.com/diogodebastos/binding-doctor): TypeScript CLI and MCP server that reconciles Cloudflare bindings across code, Wrangler config and the live account (D1, KV, R2, Queues, Vectorize), with a three-way diff and an idempotent apply over the Cloudflare API.
- [Edge Guard](https://edge-guard.diogodebastos.com/): the diogodebastos.com zone and an app Worker managed with Terraform (PoC): WAF custom rules, rate limiting, Bot Fight Mode, cache rules, zone TLS settings and Turnstile, with a Workers AI assistant that explains rules and drafts new ones as Terraform.
- Also on Cloudflare: [Velvet Blum](https://velvet-blum.pages.dev/) (Workers API on D1, KV and R2; Durable Objects with WebSocket fan-out; end-to-end encrypted DMs), [LLM Circuits](https://llm-circuits.diogobastos.workers.dev/) (Workers AI playground with AI Gateway caching, rate limiting and per-call cost telemetry), [AI Bot Activity](https://cf-ai-bot-globe.pages.dev/) (Radar API, with a Pages Functions proxy that keeps the token server-side) and [this site](https://diogodebastos.com/) (Hono, TypeScript, CV chatbot).

## Education

- Ph.D. in Physics, Instituto Superior Técnico, Universidade de Lisboa. Thesis: “Search for top squarks in the four-body decay mode with single lepton final states in proton-proton collisions at the Large Hadron Collider” (Pass with Distinction)
- M.Sc. in Physics Engineering, University of Coimbra. Thesis: “Automated monitoring and diagnosis of cold chains” (18/20)

## Publications

- 2023/06/12 - The CMS Collaboration, “Search for top squarks in the four-body decay mode with single lepton final states in proton-proton collisions at the Large Hadron Collider”, [JHEP06(2023)060](https://doi.org/10.1007/JHEP06(2023)060)
- Bastos, D., “Using Variational Quantum Algorithms and Quantum Generative Adversarial Networks for Supersymmetry in High-Energy Physics” (internal paper)
- The CMS Collaboration, “Experimental characterization of the BTL Front-end Board based on TOFHIR1” (internal note)

## Skills

- AI & agents: agentic systems, multi-agent orchestration, human-in-the-loop workflows, Model Context Protocol (MCP, FastMCP), Retrieval-Augmented Generation, evaluation harnesses, evaluations in CI, guardrails, LangChain, Azure OpenAI, Weaviate, Claude Code, Codex, Cursor, speech-to-text, translation, text-to-speech
- Machine learning & statistics: PyTorch, TensorFlow, Keras, scikit-learn, time-series forecasting (LSTM, CNN, Temporal Fusion Transformer), boosted decision trees, genetic programming, causal inference, Bayesian analysis, hypothesis testing, quadratic programming, risk control
- Data & platforms: Databricks (Apps, Unity Catalog, Vector Search, MLflow, Lakeflow, Genie), Spark, Azure, SQL, Postgres and pgvector, MySQL, Oracle, Power BI (reports, semantic models), Tableau, Looker, Docker, CI/CD with GitHub Actions, MLOps
- Cloudflare developer platform: Workers, Workers AI, AI Gateway, Pages and Pages Functions, D1, KV, R2, Durable Objects, Queues, Cron Triggers, Tunnel and Access, Radar API, Wrangler, Terraform (Cloudflare provider, PoC)
- Programming: Python, SQL, C++, TypeScript / JavaScript, React, Node.js, Bash, R, MATLAB
- Languages: Portuguese (native), English (fluent), Spanish (professional working proficiency)

## Talks and events

- 2024/09/13 - Speaker: “Predicting Spain power price with Deep Learning”, 11th Annual Electricity Price Forecasting and Modelling Forum
- 2022/06/29 - Speaker on behalf of the CMS Collaboration: “Searches for top squarks in compressed scenarios with the CMS experiment”, The XXIX International Conference on Supersymmetry and Unification of Fundamental Interactions, Ioannina, Greece
- 2020/06/26 - Speaker: “High-performance timing detector for the HL-LHC Upgrade of the CMS experiment at CERN”, 6th IDPASC/LIP PhD student Workshop, remote
- 2019/09/25 - Invited speaker: “Distributed Computing at the CMS Experiment: From the point of view of a physicist”, IBERGRID 2019, Santiago de Compostela, Spain
- 2019/07/01 - Speaker: “Search for the SUperSYmmetric partner of the top quark at the LHC with a multivariate approach”, 5th IDPASC/LIP PhD student Workshop, Braga, Portugal
- 2019/02/11 - Invited speaker: “Particles - from the Universe to the lab”, Lisbon, Portugal
- Organiser of [LISBON.AI](https://web.archive.org/web/20221006040617/http://lisbon.ai/) (2017, a conference on artificial intelligence for 150 engineers) and the [Summer JADE Meeting](https://youtu.be/GkxUpzfNlMA) (2015, a 4-day international congress for 300+ entrepreneurs)
