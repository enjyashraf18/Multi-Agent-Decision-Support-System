from contextlib import asynccontextmanager
from fastapi import FastAPI
from app.schemas import ScenarioRequest, ScenarioResponse
from app.retrievers import initialize_retrievers
from app.graph import decision_graph
from fastapi.middleware.cors import CORSMiddleware



@asynccontextmanager
async def lifespan(app: FastAPI):
    # Runs on startup: download books and set up FAISS
    initialize_retrievers()
    yield
    # Runs on shutdown
    pass

app = FastAPI(title="Multi-Agent Decision Support API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
@app.post("/api/evaluate", response_model=ScenarioResponse)
async def evaluate_scenario(request: ScenarioRequest):
    """
    Submit a scenario and a model selection.
    The fan-out/fan-in LangGraph will run and return the synthesized response.
    """
    initial_state = {
        "scenario": request.scenario,
        "model_name": request.model_name,
        "agent_outputs": [],
        "final_recommendation": ""
    }
    
    # Invoke the LangGraph pipeline
    result = decision_graph.invoke(initial_state)
    
    # Return the markdown synthesis
    return ScenarioResponse(
        final_recommendation=result["final_recommendation"]
    )