from app.database.mongodb import (
    connect_to_mongodb,
    close_mongodb,
    get_database
)

from app.database.indexes import create_indexes