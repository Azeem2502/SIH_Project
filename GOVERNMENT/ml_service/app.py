from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import glob
from sklearn.linear_model import LinearRegression
import numpy as np
import os

app = Flask(__name__)
# Explicit CORS for all routes to handle fetch from browser
CORS(app, resources={r"/*": {"origins": "*"}})

def load_data():
    """Load and combine all .xlsx files in the current directory."""
    files = glob.glob("*.xlsx")
    data_list = []
    
    for file in files:
        try:
            # Load each excel file
            df = pd.read_excel(file)
            df.columns = df.columns.str.strip()
            # Basic validation
            if 'District' in df.columns and 'Commodity' in df.columns:
                data_list.append(df)
                print(f"DEBUG: Loaded file {file} with {len(df)} rows.")
        except Exception as e:
            print(f"DEBUG: Error loading {file}: {e}")

    if not data_list:
        return None
    
    combined = pd.concat(data_list, ignore_index=True)
    combined.columns = combined.columns.str.strip()
    return combined

@app.route('/predict', methods=['POST', 'OPTIONS'])
def predict():
    if request.method == 'OPTIONS':
        return jsonify({"status": "ok"}), 200
        
    try:
        body = request.json
        print(f"DEBUG INCOMING: {body}")
        
        district = body.get('district', '').strip().lower()
        market = body.get('market', '').strip().lower()
        commodity = body.get('commodity', '').strip().lower()

        data = load_data()
        if data is None:
            return jsonify({"success": False, "message": "No Excel data found."})

        # 1. Identify Date Column
        date_col = next((c for c in ['Price Date', 'Arrival Date', 'Date'] if c in data.columns), None)
        if not date_col:
            # Fallback searching for "Date" in columns
            date_col = next((c for c in data.columns if 'Date' in c), None)

        if date_col:
            data['Price Date'] = pd.to_datetime(data[date_col], dayfirst=True, errors='coerce')
        else:
            return jsonify({"success": False, "message": "Could not find a date column."})

        # 2. Identify Price Column
        possible_price_cols = ['Price_per_Kg (Rs)', 'Price_per_Kg', 'Price per Kg', 'Modal Price (Rs/Quintal)', 'Price']
        target_col = next((c for c in possible_price_cols if c in data.columns), None)
        if not target_col:
            target_col = next((c for c in data.columns if 'Price' in c), None)
            
        if not target_col:
            return jsonify({"success": False, "message": "Could not find a price column."})

        # 3. Filter by District and Commodity (Exact)
        filtered = data[
            (data['District'].astype(str).str.strip().str.lower() == district) &
            (data['Commodity'].astype(str).str.strip().str.lower() == commodity)
        ].copy()

        if filtered.empty:
            # Fallback fuzzy match for Commodity
            commodity_match = data[data['Commodity'].astype(str).str.strip().str.lower().str.contains(commodity, na=False)]
            if not commodity_match.empty:
                filtered = commodity_match[commodity_match['District'].astype(str).str.strip().str.lower() == district].copy()
            
            if filtered.empty:
                return jsonify({"success": False, "message": f"No data for {district}/{commodity}"})

        # 4. Filter by Market (Fuzzy)
        market_series = filtered['Market'].astype(str).str.strip().str.lower()
        # Clean input market (remove "hub")
        clean_market = market.replace("hub", "").replace("center", "").strip()
        
        market_match = filtered[market_series.str.contains(clean_market, na=False)].copy()
        if not market_match.empty:
            filtered = market_match
        else:
             print(f"DEBUG: No market match for '{market}', using all available district data.")

        # Clean data for this specific district/commodity
        filtered = filtered.dropna(subset=['Price Date', target_col])
        if len(filtered) < 2:
            return jsonify({"success": False, "message": f"Insufficient data for {commodity} in {district}."})

        # --- Aggregation Step ---
        # Group by Price Date to handle multiple markets on the same day (average them)
        # This makes the prediction more stable and matches "district-wide" training scripts
        daily_data = filtered.groupby('Price Date')[target_col].mean().reset_index()
        daily_data = daily_data.sort_values('Price Date')
        
        if len(daily_data) < 2:
            return jsonify({"success": False, "message": "Only one date available, cannot predict trend."})

        # If it's Rs/Quintal (100kg), convert to per Kg
        # We check the original target_col name
        if "Quintal" in target_col or daily_data[target_col].mean() > 500: # Heuristic for Quintal if name is missing unit
             daily_data[target_col] = daily_data[target_col] / 100

        # ML Prediction using Timestamps
        daily_data['DayOrdinal'] = daily_data['Price Date'].map(pd.Timestamp.toordinal)
        
        X = daily_data[['DayOrdinal']]
        y = daily_data[target_col]
        
        model = LinearRegression()
        model.fit(X, y)
        
        # Determine "Today" and "Tomorrow"
        last_row = daily_data.iloc[-1]
        today_price = float(last_row[target_col])
        last_date = last_row['Price Date']
        
        tomorrow_date = last_date + pd.Timedelta(days=1)
        tomorrow_pred = float(model.predict(pd.DataFrame({'DayOrdinal': [tomorrow_date.toordinal()]}))[0])
        
        # Ensure price doesn't go below zero
        tomorrow_pred = max(0, tomorrow_pred)
        
        # Trend
        trend = "INCREASE" if tomorrow_pred > today_price else ("DECREASE" if tomorrow_pred < today_price else "SAME")

        # Get last 7 entries for the chart
        history_data = daily_data.tail(7)
        chart_data = [round(float(p), 2) for p in history_data[target_col].tolist()]
        chart_labels = [d.strftime('%a') for d in history_data['Price Date'].tolist()]
        
        print(f"DEBUG: Success for {district}/{commodity}. Today: {today_price}, Tomorrow: {tomorrow_pred}")

        return jsonify({
            "success": True,
            "district": district.title(),
            "market": market.title() if market else "District Average",
            "commodity": commodity.title(),
            "last_date": last_date.strftime('%Y-%m-%d'),
            "today_price": round(today_price, 2),
            "tomorrow_price": round(tomorrow_pred, 2),
            "trend": trend,
            "chart_data": chart_data,
            "chart_labels": chart_labels
        })

    except Exception as e:
        print(f"CRITICAL ERROR: {str(e)}")
        return jsonify({"success": False, "message": str(e)})

if __name__ == '__main__':
    # Running on 5001 to avoid conflict with project server
    app.run(port=5001, debug=True)
