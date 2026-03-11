from sqlmodel import Session
from database import engine, Slot
from datetime import datetime, timedelta

def seed_data():
    with Session(engine) as session:
        
        start_time = datetime.now().replace(hour=9, minute=0, second=0, microsecond=0) + timedelta(days=1)
        
        for i in range(5):
            slot_time = start_time + timedelta(hours=i)
            new_slot = Slot(start_time=slot_time)
            session.add(new_slot)
        
        session.commit()
        print("5 testovacích slotů bylo vloženo do databáze!")

if __name__ == "__main__":
    seed_data()