// MongoDB initialization script
db = db.getSiblingDB('myapp');

// Create a test collection
db.createCollection('test_collection');

// Insert initial data
db.test_collection.insertOne({
    message: 'Docker Compose ile MongoDB başlatıldı!',
    timestamp: new Date(),
    status: 'active'
});

// Create an index
db.test_collection.createIndex({ "timestamp": 1 });

print('MongoDB initialization completed successfully!');
