from fastapi import FastAPI
from pymongo import MongoClient
from dotenv import load_dotenv
from bson import ObjectId
import os
import certifi

load_dotenv(dotenv_path=".env")

MONGO_URL = os.getenv("MONGO_URL")
DB_NAME = os.getenv("DB_NAME", "blogify")

print("MONGO_URL:", MONGO_URL)   # 👈 DEBUG

try:
    client = MongoClient(MONGO_URL, tlsCAFile=certifi.where())
    db = client[DB_NAME]
    collection = db["posts"]
    print("✅ MongoDB Connected Successfully")
except Exception as e:
    print("❌ MongoDB Connection Error:", e)

app = FastAPI()


@app.get("/")
def home():
    return {"message": "Blogify Backend Running 🚀"}


@app.get("/posts")
def get_posts():
    try:
        posts = []
        for post in collection.find():
            post["_id"] = str(post["_id"])
            posts.append(post)
        return posts
    except Exception as e:
        return {"error": str(e)}


@app.post("/posts")
def create_post(post: dict):
    try:
        print("Incoming:", post)
        result = collection.insert_one(post)
        return {"message": "Post created", "id": str(result.inserted_id)}
    except Exception as e:
        print("ERROR:", e)
        return {"error": str(e)}


@app.delete("/posts/{post_id}")
def delete_post(post_id: str):
    try:
        collection.delete_one({"_id": ObjectId(post_id)})
        return {"message": "Post deleted"}
    except Exception as e:
        return {"error": str(e)}