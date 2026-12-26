# Playwright 101 Assignment

Three TestMu AI Selenium Playground scenarios, run in parallel on:

- Chrome (latest) on Windows 10
- Firefox (latest) on MacOS Sonoma

Network logs, console logs, video and screenshots are enabled for every session.

## Setup

    npm install
    cp .env.example .env      # add your TestMu AI username and access key

## Run

    npm test                  # TestMu AI cloud, 6 sessions
    npm run test:local        # local Chromium (run: npx playwright install chromium)

Session IDs are printed to the console and saved to `session-ids.txt`.

## Locators used

Role, placeholder, text, CSS (id and attribute) and XPath.
