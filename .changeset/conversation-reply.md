---
"@pix-ui/react": minor
---

`Conversation` can show a bar on hover, with React, Reply and a More menu. Nothing changes for threads that don't turn it on.

- `onReplyToChange` and `replyTo`: reply to a whole turn, or to one paragraph or list item of it. The quote sits over the composer and can be canceled, and a sent message with `replyTo` links back to what it answers.
- `onReact`, `reactionOptions` and `reactions` on a message: reaction chips with names. `toggleReaction` returns the next list after a press.
- `menuItems`: your own items in the More menu, with submenus and links, beside Copy. Pass a function to vary them by turn.
- On touch the bar is a row under each turn. By keyboard it is one Tab stop per turn, and Up and Down choose a part.
- `hoverActions: false` leaves the bar off one turn, and `text` gives the plain words of a turn made of components.

`Markdown` lists keep their numbers and bullets in apps whose CSS reset removes them, such as Tailwind.

Two fixes for every `Conversation`: "Jump to latest" no longer hides behind a tall composer, and the thread stays at the newest message when content grows while it opens.
