from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
from typing import Optional, List, Dict, Any
import json

from csv_processor import CSVProcessor
from ai_service import AIService

app = FastAPI(title="SpendWise AI API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global storage (in-memory)
storage = {
    "transactions": [],
    "categorized_transactions": [],
    "stats": {},
    "category_summary": {}
}

csv_processor = CSVProcessor()
ai_service = AIService()

class ChatRequest(BaseModel):
    question: str

class AnalyzeRequest(BaseModel):
    transactions: Optional[List[Dict[str, Any]]] = None

@app.get("/")
def read_root():
    return {"message": "SpendWise AI API", "status": "running"}

@app.post("/upload")
async def upload_csv(file: UploadFile = File(...)):
    """Upload and process CSV file"""
    try:
        # Read file content
        content = await file.read()
        file_content = content.decode('utf-8')
        
        # Process CSV
        result = csv_processor.process_csv(file_content)
        
        if not result['success']:
            raise HTTPException(status_code=400, detail=result['error'])
        
        # Store transactions
        storage['transactions'] = result['transactions']
        
        return {
            "success": True,
            "message": f"Successfully uploaded {result['rows']} transactions",
            "data": result['transactions']
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/analyze")
async def analyze_transactions(request: AnalyzeRequest):
    """Analyze transactions with AI"""
    try:
        transactions = request.transactions if request.transactions is not None else storage['transactions']
        if not transactions:
            raise HTTPException(status_code=400, detail="No transactions uploaded")

        if request.transactions is not None and not storage['transactions']:
            storage['transactions'] = request.transactions
        
        # Categorize with AI
        categorized = ai_service.categorize_transactions(transactions)
        storage['categorized_transactions'] = categorized
        
        # Calculate statistics
        # If transactions were provided in the request, ensure csv_processor.data is populated
        if request.transactions is not None:
            try:
                df = pd.DataFrame(transactions)
                if 'Date' in df.columns:
                    df['Date'] = pd.to_datetime(df['Date'])
                if 'Amount' in df.columns:
                    df['Amount'] = pd.to_numeric(df['Amount'], errors='coerce')
                # Drop rows missing critical fields
                if 'Date' in df.columns and 'Amount' in df.columns:
                    df = df.dropna(subset=['Date', 'Amount'])
                df = df.sort_values('Date')
                csv_processor.data = df
            except Exception as e:
                raise HTTPException(status_code=500, detail=f"Failed to prepare CSV data for stats: {e}")

        stats = csv_processor.get_basic_stats()
        if stats is None:
            raise HTTPException(status_code=500, detail="Unable to compute statistics from uploaded CSV")
        storage['stats'] = stats
        
        # Calculate category summary
        df = pd.DataFrame(categorized)
        if df.empty:
            raise HTTPException(status_code=500, detail="AI categorization returned no transactions")

        df['amount'] = pd.to_numeric(df['amount'], errors='coerce')
        if df['amount'].isna().any():
            raise HTTPException(status_code=500, detail="Categorized transaction amounts are not numeric")

        # Category spending (expenses only)
        expense_df = df[df['type'] == 'Expense'].copy()
        expense_df['amount'] = expense_df['amount'].abs()
        
        category_summary = expense_df.groupby('category')['amount'].sum().to_dict()
        category_summary = {k: round(v, 2) for k, v in category_summary.items()}
        
        # Sort by spending
        category_summary = dict(sorted(category_summary.items(), key=lambda x: x[1], reverse=True))
        storage['category_summary'] = category_summary
        
        # Get monthly data
        monthly_data = csv_processor.get_monthly_data()
        
        # Find highest spending category
        highest_category = max(category_summary.items(), key=lambda x: x[1])[0] if category_summary else "N/A"
        
        return {
            "success": True,
            "stats": {
                **stats,
                "highest_category": highest_category
            },
            "categorized_transactions": categorized,
            "category_summary": category_summary,
            "monthly_data": monthly_data
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/chat")
async def chat(request: ChatRequest):
    """Chat with AI about finances"""
    try:
        if not storage['categorized_transactions']:
            return {
                "success": False,
                "response": "Please upload and analyze your transactions first."
            }
        
        response = ai_service.chat_with_data(
            request.question,
            storage['categorized_transactions'],
            storage['stats'],
            storage['category_summary']
        )
        
        return {
            "success": True,
            "response": response
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/generate-report")
async def generate_report():
    """Generate comprehensive financial report"""
    try:
        if not storage['categorized_transactions']:
            raise HTTPException(status_code=400, detail="No analyzed transactions available")
        
        report = ai_service.generate_financial_report(
            storage['categorized_transactions'],
            storage['stats'],
            storage['category_summary']
        )
        
        return {
            "success": True,
            "report": report
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/data")
async def get_data():
    """Get all current data"""
    return {
        "success": True,
        "has_data": len(storage['categorized_transactions']) > 0,
        "stats": storage['stats'],
        "category_summary": storage['category_summary'],
        "transaction_count": len(storage['categorized_transactions'])
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)