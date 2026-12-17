import pandas as pd
import glob
import os

all_files = glob.glob("*.xlsx")
print(f"Checking {len(all_files)} files...")

for f in all_files:
    try:
        df = pd.read_excel(f)
        df.columns = df.columns.astype(str).str.strip()
        if 'District' not in df.columns or 'Commodity' not in df.columns:
            continue
            
        tvm_mango = df[
            (df['District'].astype(str).str.strip().str.lower() == 'thiruvannamalai') & 
            (df['Commodity'].astype(str).str.strip().str.lower() == 'mango')
        ]
        
        if not tvm_mango.empty:
            print(f"\n--- {f} ---")
            print(f"Rows: {len(tvm_mango)}")
            if 'Price Date' in tvm_mango.columns:
                p_date = pd.to_datetime(tvm_mango['Price Date'], dayfirst=True, errors='coerce')
                print(f"Date Range: {p_date.min()} to {p_date.max()}")
                
            price_cols = [c for c in tvm_mango.columns if 'Price' in c]
            if price_cols:
                target = price_cols[0]
                print(f"Price Col: {target}")
                last_price = tvm_mango[target].iloc[-1]
                print(f"Last Row Price: {last_price}")
    except Exception as e:
        print(f"Error reading {f}: {e}")
