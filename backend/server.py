from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, date

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Models
class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = ""
    due_date: Optional[str] = None
    priority: Optional[str] = "medium"
    category: Optional[str] = ""

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    due_date: Optional[str] = None
    priority: Optional[str] = None
    category: Optional[str] = None
    completed: Optional[bool] = None

class Task(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    description: str = ""
    due_date: Optional[str] = None
    priority: str = "medium"
    category: str = ""
    completed: bool = False
    created_at: str
    updated_at: str

class ExpenseCreate(BaseModel):
    amount: float
    category: str
    description: Optional[str] = ""
    date: Optional[str] = None

class ExpenseUpdate(BaseModel):
    amount: Optional[float] = None
    category: Optional[str] = None
    description: Optional[str] = None
    date: Optional[str] = None

class Expense(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    amount: float
    category: str
    description: str = ""
    date: str
    created_at: str

class StreakInfo(BaseModel):
    current_streak: int
    longest_streak: int
    today_done: bool
    last_completion_date: Optional[str] = None

# Routes
@api_router.get("/")
async def root():
    return {"message": "Task & Expense Manager API"}

# Task Routes
@api_router.post("/tasks", response_model=Task)
async def create_task(task: TaskCreate):
    task_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    
    task_dict = {
        "id": task_id,
        "title": task.title,
        "description": task.description or "",
        "due_date": task.due_date,
        "priority": task.priority or "medium",
        "category": task.category or "",
        "completed": False,
        "created_at": now,
        "updated_at": now
    }
    
    await db.tasks.insert_one(task_dict)
    return Task(**task_dict)

@api_router.get("/tasks", response_model=List[Task])
async def get_tasks(
    status: Optional[str] = "all",
    q: Optional[str] = "",
    sort: Optional[str] = "created_desc",
    due_from: Optional[str] = None,
    due_to: Optional[str] = None
):
    query = {}
    
    if status == "open":
        query["completed"] = False
    elif status == "completed":
        query["completed"] = True
    elif status == "overdue":
        today = date.today().isoformat()
        query["completed"] = False
        query["due_date"] = {"$lt": today, "$ne": None}
    
    if q:
        query["$or"] = [
            {"title": {"$regex": q, "$options": "i"}},
            {"description": {"$regex": q, "$options": "i"}}
        ]
    
    if due_from:
        query["due_date"] = query.get("due_date", {})
        if isinstance(query["due_date"], dict):
            query["due_date"]["$gte"] = due_from
        else:
            query["due_date"] = {"$gte": due_from}
    
    if due_to:
        query["due_date"] = query.get("due_date", {})
        if isinstance(query["due_date"], dict):
            query["due_date"]["$lte"] = due_to
        else:
            query["due_date"] = {"$lte": due_to}
    
    sort_field = "created_at"
    sort_dir = -1
    
    if sort == "created_asc":
        sort_field, sort_dir = "created_at", 1
    elif sort == "due_asc":
        sort_field, sort_dir = "due_date", 1
    elif sort == "due_desc":
        sort_field, sort_dir = "due_date", -1
    
    tasks = await db.tasks.find(query, {"_id": 0}).sort(sort_field, sort_dir).to_list(1000)
    return [Task(**task) for task in tasks]

@api_router.get("/tasks/{task_id}", response_model=Task)
async def get_task(task_id: str):
    task = await db.tasks.find_one({"id": task_id}, {"_id": 0})
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    return Task(**task)

@api_router.put("/tasks/{task_id}", response_model=Task)
async def update_task(task_id: str, update: TaskUpdate):
    task = await db.tasks.find_one({"id": task_id}, {"_id": 0})
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")
    
    update_dict = {k: v for k, v in update.model_dump().items() if v is not None}
    update_dict["updated_at"] = datetime.now(timezone.utc).isoformat()
    
    await db.tasks.update_one({"id": task_id}, {"$set": update_dict})
    
    updated_task = await db.tasks.find_one({"id": task_id}, {"_id": 0})
    return Task(**updated_task)

@api_router.delete("/tasks/{task_id}")
async def delete_task(task_id: str):
    result = await db.tasks.delete_one({"id": task_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": "Task deleted successfully"}

@api_router.get("/streak", response_model=StreakInfo)
async def get_streak():
    today = date.today().isoformat()
    
    # Get all completed tasks sorted by completion date
    completed_tasks = await db.tasks.find(
        {"completed": True},
        {"_id": 0, "updated_at": 1}
    ).sort("updated_at", -1).to_list(1000)
    
    if not completed_tasks:
        return StreakInfo(
            current_streak=0,
            longest_streak=0,
            today_done=False,
            last_completion_date=None
        )
    
    # Group by date
    completion_dates = set()
    for task in completed_tasks:
        task_date = task["updated_at"][:10]  # Extract YYYY-MM-DD
        completion_dates.add(task_date)
    
    sorted_dates = sorted(completion_dates, reverse=True)
    
    today_done = today in completion_dates
    
    # Calculate current streak
    current_streak = 0
    check_date = date.today()
    
    for _ in range(365):  # Max 365 days
        if check_date.isoformat() in completion_dates:
            current_streak += 1
            check_date = date.fromordinal(check_date.toordinal() - 1)
        else:
            break
    
    # Calculate longest streak
    longest_streak = 0
    temp_streak = 1
    
    for i in range(len(sorted_dates) - 1):
        current_date = date.fromisoformat(sorted_dates[i])
        next_date = date.fromisoformat(sorted_dates[i + 1])
        
        if (current_date.toordinal() - next_date.toordinal()) == 1:
            temp_streak += 1
            longest_streak = max(longest_streak, temp_streak)
        else:
            temp_streak = 1
    
    longest_streak = max(longest_streak, current_streak, 1 if completion_dates else 0)
    
    return StreakInfo(
        current_streak=current_streak,
        longest_streak=longest_streak,
        today_done=today_done,
        last_completion_date=sorted_dates[0] if sorted_dates else None
    )

# Expense Routes
@api_router.post("/expenses", response_model=Expense)
async def create_expense(expense: ExpenseCreate):
    expense_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc).isoformat()
    expense_date = expense.date or date.today().isoformat()
    
    expense_dict = {
        "id": expense_id,
        "amount": expense.amount,
        "category": expense.category,
        "description": expense.description or "",
        "date": expense_date,
        "created_at": now
    }
    
    await db.expenses.insert_one(expense_dict)
    return Expense(**expense_dict)

@api_router.get("/expenses", response_model=List[Expense])
async def get_expenses(
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    category: Optional[str] = None
):
    query = {}
    
    if date_from:
        query["date"] = {"$gte": date_from}
    
    if date_to:
        if "date" in query:
            query["date"]["$lte"] = date_to
        else:
            query["date"] = {"$lte": date_to}
    
    if category:
        query["category"] = category
    
    expenses = await db.expenses.find(query, {"_id": 0}).sort("date", -1).to_list(1000)
    return [Expense(**expense) for expense in expenses]

@api_router.get("/expenses/{expense_id}", response_model=Expense)
async def get_expense(expense_id: str):
    expense = await db.expenses.find_one({"id": expense_id}, {"_id": 0})
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    return Expense(**expense)

@api_router.put("/expenses/{expense_id}", response_model=Expense)
async def update_expense(expense_id: str, update: ExpenseUpdate):
    expense = await db.expenses.find_one({"id": expense_id}, {"_id": 0})
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    
    update_dict = {k: v for k, v in update.model_dump().items() if v is not None}
    
    await db.expenses.update_one({"id": expense_id}, {"$set": update_dict})
    
    updated_expense = await db.expenses.find_one({"id": expense_id}, {"_id": 0})
    return Expense(**updated_expense)

@api_router.delete("/expenses/{expense_id}")
async def delete_expense(expense_id: str):
    result = await db.expenses.delete_one({"id": expense_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Expense not found")
    return {"message": "Expense deleted successfully"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()