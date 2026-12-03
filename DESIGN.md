# Product and Interface Design

The frontend is a responsive HTML, CSS, and JavaScript application in `frontend/`. It follows the supplied [design reference](frontend/reference/campusconnect_design_system.md): deep navy and sky-blue accents, cool off-white surfaces, clear status colors, modest borders and shadows, and sentence-case utility copy.

The main views are Home, Overview, Browse Reports, My Reports, Report an Item, Report Details, and Possible Matches. Lost, Found, Active, and Resolved states have text labels as well as color. Match scores are described as rule-based suggestions, not proof of ownership.

The interface includes a startup screen and skeleton placeholders while the API loads. Layouts collapse from a three-column desktop report grid to one column on narrow screens, and reduced-motion preferences are respected. Contact data is not displayed publicly; the demo form warns contributors not to enter real contact details until access controls exist. “My Reports” stores submitted report IDs in this browser because the MVP has no sign-in or reporter account yet.

Fonts use Plus Jakarta Sans for headings, Tinos for running text, Instrument Sans for compact controls, and Spline Sans Mono for small labels, with system fallbacks if remote fonts are unavailable.
