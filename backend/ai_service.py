import os
from dotenv import load_dotenv
import json

load_dotenv()

try:
    from google import genai
    from google.genai import types
    NEW_GENAI_SDK = True
except ImportError:
    import google.generativeai as genai
    types = None
    NEW_GENAI_SDK = False

class AIService:
    def __init__(self):
        api_key = os.getenv('GEMINI_API_KEY')
        if not api_key:
            raise ValueError("GEMINI_API_KEY not found in environment variables")

        self.model_name = os.getenv('GEMINI_MODEL', 'gemini-3.5-flash')

        if NEW_GENAI_SDK:
            self.client = genai.Client(api_key=api_key)
        else:
            genai.configure(api_key=api_key)
            try:
                self.model = genai.GenerativeModel(self.model_name)
            except Exception as e:
                raise ValueError(
                    f"Failed to initialize Gemini model '{self.model_name}'. "
                    f"Set GEMINI_MODEL to a supported model name. Error: {e}"
                )
    
    def categorize_transactions(self, transactions):
        """Categorize transactions using AI"""
        categorized = []
        
        # Process in batches to avoid token limits
        batch_size = 10
        
        for i in range(0, len(transactions), batch_size):
            batch = transactions[i:i+batch_size]
            
            prompt = f"""
You are a financial categorization expert. Categorize each transaction into one of these categories:
Food, Shopping, Transport, Bills, Entertainment, Healthcare, Income, Other

For each transaction, also determine if it's an "Income" or "Expense" based on the amount.

Transactions:
{json.dumps(batch, default=str, indent=2)}

Return a JSON array with this exact format:
[
  {{
    "date": "original_date",
    "description": "original_description",
    "amount": original_amount,
    "category": "category_name",
    "type": "Income or Expense"
  }}
]

Important: Return ONLY the JSON array, no other text.
"""
            
            try:
                if NEW_GENAI_SDK:
                    response = self.client.models.generate_content(
                        model=self.model_name,
                        contents=prompt,
                    )
                else:
                    response = self.model.generate_content(prompt)
                result_text = response.text.strip()
                
                # Clean the response
                if result_text.startswith('```json'):
                    result_text = result_text[7:]
                if result_text.startswith('```'):
                    result_text = result_text[3:]
                if result_text.endswith('```'):
                    result_text = result_text[:-3]
                
                result_text = result_text.strip()
                
                batch_categorized = json.loads(result_text)
                if not isinstance(batch_categorized, list):
                    raise ValueError("Categorization response is not a JSON list")

                validated_batch = []
                for item in batch_categorized:
                    if not isinstance(item, dict):
                        raise ValueError("Categorization item is not an object")

                    required_fields = {"date", "description", "amount", "category", "type"}
                    if not required_fields.issubset(item.keys()):
                        raise ValueError(f"Missing required fields in categorization item: {item}")

                    try:
                        item['amount'] = float(item['amount'])
                    except Exception:
                        raise ValueError(f"Unable to parse amount as a number: {item['amount']}")

                    validated_batch.append(item)

                categorized.extend(validated_batch)
                
            except Exception as e:
                print(f"Error categorizing batch: {e}")
                # Fallback categorization
                for trans in batch:
                    categorized.append({
                        "date": str(trans['Date']),
                        "description": trans['Description'],
                        "amount": trans['Amount'],
                        "category": "Other",
                        "type": "Income" if trans['Amount'] > 0 else "Expense"
                    })
        
        return categorized
    
    def generate_financial_report(self, transactions, stats, category_summary):
        """Generate comprehensive financial report"""
        
        prompt = f"""
You are a professional financial advisor. Analyze the following financial data and provide a comprehensive report.

Financial Statistics:
{json.dumps(stats, indent=2)}

Category Summary:
{json.dumps(category_summary, indent=2)}

Sample Transactions:
{json.dumps(transactions[:10], indent=2)}

Generate a detailed financial report with the following sections:

1. **Executive Summary**: Brief overview of financial health
2. **Spending Analysis**: Breakdown of spending patterns
3. **Concerning Habits**: Identify potential problem areas
4. **Saving Opportunities**: Specific suggestions to save money
5. **Budget Recommendations**: Suggested budget allocation

Make it personal, actionable, and encouraging. Use bullet points for clarity.
"""
        
        try:
            if NEW_GENAI_SDK:
                response = self.client.models.generate_content(
                    model=self.model_name,
                    contents=prompt,
                )
            else:
                response = self.model.generate_content(prompt)
            return response.text
        except Exception as e:
            return f"Error generating report: {str(e)}"
    
    def chat_with_data(self, user_question, transactions, stats, category_summary):
        """Answer user questions about their finances"""
        
        prompt = f"""
You are a helpful financial assistant. Answer the user's question based on their financial data.

Financial Statistics:
- Total Income: ${stats.get('total_income', 0)}
- Total Expenses: ${stats.get('total_expenses', 0)}
- Total Savings: ${stats.get('total_savings', 0)}
- Average Expense: ${stats.get('average_expense', 0)}

Category Spending:
{json.dumps(category_summary, indent=2)}

Recent Transactions:
{json.dumps(transactions[:15], indent=2)}

User Question: {user_question}

Provide a helpful, specific answer based on the data above. Be conversational and supportive.
"""
        
        try:
            if NEW_GENAI_SDK:
                response = self.client.models.generate_content(
                    model=self.model_name,
                    contents=prompt,
                )
            else:
                response = self.model.generate_content(prompt)
            return response.text
        except Exception as e:
            return f"I apologize, but I encountered an error: {str(e)}"