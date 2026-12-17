# Daily automation (OpenClaw)

Schedule (America/Puerto_Rico): every day 07:00 AST.

Prompt for the agent turn:

> Usa el skill coqui-avisador: corre su script, lee brief.md y entrégame el
> resumen. Lidera con lo marcado 🆕; si no hay nada nuevo, dilo en una línea.

Equivalent CLI sketch (adjust channel/target to your setup):

```bash
openclaw cron add --name "coqui-avisador-diario" \
  --cron "0 7 * * *" --tz America/Puerto_Rico \
  --message "Usa el skill coqui-avisador: corre su script, lee brief.md y entrégame el resumen. Lidera con lo marcado 🆕; si no hay nada nuevo, dilo en una línea."
```

State/dedup lives in the skill folder (`state.json`), so the automation is
idempotent: re-running it the same day reports "0 nuevos" instead of
repeating yesterday's quakes.
