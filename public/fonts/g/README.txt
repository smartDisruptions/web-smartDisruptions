Fonts for the games, demos and cast pages, served from this site rather than
from Google, so a visit sends nothing to Google (see /privacy).

They are copies of Google Fonts families, all under the SIL Open Font License
1.1 (https://openfontlicense.org): Alegreya, Alegreya Sans, Atkinson
Hyperlegible, Bebas Neue, Bricolage Grotesque, Bungee, Bungee Shade, Caveat,
Chakra Petch, Dela Gothic One, Fraunces, Gochi Hand, IBM Plex Mono, IBM Plex
Sans, Inter, JetBrains Mono, Jost, Martian Mono, Monoton, Nunito, Playfair Display,
Share Tech Mono, Silkscreen, Unbounded and Zen Kaku Gothic New. Each family
keeps its own copyright and license; the site's LICENSE does not cover them.

Each .css file here is Google's stylesheet for one page, with its font links
pointed at these local files. A test (scripts/test-no-google-fonts.mjs) fails
if any page under public/ loads fonts from Google again.
