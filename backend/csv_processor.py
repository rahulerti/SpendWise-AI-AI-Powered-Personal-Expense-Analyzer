import pandas as pd
from datetime import datetime
from io import StringIO
import json

class CSVProcessor:
    def __init__(self):
        self.data = None
        
    def process_csv(self, file_content: str):
        """Process CSV file and return structured data"""
        try:
            # Read CSV
            df = pd.read_csv(StringIO(file_content))
            
            # Clean column names
            df.columns = df.columns.str.strip()
            
            # Validate required columns
            required_columns = ['Date', 'Description', 'Amount']
            if not all(col in df.columns for col in required_columns):
                raise ValueError(f"CSV must contain columns: {', '.join(required_columns)}")
            
            # Convert Date to datetime
            df['Date'] = pd.to_datetime(df['Date'])
            
            # Convert Amount to float
            df['Amount'] = pd.to_numeric(df['Amount'], errors='coerce')
            
            # Remove any rows with NaN values
            df = df.dropna()
            
            # Sort by date
            df = df.sort_values('Date')
            
            self.data = df
            
            transactions = df.copy()
            transactions['Date'] = transactions['Date'].dt.strftime('%Y-%m-%d')
            
            return {
                "success": True,
                "rows": len(df),
                "transactions": transactions.to_dict('records')
            }
            
        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }
    
    def get_basic_stats(self):
        """Calculate basic financial statistics"""
        if self.data is None or self.data.empty:
            return None
        
        df = self.data
        
        # Separate income and expenses
        income_df = df[df['Amount'] > 0]
        expense_df = df[df['Amount'] < 0]
        
        total_income = income_df['Amount'].sum()
        total_expenses = abs(expense_df['Amount'].sum())
        total_savings = total_income - total_expenses
        
        avg_expense = abs(expense_df['Amount'].mean()) if not expense_df.empty else 0
        
        # Convert numpy types to native Python types for JSON serialization
        return {
            "total_income": float(round(total_income, 2)),
            "total_expenses": float(round(total_expenses, 2)),
            "total_savings": float(round(total_savings, 2)),
            "average_expense": float(round(avg_expense, 2)),
            "transaction_count": int(len(df))
        }
    
    def get_monthly_data(self):
        """Get monthly spending data"""
        if self.data is None or self.data.empty:
            return []
        
        df = self.data.copy()
        df['Month'] = df['Date'].dt.to_period('M').astype(str)
        
        monthly = df.groupby('Month')['Amount'].agg(['sum', 'count']).reset_index()
        monthly.columns = ['month', 'total', 'count']
        # Convert to native Python types to avoid serialization issues
        records = monthly.to_dict('records')
        for r in records:
            try:
                r['total'] = float(r['total'])
            except Exception:
                r['total'] = None
            try:
                r['count'] = int(r['count'])
            except Exception:
                r['count'] = None

        return records