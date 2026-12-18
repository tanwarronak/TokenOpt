# Model Quality Tiers

TokenOpt maps each model into one of three quality tiers per task type:
- **`frontier` (Tier 1):** Suitable when the user selects *"must stay frontier"*.
- **`mid` (Tier 2):** Suitable when the user selects *"good enough is fine"* (alongside Tier 1).
- **`small` (Tier 3):** Suitable when the user selects *"cheapest that works"* (alongside Tiers 1–2), and used as the fast target for **Model Routing**.

## Primary Public Benchmarks & Documentation Used
1. **LMArena (Chatbot Arena Leaderboard):** https://lmarena.ai/leaderboard — overall chat preference, instruction following, and coding arena rankings.
2. **Artificial Analysis Quality & Speed Index:** https://artificialanalysis.ai/leaderboards/models — cross-provider intelligence index, throughput, and price-to-performance comparisons.
3. **SWE-bench Verified:** https://www.swebench.com/ — real-world software engineering and multi-file code generation reliability.
4. **LiveBench:** https://livebench.ai/ — contamination-free reasoning, coding, and data analysis benchmarks.
5. **Provider Model Cards & Docs:**
   - OpenAI: https://platform.openai.com/docs/models
   - Anthropic: https://docs.anthropic.com/en/docs/about-claude/models
   - Google Gemini: https://ai.google.dev/gemini-api/docs/models
   - Mistral: https://docs.mistral.ai/getting-started/models/
   - DeepSeek: https://api-docs.deepseek.com/
   - Groq: https://console.groq.com/docs/models

---

## Tier Matrix by Task Type

| Model | Chat | Classification / Extraction | Summarisation | Code Generation | RAG / Q&A | Agentic / Multi-step |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **GPT-6.2 Sol** | frontier | frontier | frontier | frontier | frontier | frontier |
| **GPT-6.1 Terra** | mid | frontier | frontier | mid | mid | mid |
| **GPT-6 Luna** | small | mid | small | small | small | small |
| **Claude Opus 5.5** | frontier | frontier | frontier | frontier | frontier | frontier |
| **Claude Sonnet 5.5** | frontier | frontier | frontier | frontier | frontier | mid |
| **Claude Haiku 5.5** | mid | mid | mid | small | mid | small |
| **Gemini Pro** | frontier | frontier | frontier | frontier | frontier | frontier |
| **Gemini Flash** | mid | frontier | mid | mid | mid | mid |
| **Gemini Flash-Lite** | small | mid | small | small | small | small |
| **Mistral Large 4** | mid | frontier | frontier | mid | mid | mid |
| **Mistral Small 4** | mid | mid | mid | small | mid | small |
| **Ministral 3 8B** | small | small | small | small | small | small |
| **DeepSeek V4 Pro** | frontier | frontier | frontier | frontier | frontier | mid |
| **DeepSeek V4.1 Flash** | mid | mid | mid | mid | mid | small |
| **DeepSeek V4.1 Flash (Off-Peak)** | small | small | small | small | small | small |
| **Qwen 3.8 27B (Groq)** | mid | frontier | mid | mid | mid | small |
| **GPT-OSS 120B (Groq)** | mid | mid | mid | mid | mid | small |
| **GPT-OSS 20B (Groq)** | small | small | small | small | small | small |

---

## Where Engineering Judgment Was Required

1. **Task-dependent tier elevation for Classification & Extraction:** Benchmarks (LiveBench data analysis & provider evals) show mid-tier models (`GPT-6.1 Terra`, `Gemini Flash`, `Mistral Large 4`, `Qwen 3.8 27B`) saturate accuracy on structured tagging/extraction nearly identically to $4–$20/1M frontier models. Promoting them to `frontier` for `classification` prevents teams from burning money on Opus/Pro for ticket tagging.
2. **Conservative placement on Agentic / Multi-step workflows:** Multi-step tool calling compounds per-step error rates exponentially ($0.95^{10} = 0.60$). Only the top flagship models (`GPT-6.2 Sol`, `Claude Opus 5.5`, `Gemini Pro`) are placed in `frontier` for `agentic`, while `Claude Sonnet 5.5` and `DeepSeek V4 Pro` sit at `mid` even though they are `frontier` for single-turn coding and chat.
3. **DeepSeek V4.1 Flash Off-Peak as a `small`-tier budget target:** Although the underlying weights match peak `DeepSeek V4.1 Flash`, restricting it to off-peak UTC scheduling makes it unsuitable for general real-time `mid` recommendations, so we classify the off-peak SKU in `small` for async/budget workloads.
4. **Open-weight hosted models on Groq:** We prioritized `GPT-OSS 120B` and `GPT-OSS 20B` alongside `Qwen 3.8 27B` because Meta Llama models on Groq currently use custom enterprise pricing tiers rather than published per-token rates. All three Groq models have transparent public token pricing and verifiable benchmarks on Artificial Analysis.
