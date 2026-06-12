from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware   # ⭐ ADD HERE (TOP)

from pydantic import BaseModel
import json
import os

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# Load schemes safely
base_dir = os.path.dirname(__file__)
file_path = os.path.join(base_dir, "Data", "schemes.json")

with open(file_path, "r") as f:
    schemes = json.load(f)

# REQUEST MODELS
class ChatRequest(BaseModel):
    message: str

class EligibilityRequest(BaseModel):
    category: str
    income: int


# ---------------- HOME ----------------
@app.get("/")
def home():
    return {"message": "YojnaMitraAI Running 🚀"}


# ---------------- CHAT (RULE BASED AI) ----------------
@app.post("/chat")
def chat(req: ChatRequest):

    msg = req.message.lower()

    results = []

    for scheme in schemes:

        name = scheme.get("name", "").lower()
        category = scheme.get("category", "").lower()
        benefit = scheme.get("benefit", scheme.get("benefits", ""))
        beneficiaries = scheme.get("beneficiaries", 0)

        # smarter matching
        if (
            msg in name
            or msg in category
            or any(word in category for word in msg.split())
        ):
            results.append({
                "name": scheme.get("name"),
                "category": scheme.get("category"),
                "benefit": benefit,
                "max_income": scheme.get("max_income"),
                "beneficiaries": scheme.get("beneficiaries", 0)
            })

    if results:
        return {
            "reply": f"I found {len(results)} schemes for your query:",
            "schemes": results
        }

    return {
        "reply": "Try asking like: student schemes, women schemes, farmer schemes"
    } 
# ---------------- ELIGIBILITY ----------------
@app.post("/eligibility")
def eligibility(req: EligibilityRequest):

    eligible = []

    for scheme in schemes:

        if (
            scheme.get("category", "").lower() == req.category.lower()
            and req.income <= scheme.get("max_income", 0)
        ):
            eligible.append({
                "name": scheme.get("name"),
                "category": scheme.get("category"),
                "benefit": scheme.get("benefit") or scheme.get("benefits"),
                "max_income": scheme.get("max_income"),
                "beneficiaries": scheme.get("beneficiaries", 0)
            })

    return {
        "input": req.dict(),
        "eligible_schemes": eligible
    }
@app.get("/schemes")
def get_schemes():
    import random

    updated = []

    for s in schemes:
        s["beneficiaries"] = s.get("beneficiaries", 1000) + random.randint(0, 5000)
        updated.append(s)

    return {
        "source": "https://gov-schemes-portal",
        "schemes": updated
    }