# Product and Interface Design

The frontend is a responsive HTML, CSS, and JavaScript application in `frontend/`. It follows the supplied [design reference](frontend/reference/campusconnect_design_system.md): deep navy and sky-blue accents, cool off-white surfaces, clear status colors, modest borders and shadows, and sentence-case utility copy.

The main views are Home, Overview, Browse Reports, My Reports, Report an Item, Report Details, and Possible Matches. Lost, Found, Active, and Resolved states have text labels as well as color. Match scores are described as rule-based suggestions, not proof of ownership.

The interface includes a startup screen and skeleton placeholders while Firebase loads. Layouts collapse from a three-column desktop report grid to one column on narrow screens, and reduced-motion preferences are respected. Contact details are stored separately and visible only to their signed-in owner under Firestore rules. “My Reports” is based on the signed-in owner's reports, and the report form supports one optional compressed photo.

Fonts use Plus Jakarta Sans for headings, Tinos for running text, Instrument Sans for compact controls, and Spline Sans Mono for small labels, with system fallbacks if remote fonts are unavailable.
