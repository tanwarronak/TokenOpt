# Pricing Sources

Every per-token price, prompt caching multiplier, and batch discount used in TokenOpt's cost engine (`src/lib/models.ts`) is listed below with its official provider pricing page and verification date.

## OpenAI
- GPT-6.2 Sol: input $2.00 / output $10.00 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-18
- GPT-6.1 Terra: input $1.00 / output $5.00 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-18
- GPT-6 Luna: input $0.10 / output $0.50 per 1M tokens — https://openai.com/api/pricing/ — checked 2026-12-18
- Prompt caching: write 1.25x base input (30-min TTL) / read 0.05x–0.10x base input (e.g., $0.10/1M on Sol, $0.05/1M on Terra, $0.01/1M on Luna; min 1,024 tokens) — https://openai.com/api/pricing/ — checked 2026-12-18
- Batch API: 50% discount on standard input & output rates (24h window) — https://openai.com/api/pricing/ — checked 2026-12-18

## Anthropic
- Claude Opus 5.5: input $4.00 / output $20.00 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-18
- Claude Sonnet 5.5: input $2.00 / output $10.00 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-18
- Claude Haiku 5.5 (<=100K context): input $0.10 / output $0.50 per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-18
- Prompt caching: write 1.25x base input (5-min TTL: $5.00 Opus / $2.50 Sonnet / $0.125 Haiku) / read 0.05x–0.10x ($0.20 Opus / $0.10 Sonnet / $0.01 Haiku) per 1M tokens — https://www.anthropic.com/pricing — checked 2026-12-18
- Message Batches API: 50% discount across input, output, and cached tokens (stacks with prompt caching) — https://www.anthropic.com/pricing — checked 2026-12-18

## Google (Gemini)
- Gemini Pro (<=200K context): input $2.00 / output $12.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
- Gemini Flash: input $0.75 / output $3.75 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
- Gemini Flash-Lite: input $0.25 / output $1.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
- Context caching: write 1.25x base input / read 0.05x base input (95% discount) per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18
- Batch API: 50% discount on standard input & output rates (24h window) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-18

## Mistral
- Mistral Large 4: input $0.70 / output $2.10 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-18
- Mistral Small 4: input $0.15 / output $0.60 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-18
- Ministral 3 8B: input $0.15 / output $0.15 per 1M tokens — https://mistral.ai/pricing — checked 2026-12-18
- Prompt caching: write 1.0x / read 0.10x ($0.07/1M Large 4, $0.015/1M Small 4) per 1M tokens — https://mistral.ai/pricing — checked 2026-12-18
- Batch API: 50% discount on supported Large/Small tiers — https://mistral.ai/pricing — checked 2026-12-18

## DeepSeek
- DeepSeek V4 Pro (peak): input $1.32 / output $3.96 per 1M tokens (off-peak 50% lower: $0.66 / $1.98) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
- DeepSeek V4.1 Flash (peak): input $0.30 / output $1.20 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
- DeepSeek V4.1 Flash (off-peak): input $0.15 / output $0.60 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
- Prompt caching: automatic cache hit $0.044/1M (V4 Pro peak), $0.006/1M (V4.1 Flash peak), $0.003/1M (V4.1 Flash off-peak) — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18

## Groq (Hosted Open-Weight)
- Qwen 3.8 27B: input $0.80 / output $4.00 per 1M tokens — https://groq.com/pricing — checked 2026-12-18
- OpenAI GPT-OSS 120B: input $0.15 / output $0.60 per 1M tokens — https://groq.com/pricing — checked 2026-12-18
- OpenAI GPT-OSS 20B: input $0.075 / output $0.30 per 1M tokens — https://groq.com/pricing — checked 2026-12-18
- Prompt caching: write 1.0x / read 0.50x ($0.075/1M on 120B, $0.0375/1M on 20B) per 1M tokens — https://groq.com/pricing — checked 2026-12-18
- Batch API: 50% discount on standard rates — https://groq.com/pricing — checked 2026-12-18
