import os
import requests
from pathlib import Path
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.document_loaders import TextLoader
from langchain_community.vectorstores import FAISS

DATA_DIR = Path("book_sources")
DATA_DIR.mkdir(exist_ok=True)

BOOK_SOURCES = {
    "meditations": {
        "title": "Meditations",
        "author": "Marcus Aurelius",
        "url": "https://www.gutenberg.org/files/2680/2680-0.txt",
        "path": DATA_DIR / "meditations_marcus_aurelius.txt",
    },
    "as_a_man_thinketh": {
        "title": "As a Man Thinketh",
        "author": "James Allen",
        "url": "https://www.gutenberg.org/ebooks/4507.txt.utf-8",
        "path": DATA_DIR / "as_a_man_thinketh_james_allen.txt",
    },
    "art_of_war": {
        "title": "The Art of War",
        "author": "Sun Tzu",
        "url": "https://www.gutenberg.org/files/132/132-0.txt",
        "path": DATA_DIR / "the_art_of_war_sun_tzu.txt",
    },
}

# Global dictionary to hold retrievers once initialized
retrievers_store = {}

def download_books():
    for key, source in BOOK_SOURCES.items():
        path = source["path"]
        if path.exists() and path.stat().st_size > 10_000:
            continue
            
        print(f"Downloading {source['title']}...")
        response = requests.get(source["url"], timeout=30)
        response.raise_for_status()
        path.write_text(response.text, encoding="utf-8")

def initialize_retrievers():
    download_books()
    
    print("Building FAISS vector stores...")
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=900, 
        chunk_overlap=150, 
        separators=["\n\n", "\n", ". ", " ", ""]
    )
    embeddings = HuggingFaceEmbeddings(model_name="sentence-transformers/all-MiniLM-L6-v2")
    
    for key, source in BOOK_SOURCES.items():
        loader = TextLoader(str(source["path"]), encoding="utf-8")
        docs = loader.load()
        chunks = splitter.split_documents(docs)
        
        for i, chunk in enumerate(chunks):
            chunk.metadata.update({
                "book_key": key,
                "book_title": source["title"],
                "author": source["author"],
                "chunk_id": i,
            })
            
        vectorstore = FAISS.from_documents(chunks, embeddings)
        retrievers_store[key] = vectorstore.as_retriever(search_kwargs={"k": 4})
        print(f"Indexed {source['title']} ({len(chunks)} chunks)")

def get_retriever(book_key: str):
    return retrievers_store.get(book_key)