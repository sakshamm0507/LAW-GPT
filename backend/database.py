from pymongo import MongoClient
import os

# Connect to local MongoDB instance (update URI for production)
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
client = MongoClient(MONGO_URI)

db = client["lawgpt_database"]
documents_collection = db["encrypted_documents"]
users_collection = db["users"]
