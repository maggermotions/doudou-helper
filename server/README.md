# The helper server (doudou-helper)

A small Cloudflare Worker that the app asks for bus times (`/bus`, `/near`), trips (`/way`) and smarter understanding (`/think`).
It holds the MTA, Transit and Gemini keys so they never go into the app.

Address: `https://doudou-helper.maggiehychen.workers.dev`. It used to be `mta-bustime`, which stays up until the app has moved over.

## How it gets to Cloudflare

You don't paste it any more. When a change to `server/` is merged into `main`, GitHub runs the tests (`node tests/worker.js`)
and then deploys it, using `.github/workflows/server.yml`. Pull requests only run the tests. You can also deploy by hand from
GitHub: Actions, Helper server, Run workflow.

## One-time setup (Maggie)

In GitHub: the repository's Settings, Secrets and variables, Actions, New repository secret. Add:

| Secret | What it is | Needed? |
|---|---|---|
| `CLOUDFLARE_API_TOKEN` | A Cloudflare API token made from the "Edit Cloudflare Workers" template | Yes |
| `CLOUDFLARE_ACCOUNT_ID` | Your Cloudflare account id (on the Workers overview page, right side) | Yes |
| `MTA_KEY` | The MTA Bus Time key | Yes |
| `GEMINI_KEY` | Google AI Studio key, for /think | Optional |
| `TRANSIT_KEY` | Transit API key, for /way | Optional |
| `APP_TOKEN` | A password the app must send in `X-App-Token`. Add it only once the app sends it too | Optional |

Every deploy sends the keys GitHub has to Cloudflare. A key GitHub doesn't have is left as it is in Cloudflare.

## Switching the app over

1. Merge and let GitHub deploy. Check `https://doudou-helper.maggiehychen.workers.dev/bus?stop=308209` in a browser.
2. In the app, set the server address to the new one (`WorkerConfig.fallbackURL` in `Services/Actions+Buses.swift`, or the family Settings screen).
3. When the phone works with the new address, the old `mta-bustime` Worker can be deleted in Cloudflare.

## The password (APP_TOKEN)

Without it, anyone who finds the address can use the keys. Turn it on in this order, or the app is locked out:
first give the app the token (build setting `WORKER_TOKEN`), install it on the phone, then add `APP_TOKEN` in GitHub and deploy.

The app reads the token from `MieDouDuc/Secrets.xcconfig`, which stays on the Mac (it is in `.gitignore`).
To make it: copy `MieDouDuc/Secrets.example.xcconfig` to `MieDouDuc/Secrets.xcconfig` and put the token after `WORKER_TOKEN =`.
No quotes, and the token must not contain `//` or `$`. Then rebuild and install the app.

## /rate (currency)
`/rate?quotes=CNY,HKD,SGD,JPY` returns today's rates from 1 USD, cached 3 hours. Source: api.fxratesapi.com, with frankfurter.dev as fallback. No key needed. Returns `{ base, rates, date, source }`.
