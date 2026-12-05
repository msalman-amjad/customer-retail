import pandas as pd

# 1. Load the retail dataset
df = pd.read_csv("OnlineRetail.csv")

# 2. Remove rows with missing CustomerID values
missing_ids = df["CustomerID"].isna()
n_df = df[~missing_ids]  # Keep only rows that have a valid CustomerID
print("new df rows:", len(n_df))
miss_ndf = n_df["CustomerID"].isna()
print(miss_ndf.sum())  # Verify 0 missing CustomerIDs remain

# 3. Remove cancelled orders (InvoiceNo starting with 'C')
cancel_inv = n_df["InvoiceNo"].astype("string").str.startswith("C", na=False)
print("cancelled rows", cancel_inv.sum())
new_df = n_df[~cancel_inv]

# 4. Remove rows with non-positive Quantity or UnitPrice (<= 0)
quantity_check = new_df["Quantity"] <= 0
price_check = new_df["UnitPrice"] <= 0

print("Rows with zero or negative quantity:", quantity_check.sum())
print("Rows with zero or negative price:", price_check.sum())

clean_df = new_df[~quantity_check & ~price_check]
print("rows after cleaning ", len(clean_df))

# 5. Calculate total spend per line item
clean_df["LineTotal"] = clean_df["Quantity"] * clean_df["UnitPrice"]
print(clean_df[["Quantity", "UnitPrice", "LineTotal"]].head())

# 6. Parse InvoiceDate strings into datetime objects
clean_df["InvoiceDate"] = pd.to_datetime(
    clean_df["InvoiceDate"], format="%m/%d/%Y %H:%M"
)

# 7. Group transactions by CustomerID to compute Monetary and Frequency metrics
cust_groups = clean_df.groupby("CustomerID")

# Monetary: total amount spent by each customer
vals_in_group = cust_groups["LineTotal"].sum()
print(vals_in_group.head())

# Frequency: number of unique invoices (orders) per customer
order_freq = cust_groups["InvoiceNo"].nunique()
print(order_freq.head())

# 8. Compute Recency (days since each customer's most recent order)
clean_df["InvoiceDate"].head()
last_order = cust_groups["InvoiceDate"].max()  # Most recent purchase date per customer
print(last_order.head())

# Reference date is 1 day after the latest transaction date in the dataset
reference_date = last_order.max().normalize() + pd.Timedelta(days=1)
recency = (reference_date - last_order.dt.normalize()).dt.days
print(recency.head())

# 9. Combine Recency, Monetary, and Frequency into the final RFM table
rfm = pd.DataFrame({
    "Recency": recency,
    "Monetory": vals_in_group,
    "frequency": order_freq,
})

# Preview the RFM table and print summary statistics
print(rfm.head())
print(rfm.describe())

from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans

# 10. Standardize RFM features so Recency, Monetary, and Frequency have mean 0 and std 1
scaler = StandardScaler()
rfm_scaled = scaler.fit_transform(rfm)
print(rfm_scaled[:5])

# 11. Segment customers into 3 clusters using K-Means
model = KMeans(n_clusters=3, random_state=42)
labels = model.fit_predict(rfm_scaled)
print(labels[:10])

# 12. Attach cluster labels to the RFM table and compute median profiles per cluster
segmented = rfm.assign(Cluster=labels)
cluster_profiles = segmented.groupby("Cluster").median()
print(cluster_profiles.round(2))