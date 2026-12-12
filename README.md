# Retail Lens

Retail Lens is a customer segmentation project by Muhammad Salman. Retailers enter a customer's purchase history to get a profile and a suggested follow-up campaign. A React frontend calls a FastAPI service that runs the fitted scikit-learn model.

## Run locally

Use Python 3.12 and Node.js 22.12 or newer. From the project root, start FastAPI in the first terminal.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn api:app --port 8000
```

Start React in a second terminal.

```powershell
npm --prefix frontend ci
npm --prefix frontend run dev
```

Open [http://localhost:5173](http://localhost:5173) to assess a customer and [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) for interactive API documentation. For a local production preview, copy `frontend/.env.example` to `frontend/.env.local`, then run `npm --prefix frontend run build` and `npm --prefix frontend run preview`.

## Model and data

The training script (`index.py`) removes transactions without customer IDs, cancelled invoices, and rows where quantity or price is zero or negative. It calculates recency in days using the day after the last transaction in the dataset as its reference, frequency as distinct invoices, and monetary value as total spend in British pounds. It standardises the three features and compares three- and four-cluster K-Means models using silhouette score. The app uses the saved four-cluster fit.

The dataset is [UCI Online Retail (Chen, 2015)](https://doi.org/10.24432/C5BW33). To retrain, put the transactions in `OnlineRetail.csv` at the project root with `InvoiceDate` formatted as `MM/DD/YYYY HH:MM`, then run `python index.py` in the project environment. Review the segment names and the corresponding campaign recommendations after retraining.

## API

| Method and path | Returns |
| --- | --- |
| `GET /health` | Service readiness |
| `GET /segments` | Customer counts and median recency, order count, and spend for each segment |
| `POST /predict` | The cluster ID and segment name for one set of RFM values |

The API expects `total_spend` in GBP. For other currencies, the browser looks up a [Frankfurter reference rate](https://frankfurter.dev/) using only the currency pair and converts the total before sending it to FastAPI. The result displays the original amount in the currency the retailer chose. Conversion uses the latest reference rate for the entire total and is approximate.

Example request body for `POST /predict`:

```json
{
  "recency_days": 6,
  "order_count": 18,
  "total_spend": 6500
}
```

## Free deployment

1. In Render, deploy the repository as a Blueprint using `render.yaml`. Set `CORS_ORIGINS` to the final HTTPS frontend origin, with additional origins separated by commas.
2. In Vercel Hobby, import the same repository. Keep the root directory at the repository root so Vercel can read `vercel.json`. Select Node.js 22 or later and set `VITE_API_URL` to the Render service URL before deploying.
3. Open the Vercel URL, choose **Use example**, and select **Get recommendation** to verify that an assessment returns. FastAPI's OpenAPI docs are at `/docs` on Render.

The campaign ideas are available while the backend wakes. An open page sends one GET request to `/health` on load and then every 15 minutes. Render can still spin down after 15 idle minutes, and browsers can delay background timers. The assessment displays a waiting message and supports retrying.

[Render Free documentation](https://render.com/docs/free) · [Vercel Hobby documentation](https://vercel.com/docs/plans/hobby)
