# Fieldwork project instructions

Use Node.js 22 or later and the built-in Node test runner. From the workspace root, run `node --test "tests/*.test.mjs"`. Keep the workshop dependency-free.

Unknown or repeated status and priority values on the API return HTTP 400 with `error` and `allowed`. A valid filter with no matching jobs returns HTTP 200 and an empty array. Preserve this distinction when changing browser features.

For shift briefs, write each visible job in screen order as `ID | summary`, followed on the next line by the original handoverNote verbatim. Separate jobs with a blank line. An empty view reads `No jobs in this view.`
