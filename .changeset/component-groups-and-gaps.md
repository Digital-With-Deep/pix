---
"@pix-ui/react": minor
"@pix-ui/tokens": minor
"@pix-ui/css": minor
"@pix-ui/mcp": minor
---

34 new components for the screens around an agent.

- **Charts:** LineChart and Sparkline, PieChart, RadarChart, ActivityGauge, each with a table for screen readers and six chart colors (`--chart-1` to `--chart-6`) that work in light, dark and for color-blind people.
- **Dates and files:** Calendar, DatePicker with ranges, FileUpload, ImagePicker, ColorPicker, GradientPicker.
- **Navigation and structure:** HeaderNav, Drawer, Pagination, SectionHeader, Divider, Carousel, ContextMenu, InlineCTA.
- **Activity and state:** ActivityFeed for people and agents together, Progress, Spinner, BadgeGroup, Illustration, FeaturedIcon.
- **Forms and sign-in:** MarkdownEditor with prompt variables, TagsInput, VerificationCodeInput, Rating, SocialButton, QRCode (encoded on the device), PaymentCard, ButtonGroup, IconButton with CopyButton and CloseButton, VideoPlayer.

RadioGroup takes `variant="cards"` with icons and columns. Button types `type`, so `type="submit"` works in TypeScript, and centers its label when it is stretched. AuditLog no longer warns on hydration. Select takes `aria-label`, and DataTable names its filters.
