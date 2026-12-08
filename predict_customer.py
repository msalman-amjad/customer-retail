from pathlib import Path

import joblib
import pandas as pd

# load the saved model, scaler, and segment lookup
model_path = Path(__file__).with_name("retail_model.joblib")
bundle = joblib.load(model_path)

# keep column order aligned with what the scaler was fitted on
customer = pd.DataFrame(
    [{"Recency": 3, "Monetory": 4310.0, "frequency": 7}],
    columns=bundle["feature_columns"],
)

# scale with the training scaler before predicting the segment
scaled_customer = bundle["scaler"].transform(customer)
cluster = int(bundle["model"].predict(scaled_customer)[0])
print(bundle["segment_names"][cluster])