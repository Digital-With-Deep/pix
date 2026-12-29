---
"@pix-ui/react": minor
---

`ActionForm`: what an agent wants to do, as a form a person reads, changes and acts on inside a conversation. Email, calendar event, question, checklist, correction and feedback have their own icon and words.

- Opens as a preview with Edit, or with its fields for a question. Fields can be text, email lists, dates and times, choices, a switch or a rating.
- Follows the promise from `onSubmit`: working, done, or failed with the reason and nothing typed lost. Dismiss with a reason, Undo for a time you choose, and an out-of-date state for a draft that was replaced or expired.
- Keeps the person's edits apart from the agent's draft, and hands you both. If the agent changes its draft meanwhile, the person's words stay until they take the newer version.

`DaySchedule` draws the hours around a proposed time, and `scheduleConflicts` returns what it overlaps.

`Conversation` no longer scrolls away from a field while someone is typing in the thread.
