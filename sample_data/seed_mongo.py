# Sample seed script to insert demo user + diary into MongoDB
import json, os
from pymongo import MongoClient
data = json.load(open('seed_data.json'))
uri = os.getenv('MONGO_URI','mongodb://localhost:27017/health_diary')
client = MongoClient(uri)
db = client.get_default_database()

u = data['users'][0]
users = db.users
existing = users.find_one({'email':u['email']})
if existing:
    print('User exists, skipping creation.')
    user_id = existing['_id']
else:
    res = users.insert_one({'name':u['name'],'email':u['email'],'passwordHash':u['password']})
    user_id = res.inserted_id
    print('Inserted user', user_id)

diary = db.diary_entries
for d in data['diary']:
    diary.insert_one({'userId':user_id,'timestamp':d['timestamp'],'text':d['text'],'tags':d['tags']})
print('Seed complete.')
