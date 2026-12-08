import pandas as pd

df = pd.read_csv("OnlineRetail.csv")

# drop rows missing a customer id
missing_ids = df["CustomerID"].isna()
n_df = df[~missing_ids]
print("new df rows:", len(n_df))
miss_ndf = n_df["CustomerID"].isna()
print(miss_ndf.sum())

# cancelled invoices start with 'C', remove them
cancel_inv = n_df["InvoiceNo"].astype("string").str.startswith("C", na=False)
print("cancelled rows", cancel_inv.sum())
new_df = n_df[~cancel_inv]

# filter out returns / invalid entries with non-positive qty or price
quantity_check = new_df["Quantity"] <= 0
price_check = new_df["UnitPrice"] <= 0

print("Rows with zero or negative quantity:", quantity_check.sum())
print("Rows with zero or negative price:", price_check.sum())

clean_df = new_df[~quantity_check & ~price_check]
print("rows after cleaning ", len(clean_df))

clean_df["LineTotal"] = clean_df["Quantity"] * clean_df["UnitPrice"]
print(clean_df[["Quantity", "UnitPrice", "LineTotal"]].head())

clean_df["InvoiceDate"] = pd.to_datetime(
    clean_df["InvoiceDate"], format="%m/%d/%Y %H:%M"
)

# group by customer to calculate monetary, frequency, and recency
cust_groups = clean_df.groupby("CustomerID")

vals_in_group = cust_groups["LineTotal"].sum()
print(vals_in_group.head())

order_freq = cust_groups["InvoiceNo"].nunique()
print(order_freq.head())

clean_df["InvoiceDate"].head()
last_order = cust_groups["InvoiceDate"].max()
print(last_order.head())

# use the day after the latest purchase in the dataset as reference
reference_date = last_order.max().normalize() + pd.Timedelta(days=1)
recency = (reference_date - last_order.dt.normalize()).dt.days
print(recency.head())

rfm = pd.DataFrame({
    "Recency": recency,
    "Monetory": vals_in_group,
    "frequency": order_freq,
})

print(rfm.head())
print(rfm.describe())

from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans

# scale RFM values so large spend numbers don't dominate k-means
scaler = StandardScaler()
rfm_scaled = scaler.fit_transform(rfm)
print(rfm_scaled[:5])

# fit k=3 clusters and check median values per group
model = KMeans(n_clusters=3, random_state=42)
labels = model.fit_predict(rfm_scaled)
print(labels[:10])

segmented = rfm.assign(Cluster=labels)
cluster_profiles = segmented.groupby("Cluster").median()
print(cluster_profiles.round(2))

from sklearn.metrics import silhouette_score

# test k=4 and compare silhouette score against k=3
model_4 = KMeans(n_clusters=4, random_state=42)
labels_4 = model_4.fit_predict(rfm_scaled)

print("3-group score:", round(silhouette_score(rfm_scaled, labels), 3))
print("4-group score:", round(silhouette_score(rfm_scaled, labels_4), 3))

# check cluster sizes and medians for the 4-cluster split
segmented_4 = rfm.assign(Cluster=labels_4)
print(segmented_4.groupby("Cluster").size())
print(segmented_4.groupby("Cluster").median().round(2))

# map cluster IDs to readable customer segments
segment_names = {
    0: "Occasional buyers",
    1: "Inactive buyers",
    2: "Top spenders",
    3: "Active repeat buyers",
}

segmented_4['Segment']=segmented_4['Cluster'].map(segment_names)
print(segmented_4[['Cluster','Segment']].head())

from pathlib import Path
import joblib

# bundle the model, scaler, and metadata together for reuse
model_bundle={
    "model": model_4,
    "scaler": scaler,
    "feature_columns": rfm.columns.tolist(),
    "segment_names": segment_names,
}

# save alongside this script so inference doesn't need retraining
model_path = Path(__file__).with_name("retail_model.joblib")
joblib.dump(model_bundle, model_path)
print("Saved model to:", model_path)

# summarize each segment's size and median RFM metrics, then export as json
group_summary = segmented_4.groupby(["Cluster", "Segment"]).agg(
    customer_count=("Recency", "size"),
    median_days_since_purchase=("Recency", "median"),
    median_orders=("frequency", "median"),
    median_spend=("Monetory", "median"),
).reset_index()

summary_path = Path(__file__).with_name("segment_summary.json")
group_summary.to_json(summary_path, orient="records", indent=2)

print(group_summary)