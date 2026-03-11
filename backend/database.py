from sqlmodel import SQLModel, create_engine, Session, Field
from typing import Optional
from datetime import datetime

DATABASE_URL = "postgresql://postgres@localhost:5432/barber_db"

engine = create_engine(DATABASE_URL)

class Slot(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    start_time: datetime
    is_booked: bool = Field(default=False)

def create_db_and_tables():
    SQLModel.metadata.create_all(engine)

if __name__ == "__main__":
    create_db_and_tables()
    print("Tabulky byly úspěšně vytvořeny v PostgreSQL!")