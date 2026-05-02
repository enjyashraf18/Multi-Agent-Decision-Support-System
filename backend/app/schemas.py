from pydantic import BaseModel, Field
from typing import Literal

class ScenarioRequest(BaseModel):
    scenario: str = Field(..., description="The situation text you want the agents to analyze.")
    model_name: Literal["deepseek-v3.1:671b-cloud", "gpt-oss:120b-cloud"] = Field(
        default="gpt-oss:120b-cloud", 
        description="The local Ollama model to use for the agents and synthesis."
    )

class ScenarioResponse(BaseModel):
    final_recommendation: str