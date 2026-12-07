# Notes
- Broken: city aliases were case-sensitive, experience parsing used the highest range value, and duplicate keys used raw city/title text.
- Fixed city aliases and case normalization, minimum-year parsing, and duplicate keys including canonical URLs without tracking parameters.
- Added safe filtering and newest-first ordering in `search`, plus a FastAPI `GET /jobs` endpoint with city, `q`, and `fresher_only` parameters.
- Added search and HTTP validation tests; supplied tests remain unchanged.
- Checked the API against the included JSON feed; malformed optional fields are ignored or treated as empty.
- The root URL redirects to `/docs` so opening the deployed API domain shows the interactive API docs.
- Limitations: the assignment's separate frontend track is outside this backend implementation; posts with unparseable dates sort last.
