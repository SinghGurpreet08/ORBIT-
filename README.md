# ORBIT
**Open Research Benchmark for Intelligent Technologies**

ORBIT is an independent, open-source pilot for comparing AI model responses using shared prompts, a transparent rubric and reproducible records.

## Day 1 status
- Research protocol: drafted
- Initial benchmark: 10 questions / 5 categories
- Initial browser-based application: included
- Live model API integrations: not included; responses are entered manually for the pilot
- Research results: not yet collected

## Run locally
Serve the folder locally so the browser can load the benchmark JSON. From this folder run `python -m http.server 8000`, then open `http://localhost:8000` in a modern browser. No package installation is required. The app stores entries in the browser's localStorage. Use Export JSON regularly to back up your work.

## Platforms in the pilot
ChatGPT, Gemini and Claude. Record the exact displayed model label and test date for each response; do not assume a model version.

## Project structure
- `index.html` — application shell
- `css/style.css` — styling
- `js/app.js` — dashboard and interactions
- `js/storage.js` — local browser storage and export
- `data/questions.json` — ten benchmark questions
- `research/methodology.md` — research protocol
- `research/evaluation-rubric.md` — scoring guide

## Important research note
This is a small exploratory benchmark, not a definitive ranking. Results are limited to the prompts, dates, model versions and conditions recorded. Read the methodology before collecting data.

## Privacy
Do not enter personal, confidential or sensitive information. Data stays in this browser unless you export and share it.

## License
MIT — see `LICENSE`.
