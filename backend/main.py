import os
import hmac
import hashlib
import requests
from fastapi import FastAPI, Depends, HTTPException, Request, Header
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Session, select
from database import engine, Slot
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

# --- KONFIGURACE (Zde vlož své údaje přímo) ---
LEMON_API_KEY=os.getenv("LEMON_API_KEY")
STORE_ID=os.getenv("STORE_ID")
VARIANT_ID=os.getenv("VARIANT_ID")
LEMON_WEBHOOK_SECRET=os.getenv("LEMON_WEBHOOK_SECRET")
DATABASE_URL=os.getenv("DATABASE_URL")
# ----------------------------------------------

print(f"DEBUG: Načtený klíč: {LEMON_API_KEY}")

app = FastAPI()

# CORS nastavení pro komunikaci s Reactem
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_session():
    with Session(engine) as session:
        yield session

        # --- TAJNÝ ENDPOINT PRO RESET SLOTŮ (PŘIDÁNO ZDE) ---
# Stačí v prohlížeči otevřít: http://localhost:8000/api/admin/reset
@app.get("/api/admin/reset")
def reset_all_slots(db: Session = Depends(get_session)):
    try:
        statement = select(Slot)
        results = db.exec(statement).all()
        
        for slot in results:
            slot.is_booked = False
            db.add(slot)
        
        db.commit()
        return {"status": "success", "message": f"Resetováno {len(results)} termínů. Vše je volné!"}
    except Exception as e:
        print(f"Chyba při resetu: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# 1. Endpoint: Seznam volných časů
@app.get("/api/slots")
def get_slots(db: Session = Depends(get_session)):
    statement = select(Slot).where(Slot.is_booked == False)
    return db.exec(statement).all()

# 2. Endpoint: Vytvoření platby
@app.post("/api/book/{slot_id}")
async def create_checkout(slot_id: int, email: str):
    # Kontrola, zda jsou údaje vyplněné
    if "VLOŽ_" in LEMON_API_KEY:
        raise HTTPException(status_code=500, detail="Chybí konfigurace API klíčů v kódu!")

    print(f"--- POKUS O REZERVACI ---")
    print(f"Slot ID: {slot_id}, Email: {email}")

    headers = {
        "Accept": "application/vnd.api+json",
        "Content-Type": "application/vnd.api+json",
        "Authorization": f"Bearer {LEMON_API_KEY}"
    }
    
    payload = {
        "data": {
            "type": "checkouts",
            "attributes": {
                "checkout_data": { 
                    "email": email,
                    "custom": {"slot_id": str(slot_id)} 
                },
                "product_options": { 
                    "redirect_url": "http://localhost:3000/success"
                }
            },
            "relationships": {
                "store": {"data": {"type": "stores", "id": str(STORE_ID)}},
                "variant": {"data": {"type": "variants", "id": str(VARIANT_ID)}}
            }
        }
    }

    resp = requests.post("https://api.lemonsqueezy.com/v1/checkouts", json=payload, headers=headers)
    
    if resp.status_code != 201:
        print(f"Lemon Squeezy Chyba ({resp.status_code}):", resp.json())
        raise HTTPException(status_code=400, detail="Chyba při komunikaci s platební bránou")

    url = resp.json()["data"]["attributes"]["url"]
    print(f"URL vytvořena: {url}")
    return {"checkout_url": url}

# 3. Endpoint: Webhook (Potvrzení po zaplacení)
@app.post("/webhook")
async def lemon_webhook(request: Request, x_signature: str = Header(None), db: Session = Depends(get_session)):
    payload = await request.body()
    
    # Verifikace, že zpráva je od Lemon Squeezy
    digest = hmac.new(LEMON_WEBHOOK_SECRET.encode(), payload, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(digest, x_signature or ""):
        print("Neplatný podpis Webhooku!")
        raise HTTPException(status_code=400, detail="Invalid signature")

    data = await request.json()
    event_name = data.get('meta', {}).get('event_name')

    if event_name == "order_created":
        slot_id = int(data['meta']['custom_data']['slot_id'])
        slot = db.get(Slot, slot_id)
        if slot:
            slot.is_booked = True
            db.add(slot)
            db.commit()
            print(f"HOTOVO: Slot {slot_id} byl zarezervován v databázi.")

    return {"status": "success"}