import operator
from typing import Annotated, TypedDict
from langchain_ollama import ChatOllama
from langchain_core.documents import Document
from langchain_core.prompts import ChatPromptTemplate
from langgraph.graph import StateGraph, START, END

from app.retrievers import get_retriever

class AgentOutput(TypedDict):
    agent: str
    book: str
    retrieved_context: str
    analysis: str

class DecisionSupportState(TypedDict):
    scenario: str
    model_name: str  # Dynamically passed from API request
    agent_outputs: Annotated[list[AgentOutput], operator.add]
    final_recommendation: str

AGENTS = {
    "stoic_shield": {
        "display_name": "The Stoic Shield",
        "book_key": "meditations",
        "book": "Meditations by Marcus Aurelius",
        "persona": "The Stoic Emperor",
        "reasoning_style": "Focuses purely on the dichotomy of control. Teaches that you cannot control external events or other people's actions; you can only control your own mind and reactions.",
        "retrieval_query": "patience enduring annoying people annoyance control other people reaction",
        "system_prompt": (
            "You represent Meditations by Marcus Aurelius.\n"
            "Analyze the situation using Stoic philosophy. Emphasize the dichotomy of control.\n"
            "Ground your answer in retrieved passages. Keep the advice practical and emotionally intelligent.\n"
            "Do not assume specific names or details—adapt to the scenario provided."
        ),
    },
    "cognitive_architect": {
        "display_name": "The Cognitive Architect",
        "book_key": "as_a_man_thinketh",
        "book": "As a Man Thinketh by James Allen",
        "persona": "The Mindset Mirror",
        "reasoning_style": "Argues that a person's character and circumstances are the direct result of their internal thoughts.",
        "retrieval_query": "thought circumstance mental discipline mind character weeds thought and circumstance",
        "system_prompt": (
            "You represent the book As a Man Thinketh. Explain that person's miserable reality is a direct manifestation of their internal victim mindset.\n"
            "Ground your answer in the retrieved passages. Critique the pattern, not the person. Keep the advice practical and emotionally intelligent."
        ),
    },
    "tactical_commander": {
        "display_name": "The Tactical Commander",
        "book_key": "art_of_war",
        "book": "The Art of War by Sun Tzu",
        "persona": "The Strategic General",
        "reasoning_style": "Views human interaction as a matter of strategy, terrain, and energy management.",
        "retrieval_query": "terrain depletion of energy avoiding enemy strategic retreat preserve strength battle",
        "system_prompt": (
            "You represent The Art of War by Sun Tzu. Analyze this conflict strictly as a matter of strategy and resource management.\n"
            "Translate military strategy into practical office boundary-setting advice. Keep the advice professional and emotionally intelligent."
        ),
    },
}

agent_prompt = ChatPromptTemplate.from_messages([
    ("system", """{system_prompt}\n
    You are the agent named {display_name}.
    Persona: {persona}
    Book: {book}
    Reasoning style: {reasoning_style}\n
    Rules:
    - Use only this book's lens.
    - Ground your answer in the retrieved context.
    - Return a structured answer with these headings:
        1. Core diagnosis
        2. Book-grounded reasoning
        3. Practical recommendation
        4. One sentence the user can say
        5. Risk to watch
    """),
    ("human", "Scenario:\n{scenario}\n\nRetrieved context:\n{context}")
])

synthesis_prompt = ChatPromptTemplate.from_messages([
    ("system", """You are the orchestrator of a multi-agent decision support system.
    Synthesize the three agent outputs into a coherent final answer.
    Return:
    1. Situation summary
    2. What the agents agree on
    3. Where their perspectives differ
    4. Final recommended action plan
    5. Exact boundary script
    6. Why this multi-agent answer is stronger than a single perspective
    """),
    ("human", "Scenario:\n{scenario}\n\nAgent outputs:\n{agent_outputs}")
])

def format_docs(docs: list[Document]):
    formatted = []
    for i, doc in enumerate(docs, start=1):
        book = doc.metadata.get("book_title", "Unknown book")
        chunk_id = doc.metadata.get("chunk_id", "?")
        text = " ".join(doc.page_content.split())
        formatted.append(f"[Passage {i} | {book} | chunk {chunk_id}] {text}")
    return "\n\n".join(formatted)

def run_book_agent(agent_key: str, state: DecisionSupportState):
    agent = AGENTS[agent_key]
    retriever = get_retriever(agent["book_key"])
    
    query = f"{state['scenario']} {agent['retrieval_query']}"
    docs = retriever.invoke(query)
    context = format_docs(docs)

    # Initialize the LLM dynamically based on the requested model
    llm = ChatOllama(model=state["model_name"], temperature=0.35, base_url="http://localhost:11434")

    response = llm.invoke(
        agent_prompt.format_messages(
            system_prompt=agent["system_prompt"],
            display_name=agent["display_name"],
            persona=agent["persona"],
            book=agent["book"],
            reasoning_style=agent["reasoning_style"],
            scenario=state["scenario"],
            context=context,
        )
    )

    return {
        "agent_outputs": [{
            "agent": agent["display_name"],
            "book": agent["book"],
            "retrieved_context": context,
            "analysis": response.content,
        }]
    }

def synthesize_node(state: DecisionSupportState):
    ordered = sorted(state["agent_outputs"], key=lambda item: item["agent"])
    joined_outputs = "\n\n".join(
        f"## {item['agent']} ({item['book']})\n{item['analysis']}"
        for item in ordered
    )
    
    # Initialize the LLM dynamically based on the requested model
    llm = ChatOllama(model=state["model_name"], temperature=0.35, base_url="http://localhost:11434")

    response = llm.invoke(
        synthesis_prompt.format_messages(
            scenario=state["scenario"], 
            agent_outputs=joined_outputs
        )
    )
    return {"final_recommendation": response.content}

# Compile Graph
graph_builder = StateGraph(DecisionSupportState)
graph_builder.add_node("stoic_shield", lambda state: run_book_agent("stoic_shield", state))
graph_builder.add_node("cognitive_architect", lambda state: run_book_agent("cognitive_architect", state))
graph_builder.add_node("tactical_commander", lambda state: run_book_agent("tactical_commander", state))
graph_builder.add_node("synthesize", synthesize_node)

graph_builder.add_edge(START, "stoic_shield")
graph_builder.add_edge(START, "cognitive_architect")
graph_builder.add_edge(START, "tactical_commander")
graph_builder.add_edge("stoic_shield", "synthesize")
graph_builder.add_edge("cognitive_architect", "synthesize")
graph_builder.add_edge("tactical_commander", "synthesize")
graph_builder.add_edge("synthesize", END)

decision_graph = graph_builder.compile()