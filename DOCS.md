# FireReach — Technical Documentation

## Agent Pipeline

```
User Input (company, icp, email)
         |
         v
tool_signal_harvester      -> 7 parallel web searches (S1-S7)
         |
         v
tool_signal_verifier       -> dedup, filter, cap at 6
         |
         v
tool_research_analyst      -> Groq LLM: 2-paragraph account brief
         |
         v
tool_outreach_sender       -> Groq LLM: email body + subject
                           -> SMTP: send
         |
         v
      Response
```

## Tool Schemas

### tool_signal_harvester(company) -> List[Dict]
Runs 7 search queries, one per signal type S1-S7.
Returns: [{type, signal, source}]

### tool_signal_verifier(signals, company, icp) -> List[Dict]
Filters: min 15 chars, dedup by normalised text, cap 6.
Returns: [{type, signal}]

### tool_research_analyst(company, icp, signals) -> str
Model: llama3-8b-8192 | max_tokens: 300 | temperature: 0.6
Returns: 2-paragraph account brief string.

### tool_outreach_sender(company, icp, to_email, signals, research_summary) -> Dict
Step 1: Groq call -> email body  (max_tokens: 250, temp: 0.75)
Step 2: Groq call -> subject line (max_tokens: 30,  temp: 0.7)
Step 3: SMTP send -> {status, message}
Returns: {email_body, subject, send_result}

## Search Service
Auto-selects provider: set TAVILY_API_KEY for Tavily, else Serper.
Both return normalised {title, snippet, link}.

## Error Handling
- Search failure per signal: logged, skipped, pipeline continues
- Zero signals after verify: fallback generic growth signal injected
- SMTP unconfigured: returns {status: skipped}, no crash
- SMTP failure: returns {status: failed, message: ...}, no crash
- Groq error: propagated as HTTP 500

## Extending
Add signal type: add entry to SIGNAL_QUERIES in signal_harvester.py
                 add badge to SIGNAL_META in ResultsPanel.tsx
Swap LLM:        replace Groq calls with any OpenAI-compatible endpoint
Add CRM logging: append CRM API call after tool_outreach_sender in agent.py
