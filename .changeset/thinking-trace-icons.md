---
"@pix-ui/react": minor
---

`ThinkingTrace` has a `browser` step for web pages an agent opens. Pass the page's `url`: the site's name shows under the label and links to the page.

It also has a new look, and every existing prop still works:

- Each kind of step has one icon from the PIX set: a bulb for a thought, a wrench for a tool, an open book for a read and a pencil for a write. The icon is the same while streaming and once done.
- The line between steps has even gaps and runs on to the working footer. The footer uses the ring from `ExecutionSteps`, and nothing else keeps moving.
- What a step read or wrote sits under its label ("Read from SharePoint"), in place of the uppercase chip, and `detail` follows on the same line. The colored letter squares are now icons for the kind of system. `logo` still replaces them, and `verb` is shown as you write it.
- Labels that are sentences use the text face. A label with no spaces, such as `get_invoice`, stays monospace.
- Decorative icons are hidden from screen readers, the current step is marked, the buttons have a focus ring and reduced motion stops the animation.
